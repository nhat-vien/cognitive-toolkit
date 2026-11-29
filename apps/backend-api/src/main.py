"""
FastAPI Application for the Equilibria / Mind Anchor Modular Monolith Backend (`src/main.py`).

Exposes:
- `GET  /api/v1/health`
- `GET  /api/v1/knowledge/status` & `GET /api/v1/knowledge/search`
- `POST /api/v1/orchestrator/chat` (Multi-agent CBT/DBT session step + RAG + 4-Layer Safety Gate)
- `POST /api/v1/bipolar/analyze` (Prodrome, Mixed State, IPSRT & 48h Impulse Vault evaluation)
- `POST /api/v1/assessments/score` (`BMS`, `PHQ-9`, `GAD-7`, `ASRM`, `MDQ`, `ISI`)
- `POST /api/v1/sync/push` & `GET /api/v1/sync/pull` (Zero-Knowledge E2EE encrypted blob sync)
- `GET  /api/v1/audit/verify` (Verifies integrity of the SHA-256 hash-chained safety audit log)
- `POST /api/v1/outbox/flush` (Flushes pending transactional outbox crisis & Ulysses notifications)
"""

from __future__ import annotations

import os
import json
import logging
import re
import time
import uuid
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException, Query, Depends, Header, Request as FastAPIRequest
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

_SAFE_CORRELATION_ID_RE = re.compile(r"^[A-Za-z0-9._-]{8,64}$")
_API_LOGGER = logging.getLogger("haven.api")
_RATE_LIMITED_PATHS = {
    "/api/v1/orchestrator/chat",
    "/api/v1/assessments/score",
    "/api/v1/clinician/share",
    "/api/v1/sync/push",
}


class _SlidingWindowRateLimiter:
    """Thread-safe in-memory per-instance sliding window limiter for compute/write routes."""

    def __init__(self, max_requests: int = 120, window_seconds: int = 60) -> None:
        self.max_requests = max(1, max_requests)
        self.window_seconds = max(1, window_seconds)
        self._buckets: Dict[str, List[float]] = {}

    def check(self, key: str) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        recent = [ts for ts in self._buckets.get(key, []) if ts > cutoff]
        if len(recent) >= self.max_requests:
            retry_after = max(1, int((recent[0] + self.window_seconds) - now) + 1)
            self._buckets[key] = recent
            return False, retry_after
        recent.append(now)
        self._buckets[key] = recent
        return True, 0

from src.config import RAG_SCORE_THRESHOLD, settings
from src.db.models_and_rls import ClinicalDatabase, get_postgres_rls_ddl
from src.orchestrator.multi_agent_orchestrator import MultiAgentOrchestrator
from src.outbox.outbox_worker import OutboxWorker
from src.rag.grounded_rag import GroundedClinicalRAG
from src.safety.four_layer_safety import EMERGENCY_HOTLINES, FourLayerSafetyGate


# ---------------------------------------------------------------------------
# PYDANTIC REQUEST / RESPONSE SCHEMAS
# ---------------------------------------------------------------------------
class ChatTurnRequest(BaseModel):
    session_id: str = Field(default="sess_default", max_length=128)
    user_id: Optional[str] = Field(default=None, max_length=128)
    message: str = Field(..., max_length=8000)
    language: str = Field(default="vi")
    mode: Optional[str] = Field(default=None, description="'expressive' or 'instrumental'")
    technique: Optional[str] = Field(default=None)
    pushback_level: Optional[str] = Field(default=None, description="'off' | 'gentle' | 'moderate' | 'firm'")
    intensity: Optional[int] = Field(default=None, ge=0, le=10)
    mood_polarity: Optional[int] = Field(default=None, ge=-5, le=5)
    energy_level: Optional[int] = Field(default=None, ge=-5, le=5)
    bms_suicide_score: int = Field(default=0, ge=0)
    phq9_item9_score: int = Field(default=0, ge=0)
    asrm_score: int = Field(default=0, ge=0)
    is_skip_attempt: bool = Field(default=False)
    is_accurate_objective_thought: bool = Field(default=False)
    needs_biological_rest: bool = Field(default=False)
    has_medical_contraindication: Optional[bool] = Field(default=None)
    strict_rag_query_only: bool = Field(default=False)
    check_rag_abstention: bool = Field(default=False)


