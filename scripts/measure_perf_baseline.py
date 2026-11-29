#!/usr/bin/env python3
"""Measure local FastAPI endpoint latency (p50/p95/max ms) and peak Python memory (PERF-004)."""

from __future__ import annotations

import json
import statistics
import sys
import tempfile
import time
import tracemalloc
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BACKEND_DIR = ROOT / "apps" / "backend-api"
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from src.main import authenticated_user, create_app  # noqa: E402


def percentile(sorted_values: list[float], pct: float) -> float:
    if not sorted_values:
        return 0.0
    idx = min(len(sorted_values) - 1, max(0, int(round((pct / 100.0) * (len(sorted_values) - 1)))))
    return round(sorted_values[idx], 3)


def benchmark_endpoint(label: str, fn, iterations: int = 50) -> dict[str, float | int | str]:
    latencies_ms: list[float] = []
    # 3 warmup calls
    for _ in range(3):
        fn()
    for _ in range(iterations):
        t0 = time.perf_counter()
        res = fn()
        latencies_ms.append((time.perf_counter() - t0) * 1000.0)
        if res.status_code >= 400:
            raise RuntimeError(f"Benchmark endpoint {label} returned unexpected HTTP {res.status_code}")
    latencies_ms.sort()
    return {
        "endpoint": label,
        "iterations": iterations,
        "p50_ms": percentile(latencies_ms, 50),
        "p95_ms": percentile(latencies_ms, 95),
        "max_ms": round(max(latencies_ms), 3),
        "mean_ms": round(statistics.mean(latencies_ms), 3),
    }


def main() -> None:
    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = str(Path(tmpdir) / "perf_bench.db")
        app = create_app(sqlite_path=db_path)
        app.dependency_overrides[authenticated_user] = lambda: "perf_synthetic_user"
        client = TestClient(app)

        tracemalloc.start()
        results = [
            benchmark_endpoint("GET /api/v1/health", lambda: client.get("/api/v1/health")),
            benchmark_endpoint("GET /api/v1/ready", lambda: client.get("/api/v1/ready")),
            benchmark_endpoint("GET /api/v1/knowledge/search?q=CBT", lambda: client.get("/api/v1/knowledge/search?q=CBT")),
            benchmark_endpoint(
                "POST /api/v1/assessments/score",
                lambda: client.post(
                    "/api/v1/assessments/score",
                    json={"user_id": "perf_synthetic_user", "scale": "PHQ-9", "answers": [1, 1, 1, 1, 0, 0, 0, 0, 0]},
                ),
            ),
            benchmark_endpoint(
                "POST /api/v1/orchestrator/chat",
                lambda: client.post(
                    "/api/v1/orchestrator/chat",
                    json={
                        "user_id": "perf_synthetic_user",
                        "session_id": "perf_sess_1",
                        "message": "Hom nay toi thay hoi lo lang ve cong viec.",
                        "language": "vi",
                    },
                ),
            ),
        ]
        _, peak_bytes = tracemalloc.get_traced_memory()
        tracemalloc.stop()

        report = {
            "python_version": sys.version.split()[0],
            "peak_traced_memory_mib": round(peak_bytes / (1024 * 1024), 3),
            "benchmarks": results,
        }
        print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