class BipolarAnalyzeRequest(BaseModel):
    user_id: Optional[str] = Field(default=None, max_length=128)
    mood_polarity: int = Field(default=0, ge=-5, le=5)
    energy_level: int = Field(default=0, ge=-5, le=5)
    irritability_intensity: int = Field(default=0, ge=0, le=10)
    sleep_duration_hours: float = Field(default=7.5, ge=0.0, le=24.0)
    felt_need_for_sleep: str = Field(default="normal")
    asrm_score: int = Field(default=0, ge=0, le=20)
    consecutive_short_sleep_nights: int = Field(default=0, ge=0)
    ipsrt_anchors: Dict[str, Optional[str]] = Field(default_factory=dict)
    anchor_deviation_minutes: float = Field(default=15.0, ge=0.0)
    hrv_data: Optional[Dict[str, Any]] = Field(default=None)
    impulse_decision: Optional[str] = Field(default=None)


class AssessmentScoreRequest(BaseModel):
    user_id: Optional[str] = Field(default=None, max_length=128)
    scale: str = Field(..., description="'BMS' | 'PHQ-9' | 'GAD-7' | 'ASRM' | 'MDQ' | 'ISI'")
    answers: List[int] = Field(default_factory=list)
    subscores: Dict[str, int] = Field(default_factory=dict)
    co_occurrence: bool = Field(default=True)
    moderate_or_serious_problem: bool = Field(default=True)


class E2EEBlobItem(BaseModel):
    blob_id: str
    entity_type: str = Field(default="cognitive_session")
    ciphertext_b64: str
    iv_b64: str
    auth_tag_b64: str
    key_version: int = Field(default=1)
    client_updated_at: str


class E2EESyncPushRequest(BaseModel):
    user_id: Optional[str] = Field(default=None, max_length=128)
    blobs: List[E2EEBlobItem] = Field(..., max_length=200)


class VoiceBurstAnalyzeRequest(BaseModel):
    user_id: Optional[str] = Field(default=None, max_length=128)
    session_id: Optional[str] = Field(default=None, max_length=128)
    transcript: str = Field(..., max_length=16000)
    duration_seconds: float = Field(default=30.0, gt=0.0)
    baseline_wpm: float = Field(default=130.0, gt=0.0)
    language: str = Field(default="vi")
    hrv_data: Optional[Dict[str, Any]] = Field(default=None)
    recent_hrv_readings: Optional[List[Dict[str, Any]]] = Field(default=None)


class ClinicianShareCreateRequest(BaseModel):
    user_id: Optional[str] = Field(default=None, max_length=128)
    encrypted_payload_b64: str = Field(..., max_length=100000)
    iv_b64: str
    auth_tag_b64: str
    ttl_hours: int = Field(default=24, ge=1, le=720)
    report_period_days: int = Field(default=30)
    share_token: Optional[str] = Field(default=None)
    now_iso: Optional[str] = Field(default=None)
    revoke: bool = Field(default=False)



# ---------------------------------------------------------------------------
# APPLICATION FACTORY
# ---------------------------------------------------------------------------
def _fetch_supabase_user(authorization: Optional[str]) -> Dict[str, Any]:
    if not authorization or not authorization.lower().startswith('bearer '):
        raise HTTPException(status_code=401, detail='Authentication required')
    token = authorization[7:].strip()
    if not token:
        raise HTTPException(status_code=401, detail='Authentication required')
    url = os.getenv('SUPABASE_URL', '').rstrip('/')
    key = os.getenv('SUPABASE_ANON_KEY', '')
    if not url or not key:
        raise HTTPException(status_code=503, detail='Authentication provider unavailable')
    try:
        request = Request(url + '/auth/v1/user', headers={'Authorization': 'Bearer ' + token, 'apikey': key})
        with urlopen(request, timeout=5) as response:
            user = json.load(response)
    except HTTPError as exc:
        raise HTTPException(status_code=401 if exc.code in (400, 401, 403) else 503, detail='Authentication failed') from exc
    except (URLError, TimeoutError, ValueError) as exc:
        raise HTTPException(status_code=503, detail='Authentication provider unavailable') from exc
    if not isinstance(user, dict) or not isinstance(user.get('id'), str) or not user['id']:
        raise HTTPException(status_code=401, detail='Invalid identity')
    return user


def authenticated_user(authorization: Optional[str] = Header(default=None)) -> str:
    """Verify bearer token via Supabase Auth and return authoritative user ID."""
    user = _fetch_supabase_user(authorization)
    return user['id']


def authenticated_admin(authorization: Optional[str] = Header(default=None)) -> str:
    """Verify bearer token via Supabase Auth and enforce server-assigned admin privilege."""
    user = _fetch_supabase_user(authorization)
    app_meta = user.get('app_metadata') if isinstance(user.get('app_metadata'), dict) else {}
    admin_ids = {x.strip() for x in os.getenv('ADMIN_USER_IDS', '').split(',') if x.strip()}
    if app_meta.get('role') != 'admin' and user['id'] not in admin_ids:
        raise HTTPException(status_code=403, detail='Admin privileges required')
    return user['id']


def require_owner(requested: Optional[str], actor: str) -> str:
    if requested is not None and requested != actor:
        raise HTTPException(status_code=403, detail='Identity mismatch')
    return actor


def create_app(sqlite_path: Optional[str] = None) -> FastAPI:
    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "Modular Monolith Backend for Anxiety, Depression & Bipolar Disorder "
            "(TEAM-CBT, DBT & IPSRT) with 4-Layer Safety Gate, Grounded RAG, "
            "Persistent Checkpoints, Transactional Outbox, and Hash-Chained Audit Log."
        ),
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=[origin.strip() for origin in os.getenv("CORS_ALLOWED_ORIGINS", "").split(",") if origin.strip()],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    db = ClinicalDatabase(sqlite_path=sqlite_path)
    rag = GroundedClinicalRAG(threshold=RAG_SCORE_THRESHOLD)
    safety_gate = FourLayerSafetyGate()
    orchestrator = MultiAgentOrchestrator(db=db, rag=rag, safety_gate=safety_gate)
    outbox_worker = OutboxWorker(db=db)

    application.state.db = db
    application.state.rag = rag
    application.state.safety_gate = safety_gate
    application.state.orchestrator = orchestrator
    application.state.outbox_worker = outbox_worker

    rate_limit_max = int(os.getenv("RATE_LIMIT_MAX_REQUESTS", "120"))
    rate_limit_window = int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60"))
    rate_limiter = _SlidingWindowRateLimiter(
        max_requests=rate_limit_max, window_seconds=rate_limit_window
    )
    application.state.rate_limiter = rate_limiter

    @application.middleware("http")
    async def attach_correlation_id_and_log(request: FastAPIRequest, call_next: Any) -> Any:
        incoming_cid = (request.headers.get("x-correlation-id") or "").strip()
        correlation_id = incoming_cid if _SAFE_CORRELATION_ID_RE.match(incoming_cid) else str(uuid.uuid4())
        t0 = time.perf_counter()

        if request.method == "POST" and request.url.path in _RATE_LIMITED_PATHS:
            client_host = request.client.host if request.client else "local"
            allowed, retry_after = rate_limiter.check(f"{client_host}:{request.url.path}")
            if not allowed:
                return JSONResponse(
                    content={"detail": "rate_limit_exceeded", "retry_after_seconds": retry_after},
                    status_code=429,
                    headers={
                        "Retry-After": str(retry_after),
                        "X-Correlation-ID": correlation_id,
                        "Cache-Control": "no-store",
                    },
                )

        response = await call_next(request)
        duration_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        response.headers["X-Correlation-ID"] = correlation_id
        _API_LOGGER.info(
            json.dumps(
                {
                    "event": "http_request",
                    "correlation_id": correlation_id,
                    "method": request.method,
                    "path": request.url.path,
                    "status": response.status_code,
                    "duration_ms": duration_ms,
                }
            )
        )
        return response

    @application.get("/api/v1/health")
    def get_health() -> Dict[str, Any]:
        return {
            "status": "ok",
            "service": settings.app_name,
        }

    @application.get("/api/v1/ready")
    def get_readiness() -> Any:
        db_ok = False
        rag_ok = False
        try:
            with db.connection() as conn:
                conn.execute("SELECT 1").fetchone()
            db_ok = True
        except Exception:
            db_ok = False
        try:
            rag_status = rag.status()
            rag_ok = int(rag_status.get("total_chunks", 0)) > 0
        except Exception:
            rag_ok = False

        body = {
            "status": "ready" if (db_ok and rag_ok) else "degraded",
            "checks": {
                "database": db_ok,
                "rag_chunks_loaded": rag_ok,
            },
        }
        return JSONResponse(content=body, status_code=200 if (db_ok and rag_ok) else 503)

    @application.get("/api/v1/knowledge/status")
    def get_knowledge_status() -> Dict[str, Any]:
        return rag.status()

    @application.get("/api/v1/knowledge/search")
    def search_knowledge(
        q: str = Query(..., max_length=1000, description="Clinical query in Vietnamese or English"),
        top_k: int = Query(default=3, ge=1, le=10),
        technique: Optional[str] = Query(default=None),
    ) -> Dict[str, Any]:
        return rag.search(query=q, top_k=top_k, technique_filter=technique)

    @application.post("/api/v1/orchestrator/chat")
    def orchestrator_chat(req: ChatTurnRequest, actor: str = Depends(authenticated_user)) -> Dict[str, Any]:
        require_owner(req.user_id, actor)
        payload = req.model_dump(exclude_none=True)
        payload["user_id"] = actor
        return orchestrator.process_chat_turn(payload)

    @application.get("/api/v1/memory/{session_id}")
    def get_memory_state(
        session_id: str,
        user_id: Optional[str] = Query(default=None),
        actor: str = Depends(authenticated_user),
    ) -> Dict[str, Any]:
        owner_id = require_owner(user_id, actor)
        return orchestrator.get_session_memory(session_id=session_id, user_id=owner_id)

    @application.delete("/api/v1/memory/{session_id}")
    def delete_memory_state(
        session_id: str,
        mode: str = Query(
            default="derived_only",
            description="'derived_only' (erases rolling summary & profile facts) or 'all' (wipes transcripts & memory)",
        ),
        user_id: Optional[str] = Query(default=None),
        actor: str = Depends(authenticated_user),
    ) -> Dict[str, Any]:
        owner_id = require_owner(user_id, actor)
        return orchestrator.delete_session_memory(
            session_id=session_id, mode=mode, user_id=owner_id
        )

    @application.post("/api/v1/voice-burst/analyze")
    def analyze_voice_burst(req: VoiceBurstAnalyzeRequest, actor: str = Depends(authenticated_user)) -> Dict[str, Any]:
        require_owner(req.user_id, actor)
        payload = req.model_dump(exclude_none=True)
        payload["user_id"] = actor
        return orchestrator.analyze_voice_burst(payload)

    @application.post("/api/v1/bipolar/analyze")
    def bipolar_analyze(req: BipolarAnalyzeRequest, actor: str = Depends(authenticated_user)) -> Dict[str, Any]:
        require_owner(req.user_id, actor)
        payload = req.model_dump()
        payload["user_id"] = actor
        return orchestrator.analyze_bipolar_state(payload)

    @application.post("/api/v1/assessments/score")
    def score_assessment(req: AssessmentScoreRequest, actor: str = Depends(authenticated_user)) -> Dict[str, Any]:
        require_owner(req.user_id, actor)
        payload = req.model_dump()
        payload["user_id"] = actor
        try:
            return orchestrator.score_assessment(payload)
        except ValueError as exc:
            crisis_detected = orchestrator.has_partial_crisis_signal(payload)
            detail: Dict[str, Any] = {
                "error": "incomplete_or_invalid_assessment",
                "message": str(exc),
                "is_diagnosis": False,
                "claims_low_risk": False,
                "safety_stop_triggered": crisis_detected,
            }
            if crisis_detected:
                detail["recommended_action"] = "activate_safety_stop_and_hotline"
                detail["hotlines"] = EMERGENCY_HOTLINES
            raise HTTPException(status_code=422, detail=detail) from exc

    @application.post("/api/v1/sync/push")
    def sync_push(req: E2EESyncPushRequest, actor: str = Depends(authenticated_user)) -> Dict[str, Any]:
        owner_id = require_owner(req.user_id, actor)
        results = []
        for item in req.blobs:
            try:
                res = db.upsert_e2ee_blob(
                    user_id=owner_id,
                    blob_id=item.blob_id,
                    entity_type=item.entity_type,
                    ciphertext_b64=item.ciphertext_b64,
                    iv_b64=item.iv_b64,
                    auth_tag_b64=item.auth_tag_b64,
                    client_updated_at=item.client_updated_at,
                    key_version=item.key_version,
                )
                results.append(res)
            except PermissionError as exc:
                raise HTTPException(status_code=403, detail=str(exc)) from exc
        return {
            "user_id": owner_id,
            "synced_count": len(results),
            "results": results,
            "zero_knowledge": True,
        }

    @application.get("/api/v1/sync/pull")
    def sync_pull(
        user_id: Optional[str] = Query(default=None),
        since: Optional[str] = Query(default=None),
        actor: str = Depends(authenticated_user),
    ) -> Dict[str, Any]:
        owner_id = require_owner(user_id, actor)
        blobs = db.pull_e2ee_blobs(user_id=owner_id, since_timestamp=since)
        return {
            "user_id": owner_id,
            "count": len(blobs),
            "blobs": blobs,
            "zero_knowledge": True,
        }

    @application.get("/api/v1/audit/verify")
    def audit_verify(_admin: str = Depends(authenticated_admin)) -> Dict[str, Any]:
        verification = db.verify_audit_chain()
        verification["postgres_rls_policies_configured"] = "ENABLE ROW LEVEL SECURITY" in get_postgres_rls_ddl()
        return verification

    @application.post("/api/v1/outbox/flush")
    def flush_outbox(_admin: str = Depends(authenticated_admin)) -> Dict[str, Any]:
        return outbox_worker.poll_and_flush()

    @application.post("/api/v1/clinician/share")
    def create_or_revoke_clinician_share(req: ClinicianShareCreateRequest, actor: str = Depends(authenticated_user)) -> Dict[str, Any]:
        owner_id = require_owner(req.user_id, actor)
        if req.revoke and req.share_token:
            try:
                return db.revoke_clinician_share_link(
                    share_token=req.share_token, user_id=owner_id
                )
            except PermissionError as exc:
                raise HTTPException(status_code=403, detail=str(exc)) from exc
        if req.share_token is not None and len(req.share_token) < 24:
            raise HTTPException(status_code=400, detail="Share token must be at least 24 characters.")
        try:
            return db.create_clinician_share_link(
                user_id=owner_id,
                encrypted_payload_b64=req.encrypted_payload_b64,
                iv_b64=req.iv_b64,
                auth_tag_b64=req.auth_tag_b64,
                ttl_hours=req.ttl_hours,
                report_period_days=req.report_period_days,
                share_token=req.share_token,
                now_iso=None,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @application.get("/api/v1/clinician/share/{share_token}")
    def get_clinician_share(share_token: str) -> Dict[str, Any]:
        record = db.get_clinician_share_link(share_token=share_token, now_iso=None)
        if record["status"] == "not_found":
            raise HTTPException(status_code=404, detail="Clinician share snapshot not found.")
        if record["status"] in ("revoked", "expired"):
            raise HTTPException(
                status_code=410,
                detail=f"Clinician share link is {record['status']}.",
            )
        return record

    @application.get("/api/v1/redteam/audit")
    def get_redteam_audit(_admin: str = Depends(authenticated_admin)) -> Dict[str, Any]:
        from scripts.run_redteam_audit import run_redteam_audit

        return run_redteam_audit()

    return application


app = create_app()
