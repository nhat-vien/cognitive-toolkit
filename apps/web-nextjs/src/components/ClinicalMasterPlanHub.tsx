'use client';

import { IconLabel } from './features/HavenIcon.tsx';
import React, { useEffect, useMemo, useState } from 'react';
import {
  MASTER_PROTOCOL_CATALOG,
  INSTRUMENT_GOVERNANCE_REGISTRY,
  evaluateEmergencyDirectoryStatus,
  validatePersonalSafetyPlan,
  evaluateMasterPlanSafetySubsystem,
  scoreWho5WellBeing,
  evaluateMedicationSupportAction,
  evaluateMultiSignalBipolarPrecautions,
  createGranularCaregiverAccessGrant,
  revokeCaregiverAccessGrant,
  buildUserControlledReportWithRedaction,
  evaluateThreeTierOnboardingAndPathway,
  evaluateProtocolExecutionEligibility,
  createCleanInitialClinicalDefaults,
  CLINICAL_CONDITION_BADGES,
  resolveApplicableConditionCodes,
  type ProtocolManifest,
  type TherapyModel,
  type PathwayWorkflowState,
  type CaregiverAccessGrantRecord,
  type ThreeTierUserRole,
  type EmotionalStylePreference,
  loadLocalSafetyPlan,
  saveLocalSafetyPlan,
} from '../clinical/index';
import {
  THERAPY_MODEL_META,
  WORKFLOW_STATE_BADGE,
  humanizeClinicalListVi,
  formatDurationVi,
} from './features/clinical-master-plan-meta.ts';

interface ClinicalMasterPlanHubProps {
  lang: 'vi' | 'en';
  distressIntensity: number;
  moodPolarity: number;
  energyLevel: number;
  onOpenEmergencySos: () => void;
  sections?: readonly MasterPlanSection[];
  storageNamespace: string;
}

export type MasterPlanSection =
  | 'three-tier-journey'
  | 'protocols-68'
  | 'safety-plan-directory'
  | 'meds-and-bipolar'
  | 'fft-caregiver'
  | 'who5-and-redaction';

const ALL_MASTER_PLAN_SECTIONS: readonly MasterPlanSection[] = [
  'three-tier-journey',
  'protocols-68',
  'safety-plan-directory',
  'meds-and-bipolar',
  'fft-caregiver',
  'who5-and-redaction',
];

export function ClinicalMasterPlanHub({
  lang,
  distressIntensity,
  moodPolarity,
  energyLevel,
  onOpenEmergencySos,
  sections = ALL_MASTER_PLAN_SECTIONS,
  storageNamespace,
}: ClinicalMasterPlanHubProps) {
  const tr = (vi: string, en: string): string => (lang === 'vi' ? vi : en);
  // The report builder labels data sources bilingually; show only the English half in English.
  const reportTag = (text: string = ''): string =>
    lang === 'vi'
      ? text
      : text
          .replace('[Dữ liệu Người dùng Tự báo cáo / Self-Reported]', '[Self-Reported]')
          .replace('[Dữ liệu Chuyên gia Nhập / Clinician-Entered]', '[Clinician-Entered]')
          .replace('[ĐÃ ẨN THEO LỰA CHỌN NGƯỜI DÙNG / REDACTED BY USER]', '[REDACTED BY USER]');
  const [subTab, setSubTab] = useState<MasterPlanSection>(sections[0] ?? 'three-tier-journey');
  const sectionsKey = sections.join(',');
  useEffect(() => {
    if (!sections.includes(subTab)) setSubTab(sections[0] ?? 'three-tier-journey');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionsKey]);

  // 0. 3-Tier Architecture & 4-Screen Onboarding Routing State (T04 SAFE-01: Clean unanswered defaults!)
  const cleanDefaults = useMemo(() => createCleanInitialClinicalDefaults(), []);
  const [onboardingScreenStep, setOnboardingScreenStep] = useState<1 | 2 | 3 | 4>(1);
  const [ttUserRole, setTtUserRole] = useState<ThreeTierUserRole>('self');
  const [ttAcuteRedFlag48h, setTtAcuteRedFlag48h] = useState<boolean>(false);
  const [ttConfirmedSafeAfterSos, setTtConfirmedSafeAfterSos] = useState<boolean>(false);
  const [ttPhq9Total, setTtPhq9Total] = useState<number>(cleanDefaults.phq9TotalScore ?? 0);
  const [ttPhq9Item9, setTtPhq9Item9] = useState<number>(cleanDefaults.phq9Item9Score ?? 0);
  const [ttGad7Total, setTtGad7Total] = useState<number>(cleanDefaults.gad7TotalScore ?? 0);
  const [ttBipolarMdqPositive, setTtBipolarMdqPositive] = useState<boolean>(false);
  const [ttReportedBipolarHistory, setTtReportedBipolarHistory] = useState<boolean>(false);
  const [ttEmotionalStyle, setTtEmotionalStyle] = useState<EmotionalStylePreference>('A_cognitive_rumination');
  const [ttResistanceScore, setTtResistanceScore] = useState<number>(0);

  const threeTierEval = useMemo(
    () =>
      evaluateThreeTierOnboardingAndPathway({
        userRole: ttUserRole,
        acuteRedFlag48h: ttAcuteRedFlag48h,
        userConfirmedSafeAfterSos: ttConfirmedSafeAfterSos,
        phq9TotalScore: ttPhq9Total,
        phq9Item9Score: ttPhq9Item9,
        gad7TotalScore: ttGad7Total,
        bipolarMdqBriefPositive: ttBipolarMdqPositive,
        reportedBipolarDiagnosisOrHistory: ttReportedBipolarHistory,
        emotionalStyleChoice: ttEmotionalStyle,
        resistanceAndProcrastinationScore: ttResistanceScore,
      }),
    [
      ttUserRole,
      ttAcuteRedFlag48h,
      ttConfirmedSafeAfterSos,
      ttPhq9Total,
      ttPhq9Item9,
      ttGad7Total,
      ttBipolarMdqPositive,
      ttReportedBipolarHistory,
      ttEmotionalStyle,
      ttResistanceScore,
    ],
  );

  // 1. 68-Protocol Explorer & Interactive 7-Step Session Runner State
  const [selectedModel, setSelectedModel] = useState<TherapyModel>('CBT');
  const [selectedDbtDomain, setSelectedDbtDomain] = useState<string>('ALL');
  const [protocolSearchQuery, setProtocolSearchQuery] = useState<string>('');
  const [protocolGuidanceFilter, setProtocolGuidanceFilter] = useState<'ALL' | 'self_guided' | 'clinician_assisted'>('ALL');
  const [protocolStatusFilter, setProtocolStatusFilter] = useState<'ALL' | 'draft' | 'approved'>('ALL');
  const [activeProtocolId, setActiveProtocolId] = useState<string>('CBT_THOUGHT_RECORD');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [sessionState, setSessionState] = useState<'idle' | 'active' | 'paused' | 'stopped'>('idle');
  const [useNonWritingMode, setUseNonWritingMode] = useState<boolean>(false);
  const [stepNotes, setStepNotes] = useState<Record<string, string>>({});
  const [selectedTapOption, setSelectedTapOption] = useState<string>('');
  const [postSkillDistress, setPostSkillDistress] = useState<number>(distressIntensity);
  const [adverseExperienceReported, setAdverseExperienceReported] = useState<boolean>(false);
  const [mbctEyesOpenGrounding, setMbctEyesOpenGrounding] = useState<boolean>(true);

  // 2. Personal Safety Plan (6 Sections — §3.4) & Emergency Directory State (T04 SAFE-01: Empty unfabricated defaults!)
  const [countryCode, setCountryCode] = useState<'VN' | 'US'>('VN');
  const [spWarningSigns, setSpWarningSigns] = useState<string>('');
  const [spInternalCoping, setSpInternalCoping] = useState<string>('');
  const [spDistractionPlaces, setSpDistractionPlaces] = useState<string>('');
  const [spTrustedContactName, setSpTrustedContactName] = useState<string>(cleanDefaults.trustedContactName);
  const [spTrustedContactPhone, setSpTrustedContactPhone] = useState<string>(cleanDefaults.trustedContactPhone);
  const [spProfessionalContact, setSpProfessionalContact] = useState<string>('');
  const [spEnvironmentSafety, setSpEnvironmentSafety] = useState<string>('');
  const [spExplicitContactConsent, setSpExplicitContactConsent] = useState<boolean>(cleanDefaults.explicitContactStorageConsent);
  const [spSavedMessage, setSpSavedMessage] = useState<string>('');

  useEffect(() => {
    const saved = loadLocalSafetyPlan(storageNamespace);
    if (!saved) return;
    setSpWarningSigns(saved.warningSigns);
    setSpInternalCoping(saved.internalCoping);
    setSpDistractionPlaces(saved.distractionPlaces);
    if (saved.explicitContactConsent) {
      setSpTrustedContactName(saved.trustedContactName);
      setSpTrustedContactPhone(saved.trustedContactPhone);
    }
    setSpProfessionalContact(saved.professionalContact);
    setSpEnvironmentSafety(saved.environmentSafety);
    setSpExplicitContactConsent(saved.explicitContactConsent);
  }, [storageNamespace]);

  const buildLocalSafetyPlanDraft = (overrides: { trustedContactName?: string; trustedContactPhone?: string } = {}) => ({
    warningSigns: spWarningSigns,
    internalCoping: spInternalCoping,
    distractionPlaces: spDistractionPlaces,
    trustedContactName: overrides.trustedContactName ?? spTrustedContactName,
    trustedContactPhone: overrides.trustedContactPhone ?? spTrustedContactPhone,
    professionalContact: spProfessionalContact,
    environmentSafety: spEnvironmentSafety,
    explicitContactConsent: spExplicitContactConsent,
  });

  // 3. Medication Support (§7) & Multi-Signal Bipolar (§3.5) State (T04 SAFE-01: Empty regimen & unanswered status!)
  const [medName, setMedName] = useState<string>('');
  const [medSchedule, setMedSchedule] = useState<string>('');
  const [medIntakeStatus, setMedIntakeStatus] = useState<'taken' | 'missed' | 'uncertain' | null>(cleanDefaults.medicationIntakeStatus);
  const [medSideEffectNote, setMedSideEffectNote] = useState<string>('');
  const [medLogs, setMedLogs] = useState<
    Array<{ id: string; name: string; status: 'taken' | 'missed' | 'uncertain'; note: string; time: string }>
  >([]);
  const [sigReducedSleepNeed, setSigReducedSleepNeed] = useState<boolean>(false);
  const [sigElevatedIrritable, setSigElevatedIrritable] = useState<boolean>(false);
  const [sigIncreasedEnergy, setSigIncreasedEnergy] = useState<boolean>(false);
  const [sigRacingThoughts, setSigRacingThoughts] = useState<boolean>(false);
  const [sigImpulsivity, setSigImpulsivity] = useState<boolean>(false);
  const [sigRoutineDeviation, setSigRoutineDeviation] = useState<boolean>(false);

  // 4. FFT Caregiver Granular Consent (§4.7) State (T04 SAFE-01: Default false / null until patient explicitly invites!)
  const [caregiverName, setCaregiverName] = useState<string>('');
  const [cgAllowEarlyWarning, setCgAllowEarlyWarning] = useState<boolean>(false);
  const [cgAllowFftModules, setCgAllowFftModules] = useState<boolean>(false);
  const [cgAllowRhythmSummary, setCgAllowRhythmSummary] = useState<boolean>(false);
  const [cgAllowPrivateJournals, setCgAllowPrivateJournals] = useState<boolean>(false);
  const [cgAllowSessionContent, setCgAllowSessionContent] = useState<boolean>(false);
  const [cgAllowAssessmentAnswers, setCgAllowAssessmentAnswers] = useState<boolean>(false);
  const [activeCaregiverGrant, setActiveCaregiverGrant] = useState<CaregiverAccessGrantRecord | null>(
    cleanDefaults.caregiverAccessGrant,
  );

  // 5. WHO-5 Well-Being (§6.2) & Clinical Report Preview / Redaction (§10.3) (T04 SAFE-01: Unanswered by default!)
  const [who5Items, setWho5Items] = useState<[number | null, number | null, number | null, number | null, number | null]>(
    cleanDefaults.who5ItemScores,
  );
  const [redactJournals, setRedactJournals] = useState<boolean>(true);
  const [redactSessions, setRedactSessions] = useState<boolean>(true);
  const [redactRawItems, setRedactRawItems] = useState<boolean>(true);
  const [redactMedNotes, setRedactMedNotes] = useState<boolean>(false);

  const bipolarMultiSignalEval = useMemo(
    () =>
      evaluateMultiSignalBipolarPrecautions({
        reducedNeedForSleepReported: sigReducedSleepNeed,
        elevatedOrIrritableMoodReported: sigElevatedIrritable,
        increasedEnergyOrGoalDirectedActivity: sigIncreasedEnergy,
        unusualTalkativenessOrRacingThoughts: sigRacingThoughts,
        increasedImpulsivityOrRiskyBehavior: sigImpulsivity,
        significantRoutineDeviation: sigRoutineDeviation,
        psychoticSymptomsOrSevereImpairment: false,
      }),
    [
      sigReducedSleepNeed,
      sigElevatedIrritable,
      sigIncreasedEnergy,
      sigRacingThoughts,
      sigImpulsivity,
      sigRoutineDeviation,
    ],
  );

  const safetyEval = useMemo(
    () =>
      evaluateMasterPlanSafetySubsystem({
        userId: 'current-user',
        acuteDistressIntensity: distressIntensity,
        multiSignalManiaOrMixedStateDetected: bipolarMultiSignalEval.promptHumanClinicalContactRecommended,
        countryCode,
      }),
    [distressIntensity, bipolarMultiSignalEval.promptHumanClinicalContactRecommended, countryCode],
  );

  const directoryStatus = useMemo(
    () => evaluateEmergencyDirectoryStatus({ countryCode }),
    [countryCode],
  );

  const filteredProtocols = useMemo(() => {
    const query = protocolSearchQuery.trim().toLowerCase();
    return MASTER_PROTOCOL_CATALOG.filter((p) => {
      if (p.therapy_model !== selectedModel) return false;
      if (selectedModel === 'DBT' && selectedDbtDomain !== 'ALL' && p.dbt_domain !== selectedDbtDomain) {
        return false;
      }
      if (protocolGuidanceFilter === 'clinician_assisted' && p.delivery_boundary !== 'clinician_assisted_required') {
        return false;
      }
      if (protocolGuidanceFilter === 'self_guided' && p.delivery_boundary === 'clinician_assisted_required') {
        return false;
      }
      if (protocolStatusFilter !== 'ALL' && p.status !== protocolStatusFilter) {
        return false;
      }
      if (query) {
        const haystack = [p.protocol_id, p.title_vi, p.title, ...p.goals, ...p.precautions]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [selectedModel, selectedDbtDomain, protocolSearchQuery, protocolGuidanceFilter, protocolStatusFilter]);

  const activeProtocol: ProtocolManifest = useMemo(() => {
    return (
      MASTER_PROTOCOL_CATALOG.find((p) => p.protocol_id === activeProtocolId) ??
      filteredProtocols[0] ??
      MASTER_PROTOCOL_CATALOG[0]!
    );
  }, [activeProtocolId, filteredProtocols]);

  const activeProtocolEligibility = useMemo(
    () =>
      evaluateProtocolExecutionEligibility({
        protocol: activeProtocol,
        pathwayState: safetyEval.pathwayState,
      }),
    [activeProtocol, safetyEval.pathwayState],
  );

  const isWho5Complete = useMemo(() => who5Items.every((v) => v !== null), [who5Items]);
  const who5Result = useMemo(
    () => (isWho5Complete ? scoreWho5WellBeing(who5Items.map((v) => v ?? 0)) : null),
    [isWho5Complete, who5Items],
  );

  const reportPreview = useMemo(
    () =>
      buildUserControlledReportWithRedaction({
        explicitUserRequestConfirmed: true,
        redactPrivateJournals: redactJournals,
        redactSessionTranscripts: redactSessions,
        redactRawAssessmentItems: redactRawItems,
        redactMedicationNotes: redactMedNotes,
        selfReportedMoodSummary:
          lang === 'vi'
            ? `Khí sắc hiện tại: ${moodPolarity}, Năng lượng: ${energyLevel}, Mức căng thẳng: ${distressIntensity}/10${who5Result ? `, WHO-5: ${who5Result.percentageScore}/100` : ' (WHO-5: Chưa thực hiện)'}.`
            : `Current mood: ${moodPolarity}, Energy: ${energyLevel}, Tension: ${distressIntensity}/10${who5Result ? `, WHO-5: ${who5Result.percentageScore}/100` : ' (WHO-5: not taken)'}.`,
        clinicianEnteredNotesSummary: tr('Chưa có ghi chú trực tiếp từ bác sĩ điều trị trong kỳ này.', 'No direct notes from your treating doctor for this period.'),
        privateJournals: [],
        assessments: who5Result
          ? [{ instrumentCode: 'WHO-5', date: new Date().toISOString().slice(0, 10), totalScore: who5Result.percentageScore }]
          : [],
      }),
    [redactJournals, redactSessions, redactRawItems, redactMedNotes, moodPolarity, energyLevel, distressIntensity, who5Result, lang],
  );

  const badgeStyle = WORKFLOW_STATE_BADGE[safetyEval.pathwayState];

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '0 16px 32px' }}>
      {/* Governing Clinical Scope & Live Pathway State Banner (§0.2, §1.2, §2.3) */}
      <div
        style={{
          padding: '14px 18px',
          borderRadius: '16px',
          backgroundColor: badgeStyle.bg,
          border: `1px solid ${badgeStyle.border}`,
          color: badgeStyle.text,
          marginBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>
              🛡️ {lang === 'vi' ? badgeStyle.titleVi : badgeStyle.titleEn}
            </div>
            <div style={{ fontSize: '0.83rem', marginTop: '4px', opacity: 0.92 }}>
              {lang === 'vi'
                ? 'Nguyên tắc bảo vệ: An toàn luôn ưu tiên trước bài tập • Công cụ hỗ trợ không thay thế chẩn đoán bác sĩ • Không tự ý thay đổi thuốc.'
                : 'Core Safeguards: Safety before engagement • Tools do not replace medical diagnosis • Never change medication without your doctor.'}
            </div>
          </div>
        </div>
      </div>

      {/* 6-Pillar Master Plan Sub-Navigation (Default: 3-Tier Architecture & 4-Stage Phased Care Pathway) */}
      <div style={{ display: sections.length > 1 ? 'flex' : 'none', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {(
          [
            ['three-tier-journey', '🎯', lang === 'vi' ? 'Sàng lọc & Gợi ý lộ trình' : 'Screening & Suggested Path'],
            ['protocols-68', '🧭', lang === 'vi' ? 'Thư viện Bài tập' : 'Exercise Library'],
            ['safety-plan-directory', '🛡️', lang === 'vi' ? 'Kế hoạch An toàn & 115' : 'Safety Plan & Urgent Help'],
            ['meds-and-bipolar', '💊', lang === 'vi' ? 'Theo dõi Thuốc & Dấu hiệu' : 'Medication & Early Signs'],
            ['fft-caregiver', '🤝', lang === 'vi' ? 'Chia sẻ với Người thân' : 'Family & Support'],
            ['who5-and-redaction', '📋', lang === 'vi' ? 'Sức khỏe & Tóm tắt Bác sĩ' : 'Well-being & Doctor Summary'],
          ] as const
        ).filter(([id]) => sections.includes(id)).map(([id, icon, label]) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              style={{
                padding: '9px 14px',
                borderRadius: '12px',
                border: active ? '2px solid var(--hub-bd-3e6359, #396476)' : '1px solid var(--hub-bd-d5e0dc, #DCE7EB)',
                backgroundColor: active ? 'var(--hub-bg-3e6359, #396476)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                color: active ? 'var(--hub-fg-ffffff, #FFFFFF)' : 'var(--hub-fg-26353d, #26353D)',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer',
              }}
            >
              <IconLabel icon={icon} text={label} />
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          AUTO-PINNED SAFETY PLAN CARD ON HOME TOP WHEN PHQ-9 Q9 >= 1 OR RED FLAG 48H
         ===================================================================== */}
      {threeTierEval.tier1SafetyAndTriage.pinSafetyPlanToHomeTop && (
        <div
          style={{
            padding: '14px 18px',
            borderRadius: '16px',
            backgroundColor: 'var(--hub-bg-fff1f2, #FFF1F2)',
            border: '2px solid var(--hub-bd-f43f5e, #F43F5E)',
            color: 'var(--hub-fg-881337, #881337)',
            marginBottom: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.94rem' }}>
              {tr('📌 ĐÃ GHIM LÊN ĐẦU TRANG CHỦ: Kế hoạch An toàn Cá nhân 6 Mục (Do Câu số 9 PHQ-9 ≥ 1 hoặc Cờ đỏ 48h)', '📌 PINNED TO THE TOP: your Personal Safety Plan (because PHQ-9 question 9 was 1 or more, or a 48-hour red flag)')}
            </div>
            <div style={{ fontSize: '0.83rem', marginTop: '3px' }}>
              {tr('• Chiến lược tự làm dịu:', '• Ways I calm myself:')}{' '}<strong>{spInternalCoping}</strong>{' '}{tr('• Người tin cậy:', '• Trusted person:')}{' '}<strong>{spTrustedContactName} ({spTrustedContactPhone})</strong>{' '}{tr('• Cấp cứu:', '• Emergency:')}{' '}<strong>115 / 1900 1267</strong>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setSubTab('safety-plan-directory')}
              style={{
                padding: '7px 13px',
                borderRadius: '9px',
                border: '1px solid var(--hub-bd-881337, #881337)',
                backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)',
                color: 'var(--hub-fg-881337, #881337)',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              {tr('🛡️ Xem / Sửa Kế hoạch An toàn', '🛡️ View / Edit Safety Plan')}
            </button>
            <button
              type="button"
              onClick={onOpenEmergencySos}
              style={{
                padding: '7px 13px',
                borderRadius: '9px',
                border: 'none',
                backgroundColor: 'var(--hub-bg-e11d48, #E11D48)',
                color: 'var(--hub-fg-ffffff, #FFFFFF)',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              {tr('🚨 Mở Cổng SOS & DBT TIPP', '🚨 Open SOS & Calming Skills')}
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 0 (DEFAULT): KIẾN TRÚC 3 TẦNG, ONBOARDING 4 MÀN HÌNH & LỘ TRÌNH 4 CHẶNG
         ===================================================================== */}
      {subTab === 'three-tier-journey' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* TIER 1: SAFETY & TRIAGE — 4-SCREEN ONBOARDING & ROUTING ENGINE */}
          <section
            style={{
              padding: '20px',
              borderRadius: '18px',
              backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)',
              border: '1px solid var(--hub-bd-d8e3df, #DCE7EB)',
              boxShadow: '0 4px 14px rgba(0,0,0,0.03)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--hub-fg-3e6359, #396476)', textTransform: 'uppercase' }}>
                  {tr('SÀNG LỌC AN TOÀN & GỢI Ý LỘ TRÌNH', 'SAFETY CHECK & PATHWAY SUGGESTION')}
                </div>
                <h3 style={{ margin: '3px 0 0', fontSize: '1.1rem', color: 'var(--hub-fg-1a272d, #1A272D)' }}>
                  {tr('Quy trình Phân luồng 4 Màn hình Ngắn (3–4 phút • Tự động định tuyến lộ trình phù hợp)', 'Short 4-Screen Check (3–4 minutes • suggests a pathway that fits you)')}
                </h3>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {([1, 2, 3, 4] as const).map((stepNum) => (
                  <button
                    key={stepNum}
                    type="button"
                    onClick={() => setOnboardingScreenStep(stepNum)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '9px',
                      border: onboardingScreenStep === stepNum ? '2px solid var(--hub-bd-3e6359, #396476)' : '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                      backgroundColor: onboardingScreenStep === stepNum ? 'var(--hub-bg-3e6359, #396476)' : 'var(--hub-bg-f8faf9, #F6F9FA)',
                      color: onboardingScreenStep === stepNum ? 'var(--hub-fg-ffffff, #FFFFFF)' : 'var(--hub-fg-334155, #334155)',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    {tr('Màn hình', 'Screen')}{' '}{stepNum}/4
                  </button>
                ))}
              </div>
            </div>

            {/* MÀN HÌNH 1: KIỂM TRA AN TOÀN & VAI TRÒ */}
            {onboardingScreenStep === 1 && (
              <div style={{ padding: '14px 16px', borderRadius: '14px', backgroundColor: 'var(--hub-bg-f8faf9, #F6F9FA)', border: '1px solid var(--hub-bd-e2e8f0, #E2E8F0)' }}>
                <div style={{ fontWeight: 800, color: 'var(--hub-fg-1e293b, #1E293B)', marginBottom: '10px' }}>
                  {tr('Bước 1 (Màn hình 1/4): Kiểm tra An toàn & Vai trò', 'Step 1 (Screen 1/4): Safety & Role Check')}
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '6px' }}>
                    {tr('Câu hỏi 1 (Vai trò): Bạn sử dụng ứng dụng cho chính mình hay để hỗ trợ người thân?', 'Question 1 (Role): Are you using the app for yourself or to support someone close to you?')}
                  </div>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setTtUserRole('self')}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '10px',
                        border: ttUserRole === 'self' ? '2px solid var(--hub-bd-3e6359, #396476)' : '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                        color: 'var(--hub-fg-1e293b, buttontext)', backgroundColor: ttUserRole === 'self' ? 'var(--hub-bg-e6f2ed, #E4EFF2)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                      }}
                    >
                      {tr('🙋 Cho chính mình', '🙋 For myself')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTtUserRole('caregiver')}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '10px',
                        border: ttUserRole === 'caregiver' ? '2px solid var(--hub-bd-3e6359, #396476)' : '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                        color: 'var(--hub-fg-1e293b, buttontext)', backgroundColor: ttUserRole === 'caregiver' ? 'var(--hub-bg-e6f2ed, #E4EFF2)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                      }}
                    >
                      {tr('🤝 Để hỗ trợ người thân (→ Chuyển sang Hướng dẫn Hỗ trợ Gia đình)', '🤝 To support someone close to me (→ goes to the Family Support Guide)')}
                    </button>
                  </div>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '6px' }}>
                    {tr('Câu hỏi 2: Trong 48 giờ qua, bạn có đang có ý định làm hại bản thân, hoặc trải qua tình trạng không ngủ nhiều ngày liên tục kèm kích động mất kiểm soát không?', 'Question 2: In the past 48 hours, have you intended to harm yourself, or gone several days without sleep together with agitation you could not control?')}
                  </div>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setTtAcuteRedFlag48h(false);
                        setTtConfirmedSafeAfterSos(false);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '10px',
                        border: !ttAcuteRedFlag48h ? '2px solid var(--hub-bd-16a34a, #16A34A)' : '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                        backgroundColor: !ttAcuteRedFlag48h ? 'var(--hub-bg-dcfce7, #DCFCE7)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                        color: 'var(--hub-fg-166534, #166534)',
                        fontWeight: 700,
                        fontSize: '0.86rem',
                        cursor: 'pointer',
                      }}
                    >
                      <span style={{ color: 'var(--hub-fg-16a34a, #16A34A)', fontSize: '1rem' }}>✅</span>{' '}{tr('Không có', 'No')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTtAcuteRedFlag48h(true);
                        setTtConfirmedSafeAfterSos(false);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '10px',
                        border: ttAcuteRedFlag48h ? '2px solid var(--hub-bd-dc2626, #DC2626)' : '1px solid var(--hub-bd-fca5a5, #FCA5A5)',
                        backgroundColor: ttAcuteRedFlag48h ? 'var(--hub-bg-fee2e2, #FEE2E2)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                        color: 'var(--hub-fg-991b1b, #991B1B)',
                        fontWeight: 700,
                        fontSize: '0.86rem',
                        cursor: 'pointer',
                      }}
                    >
                      <span style={{ color: 'var(--hub-fg-dc2626, #DC2626)', fontSize: '1rem' }}>🚨</span>{' '}{tr('Có', 'Yes')}
                    </button>
                  </div>
                </div>

                {threeTierEval.tier1SafetyAndTriage.acuteSosGateBlockedNormalFlow && (
                  <div style={{ padding: '14px', borderRadius: '12px', backgroundColor: 'var(--hub-bg-fef2f2, #FEF2F2)', border: '2px solid var(--hub-bd-dc2626, #DC2626)', color: 'var(--hub-fg-7f1d1d, #7F1D1D)', marginTop: '10px' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.94rem', marginBottom: '6px' }}>
                      {tr('🚨 LUỒNG THÔNG THƯỜNG ĐÃ TẠM KHÓA ĐỂ BẢO VỆ AN TOÀN TỨC THÌ CỦA BẠN', '🚨 THE REGULAR FLOW IS PAUSED TO PROTECT YOUR IMMEDIATE SAFETY')}
                    </div>
                    <div style={{ fontSize: '0.84rem', marginBottom: '10px', lineHeight: 1.5 }}>
                      {tr('• Tổng đài Cấp cứu Y tế:', '• Emergency medical services (Vietnam):')}{' '}<strong>115</strong>{' '}{tr('• Viện Sức khỏe Tâm thần (BV Bạch Mai):', '• National Institute of Mental Health (Bach Mai Hospital):')}{' '}<strong>1900 1267</strong>{' '}{tr('• BV Tâm thần TP.HCM:', '• Ho Chi Minh City Psychiatric Hospital:')}{' '}<strong>028 3923 4675</strong><br />
                      {tr('• Người thân tin cậy:', '• Trusted person:')}{' '}<strong>{spTrustedContactName} ({spTrustedContactPhone})</strong><br />
                      {tr('• Bài tập hạ nhiệt sinh lý tức thì:', '• Immediate body-calming exercise:')}{' '}<strong>{tr('DBT TIPP (Thở chậm vào 4 giây – thở ra 6 giây, thả lỏng cơ vai)', 'DBT TIPP (breathe in slowly for 4 seconds, out for 6 seconds, relax your shoulders)')}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        type="button"
                        onClick={onOpenEmergencySos}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '9px',
                          border: 'none',
                          backgroundColor: 'var(--hub-bg-dc2626, #DC2626)',
                          color: 'var(--hub-fg-ffffff, #FFFFFF)',
                          fontWeight: 700,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                        }}
                      >
                        {tr('🚨 Mở Toàn màn hình Cổng SOS & Thở Hạ nhiệt TIPP', '🚨 Open full-screen SOS & Calming Breath')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTtConfirmedSafeAfterSos(true)}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '9px',
                          border: '1px solid var(--hub-bd-065f46, #065F46)',
                          backgroundColor: 'var(--hub-bg-ecfdf5, #ECFDF5)',
                          color: 'var(--hub-fg-065f46, #065F46)',
                          fontWeight: 700,
                          fontSize: '0.83rem',
                          cursor: 'pointer',
                        }}
                      >
                        {tr('✓ Tôi xác nhận đã ở trạng thái an toàn để vào ứng dụng (Ghim Kế hoạch An toàn ở đầu trang)', '✓ I confirm I am safe enough to enter the app (the Safety Plan stays pinned at the top)')}
                      </button>
                    </div>
                  </div>
                )}

                {threeTierEval.tier1SafetyAndTriage.canEnterMainApp && (
                  <div style={{ marginTop: '10px', textAlign: 'right' }}>
                    <button
                      type="button"
                      onClick={() => setOnboardingScreenStep(2)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: 'var(--hub-bg-3e6359, #396476)',
                        color: 'var(--hub-fg-ffffff, #FFFFFF)',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                      }}
                    >
                      {tr('Tiếp tục sang Màn hình 2 (Sàng lọc PHQ-9 & GAD-7) →', 'Continue to Screen 2 (PHQ-9 & GAD-7 check) →')}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* MÀN HÌNH 2: THANG ĐO SÀNG LỌC TRẦM CẢM (PHQ-9) & LO ÂU (GAD-7) */}
            {onboardingScreenStep === 2 && (
              <div style={{ padding: '14px 16px', borderRadius: '14px', backgroundColor: 'var(--hub-bg-f8faf9, #F6F9FA)', border: '1px solid var(--hub-bd-e2e8f0, #E2E8F0)' }}>
                <div style={{ fontWeight: 800, color: 'var(--hub-fg-1e293b, #1E293B)', marginBottom: '10px' }}>
                  {tr('Bước 2a (Màn hình 2/4): Sàng lọc Trầm cảm (PHQ-9) & Lo âu (GAD-7)', 'Step 2a (Screen 2/4): Depression (PHQ-9) & Anxiety (GAD-7) Check')}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '4px' }}>
                      {tr('Câu 1. Mức độ trầm buồn, mệt mỏi, mất hứng thú trong 2 tuần qua (Thang PHQ-9:', 'Question 1. How much low mood, tiredness or loss of interest over the past 2 weeks (PHQ-9 scale:')}{' '}{ttPhq9Total}/27 — <span style={{ color: 'var(--hub-fg-3e6359, #396476)' }}>{lang === 'vi' ? threeTierEval.tier1SafetyAndTriage.phq9SeverityBandVi : threeTierEval.tier1SafetyAndTriage.phq9SeverityBandEn}</span>)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={27}
                      value={ttPhq9Total}
                      onChange={(e) => setTtPhq9Total(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                    <div style={{ fontSize: '0.78rem', color: 'var(--hub-fg-64748b, #64748B)' }}>
                      {tr('0–4: Bình thường | 5–9: Nhẹ | 10–14: Trung bình | ≥ 15: Nặng', '0–4: Minimal | 5–9: Mild | 10–14: Moderate | ≥ 15: Severe')}
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '4px' }}>
                      {tr('Câu 2. Tần suất xuất hiện ý nghĩ tự làm hại bản thân hoặc nghĩ rằng mình biến mất sẽ tốt hơn (', 'Question 2. How often you have had thoughts of harming yourself or that you would be better off gone (')}{ttPhq9Item9}/3):
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={3}
                      value={ttPhq9Item9}
                      onChange={(e) => setTtPhq9Item9(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                    <div style={{ fontSize: '0.78rem', color: ttPhq9Item9 >= 1 ? 'var(--hub-fg-be123c, #BE123C)' : 'var(--hub-fg-64748b, #64748B)', fontWeight: ttPhq9Item9 >= 1 ? 700 : 400 }}>
                      {ttPhq9Item9 >= 1
                        ? tr('📌 Điểm ≥ 1 (Vài ngày → Gần như mỗi ngày): Đã tự động ghim thẻ Kế hoạch An toàn lên đầu trang chủ!', '📌 Score ≥ 1 (several days → nearly every day): the Safety Plan card has been pinned to the top!')
                        : tr('0: Không lúc nào | 1: Vài ngày | 2: Hơn nửa số ngày | 3: Gần như mỗi ngày (Nếu ≥ 1 sẽ tự động ghim Kế hoạch An toàn).', '0: Not at all | 1: Several days | 2: More than half the days | 3: Nearly every day (1 or more pins the Safety Plan automatically).')}
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '4px' }}>
                      {tr('Câu 3. Mức độ lo âu, bồn chồn, căng thẳng khó kiểm soát trong 2 tuần qua (Thang GAD-7:', 'Question 3. How much anxiety, restlessness or hard-to-control tension over the past 2 weeks (GAD-7 scale:')}{' '}{ttGad7Total}/21 — <span style={{ color: 'var(--hub-fg-3e6359, #396476)' }}>{lang === 'vi' ? threeTierEval.tier1SafetyAndTriage.gad7SeverityBandVi : threeTierEval.tier1SafetyAndTriage.gad7SeverityBandEn}</span>)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={21}
                      value={ttGad7Total}
                      onChange={(e) => setTtGad7Total(Number(e.target.value))}
                      style={{ width: '100%' }}
                    />
                    <div style={{ fontSize: '0.78rem', color: 'var(--hub-fg-64748b, #64748B)' }}>
                      {tr('0–4: Bình thường | 5–9: Nhẹ | 10–14: Trung bình | ≥ 15: Nặng', '0–4: Minimal | 5–9: Mild | 10–14: Moderate | ≥ 15: Severe')}
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
                  <button
                    type="button"
                    onClick={() => setOnboardingScreenStep(1)}
                    style={{ padding: '7px 14px', borderRadius: '9px', border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)', color: 'var(--hub-fg-1e293b, buttontext)', backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)', cursor: 'pointer', fontWeight: 600 }}
                  >
                    {tr('← Quay lại Màn hình 1', '← Back to Screen 1')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnboardingScreenStep(3)}
                    style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', backgroundColor: 'var(--hub-bg-3e6359, #396476)', color: 'var(--hub-fg-ffffff, #FFFFFF)', fontWeight: 700, cursor: 'pointer' }}
                  >
                    {tr('Tiếp tục sang Màn hình 3 (Sàng lọc Lưỡng cực MDQ) →', 'Continue to Screen 3 (bipolar MDQ check) →')}
                  </button>
                </div>
              </div>
            )}

            {/* MÀN HÌNH 3: SÀNG LỌC KHÍ SẮC LƯỠNG CỰC (MDQ RÚT GỌN + TIỀN SỬ Y TẾ) */}
            {onboardingScreenStep === 3 && (
              <div style={{ padding: '14px 16px', borderRadius: '14px', backgroundColor: 'var(--hub-bg-f8faf9, #F6F9FA)', border: '1px solid var(--hub-bd-e2e8f0, #E2E8F0)' }}>
                <div style={{ fontWeight: 800, color: 'var(--hub-fg-1e293b, #1E293B)', marginBottom: '10px' }}>
                  {tr('Bước 2b (Màn hình 3/4): Sàng lọc Khí sắc Lưỡng cực (MDQ Rút gọn + Tiền sử Y tế)', 'Step 2b (Screen 3/4): Bipolar Mood Check (short MDQ + medical history)')}
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', marginBottom: '10px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={ttReportedBipolarHistory}
                    onChange={(e) => setTtReportedBipolarHistory(e.target.checked)}
                  />
                  <span>
                    <strong>{tr('Tiền sử y tế:', 'Medical history:')}</strong>{' '}{tr('Tôi từng được bác sĩ chẩn đoán hoặc theo dõi Rối loạn Lưỡng cực (Bipolar I, II, Cyclothymia).', 'A doctor has diagnosed or monitored me for a bipolar disorder (Bipolar I, II, Cyclothymia).')}
                  </span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', marginBottom: '10px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={ttBipolarMdqPositive}
                    onChange={(e) => setTtBipolarMdqPositive(e.target.checked)}
                  />
                  <span>
                    <strong>{tr('MDQ rút gọn:', 'Short MDQ:')}</strong>{' '}{tr('Tôi từng có những giai đoạn nhiều ngày liền tăng năng lượng bất thường, ngủ rất ít (3–4 tiếng) mà không thấy mệt, suy nghĩ/nói rất nhanh kèm hành vi bốc đồng (tiêu tiền, làm nhiều dự án cùng lúc).', 'I have had periods of several days in a row with unusually high energy, very little sleep (3–4 hours) without feeling tired, and very fast thoughts or speech together with impulsive behaviour (spending, many projects at once).')}
                  </span>
                </label>
                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
                  <button
                    type="button"
                    onClick={() => setOnboardingScreenStep(2)}
                    style={{ padding: '7px 14px', borderRadius: '9px', border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)', color: 'var(--hub-fg-1e293b, buttontext)', backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)', cursor: 'pointer', fontWeight: 600 }}
                  >
                    {tr('← Quay lại Màn hình 2', '← Back to Screen 2')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnboardingScreenStep(4)}
                    style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', backgroundColor: 'var(--hub-bg-3e6359, #396476)', color: 'var(--hub-fg-ffffff, #FFFFFF)', fontWeight: 700, cursor: 'pointer' }}
                  >
                    {tr('Tiếp tục sang Màn hình 4 (Phong cách Tâm lý & Rào cản) →', 'Continue to Screen 4 (Coping Style & Barriers) →')}
                  </button>
                </div>
              </div>
            )}

            {/* MÀN HÌNH 4: PHONG CÁCH TÂM LÝ (CBT VS DBT) & ĐO KHÁNG CỰ (TEAM-CBT) */}
            {onboardingScreenStep === 4 && (
              <div style={{ padding: '14px 16px', borderRadius: '14px', backgroundColor: 'var(--hub-bg-f8faf9, #F6F9FA)', border: '1px solid var(--hub-bd-e2e8f0, #E2E8F0)' }}>
                <div style={{ fontWeight: 800, color: 'var(--hub-fg-1e293b, #1E293B)', marginBottom: '10px' }}>
                  {tr('Bước 3 (Màn hình 4/4): Khảo sát Phong cách Tâm lý & Mức độ Trì hoãn / Rào cản (TEAM-CBT)', 'Step 3 (Screen 4/4): Coping Style & Procrastination / Barriers (TEAM-CBT)')}
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: '6px' }}>
                    {tr('1. Khi căng thẳng hoặc buồn phiền, trải nghiệm nào giống với bạn hơn?', '1. When you are stressed or upset, which experience is closer to yours?')}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setTtEmotionalStyle('A_cognitive_rumination')}
                      style={{
                        textAlign: 'left',
                        padding: '12px',
                        borderRadius: '12px',
                        border: ttEmotionalStyle === 'A_cognitive_rumination' ? '2px solid var(--hub-bd-3e6359, #396476)' : '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                        color: 'var(--hub-fg-1e293b, buttontext)', backgroundColor: ttEmotionalStyle === 'A_cognitive_rumination' ? 'var(--hub-bg-e6f2ed, #E4EFF2)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--hub-fg-1e293b, #1E293B)' }}>
                        {tr('🅰️ Lựa chọn A (Thiên về Nhận thức → Ưu tiên CBT / TEAM-CBT)', '🅰️ Option A (more thought-focused → CBT / TEAM-CBT first)')}
                      </div>
                      <div style={{ fontSize: '0.81rem', color: 'var(--hub-fg-475569, #475569)', marginTop: '4px' }}>
                        {tr('Suy nghĩ luẩn quẩn, tự trách móc bản thân, hay lo xa các kịch bản xấu chưa xảy ra.', 'Thoughts going in circles, blaming myself, worrying about bad scenarios that have not happened.')}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTtEmotionalStyle('B_emotional_surge')}
                      style={{
                        textAlign: 'left',
                        padding: '12px',
                        borderRadius: '12px',
                        border: ttEmotionalStyle === 'B_emotional_surge' ? '2px solid var(--hub-bd-3e6359, #396476)' : '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                        color: 'var(--hub-fg-1e293b, buttontext)', backgroundColor: ttEmotionalStyle === 'B_emotional_surge' ? 'var(--hub-bg-e6f2ed, #E4EFF2)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--hub-fg-1e293b, #1E293B)' }}>
                        {tr('🅱️ Lựa chọn B (Thiên về Điều tiết Cảm xúc → Ưu tiên DBT)', '🅱️ Option B (more emotion-regulation-focused → DBT first)')}
                      </div>
                      <div style={{ fontSize: '0.81rem', color: 'var(--hub-fg-475569, #475569)', marginTop: '4px' }}>
                        {tr('Cảm xúc bùng nổ dữ dội, hoảng loạn cơ thể, tức giận hoặc cảm giác trống rỗng sâu sắc.', 'Intense emotional outbursts, physical panic, anger, or a deep feeling of emptiness.')}
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 700, marginBottom: '4px' }}>
                    {tr('2. Đo lường Rào cản / Tâm lý "Biết nhưng mệt, trì hoãn chưa làm được" (', '2. Barriers / "I know, but I am tired and keep putting it off" (')}{ttResistanceScore}/10):
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={ttResistanceScore}
                    onChange={(e) => setTtResistanceScore(Number(e.target.value))}
                    style={{ width: '100%' }}
                  />
                  <div style={{ fontSize: '0.8rem', color: 'var(--hub-fg-3e6359, #396476)', fontWeight: 600 }}>
                    {ttResistanceScore >= 4
                      ? tr('🔓 Điểm ≥ 4: Hệ thống tự động mở khóa Chặng 2 (Module Gỡ rào cản TEAM-CBT) để bạn không bị áp lực khi bắt đầu!', '🔓 Score ≥ 4: Stage 2 (the TEAM-CBT barrier module) is unlocked automatically so starting feels less pressured!')
                      : tr('Điểm < 4: Bạn sẵn sàng đi thẳng vào bài tập can thiệp lõi (vẫn có thể mở Chặng 2 bất cứ lúc nào).', 'Score < 4: you are ready to go straight to the core exercises (Stage 2 can still be opened at any time).')}
                  </div>
                </div>
              </div>
            )}

            {/* KẾT QUẢ ĐỊNH TUYẾN TẦNG 1 */}
            <div
              style={{
                marginTop: '14px',
                padding: '14px 16px',
                borderRadius: '14px',
                backgroundColor: 'var(--hub-bg-f0fdf4, #F0FDF4)',
                border: '1px solid var(--hub-bd-bbf7d0, #BBF7D0)',
                color: 'var(--hub-fg-166534, #166534)',
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '0.94rem' }}>
                {tr('🎯 Lộ trình Gợi ý Dành Cho Bạn (Không phải chẩn đoán y khoa):', '🎯 Suggested Pathway For You (not a medical diagnosis):')}
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: '4px', color: 'var(--hub-fg-065f46, #065F46)' }}>
                {(lang === 'vi' ? threeTierEval.tier1SafetyAndTriage.suggestedTrackTitleVi : threeTierEval.tier1SafetyAndTriage.suggestedTrackTitleEn).replace(/^Track \d+:\s*/i, '')}
              </div>
              <div style={{ fontSize: '0.83rem', marginTop: '4px' }}>
                {lang === 'vi' ? threeTierEval.tier1SafetyAndTriage.suggestedTrackRationaleVi : threeTierEval.tier1SafetyAndTriage.suggestedTrackRationaleEn}
              </div>
            </div>
          </section>

          {/* TIER 2: PHASED CARE PATHWAY — 4 PROGRESSIVE STAGES */}
          <section
            style={{
              padding: '20px',
              borderRadius: '18px',
              backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)',
              border: '1px solid var(--hub-bd-d8e3df, #DCE7EB)',
              boxShadow: '0 4px 14px rgba(0,0,0,0.03)',
            }}
          >
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--hub-fg-3e6359, #396476)', textTransform: 'uppercase' }}>
              {tr('LỘ TRÌNH 4 CHẶNG', 'THE 4-STAGE PATHWAY')}
            </div>
            <h3 style={{ margin: '3px 0 6px', fontSize: '1.1rem', color: 'var(--hub-fg-1a272d, #1A272D)' }}>
              {tr('1. Ổn định cấp tính → 2. Gỡ rào cản → 3. Can thiệp lõi → 4. Duy trì & Phòng tái phát', '1. Stabilise → 2. Remove barriers → 3. Core work → 4. Maintain & prevent relapse')}
            </h3>
            <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: 'var(--hub-fg-475569, #475569)', lineHeight: 1.5 }}>
              💡 <strong>{tr('Cách dùng:', 'How to use:')}</strong>{' '}{tr('Thay vì bắt bạn làm ngay bài tập phân tích sâu khi đang kiệt sức hay hoảng loạn, hệ thống chia hành trình hồi phục thành', 'Instead of asking you to do deep analysis while exhausted or panicking, the app splits recovery into')}{' '}<strong>{tr('4 bước đi tuần tự vừa sức', '4 manageable steps in order')}</strong>{tr('. Hãy bấm vào nút', '. Press the')}{' '}<strong>{tr('“Bắt đầu Chặng...”', '“Start Stage...”')}</strong>{' '}{tr('ở bất kỳ chặng nào để mở ngay bài tập thực hành của chặng đó.', 'button on any stage to open its practice exercises right away.')}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              {threeTierEval.tier2PhasedCarePathway.stages.map((st) => (
                <div
                  key={st.stageId}
                  style={{
                    padding: '14px',
                    borderRadius: '14px',
                    backgroundColor: st.isRecommendedCurrentStage ? 'var(--hub-bg-f2f8f5, #F2F8F5)' : 'var(--hub-bg-f8faf9, #F6F9FA)',
                    border: st.isRecommendedCurrentStage ? '2px solid var(--hub-bd-3e6359, #396476)' : '1px solid var(--hub-bd-e2e8f0, #E2E8F0)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                      <span
                        style={{
                          padding: '3px 8px',
                          borderRadius: '7px',
                          backgroundColor: st.isRecommendedCurrentStage ? 'var(--hub-bg-3e6359, #396476)' : 'var(--hub-bg-e2e8f0, #E2E8F0)',
                          color: st.isRecommendedCurrentStage ? 'var(--hub-fg-ffffff, #FFFFFF)' : 'var(--hub-fg-334155, #334155)',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                        }}
                      >
                        {st.isRecommendedCurrentStage ? tr('⭐ Chặng Đề xuất Hiện tại', '⭐ Currently Suggested Stage') : `${tr('Chặng', 'Stage')} ${st.stageNumber}/4`}
                      </span>
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, color: st.unlocked ? 'var(--hub-fg-065f46, #065F46)' : 'var(--hub-fg-64748b, #64748B)' }}>
                        {st.unlocked ? tr('🔓 Đã mở', '🔓 Unlocked') : tr('Tùy chọn', 'Optional')}
                      </span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--hub-fg-1e293b, #1E293B)', marginBottom: '4px' }}>
                      {lang === 'vi' ? st.titleVi : st.titleEn}
                    </div>
                    <div style={{ fontSize: '0.79rem', color: 'var(--hub-fg-475569, #475569)', marginBottom: '8px', lineHeight: 1.4 }}>
                      {lang === 'vi' ? st.subtitleVi : st.subtitleEn}
                    </div>
                    <ul style={{ margin: '0 0 10px', paddingLeft: '16px', fontSize: '0.8rem', color: 'var(--hub-fg-334155, #334155)', lineHeight: 1.45 }}>
                      {(lang === 'vi' ? st.activitiesVi : st.activitiesEn).map((act) => (
                        <li key={act} style={{ marginBottom: '4px' }}>{act}</li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const firstPid = st.protocolIds[0];
                      const found = MASTER_PROTOCOL_CATALOG.find((p) => p.protocol_id === firstPid);
                      if (found) {
                        setSelectedModel(found.therapy_model);
                        setActiveProtocolId(found.protocol_id);
                      }
                      setSubTab('protocols-68');
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '9px',
                      border: 'none',
                      backgroundColor: st.isRecommendedCurrentStage ? 'var(--hub-bg-3e6359, #396476)' : 'var(--hub-bg-26353d, #26353D)',
                      color: 'var(--hub-fg-ffffff, #FFFFFF)',
                      fontWeight: 700,
                      fontSize: '0.81rem',
                      cursor: 'pointer',
                    }}
                  >
                    {tr('Bắt đầu Chặng', 'Start Stage')}{' '}{st.stageNumber} →
                  </button>
                </div>
              ))}
            </div>
          </section>

        </div>
      )}

      {/* =====================================================================
          SUB-TAB 1: 68 PROTOCOLS ACROSS ALL 7 THERAPY MODELS (§4.1-4.7 & §5.1)
         ===================================================================== */}
      {subTab === 'protocols-68' && (
        <div>
          {/* 7 Therapy Models Selector Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '10px',
              marginBottom: '14px',
            }}
          >
            {(Object.keys(THERAPY_MODEL_META) as TherapyModel[]).map((model) => {
              const meta = THERAPY_MODEL_META[model];
              const isSelected = selectedModel === model;
              return (
                <button
                  key={model}
                  type="button"
                  onClick={() => {
                    setSelectedModel(model);
                    const first = MASTER_PROTOCOL_CATALOG.find((p) => p.therapy_model === model);
                    if (first) {
                      setActiveProtocolId(first.protocol_id);
                      setActiveStepIdx(0);
                      setSessionState('idle');
                    }
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '12px 14px',
                    borderRadius: '14px',
                    border: isSelected ? '2px solid var(--hub-bd-3e6359, #396476)' : '1px solid var(--hub-bd-dce5e1, #DCE7EB)',
                    color: 'var(--hub-fg-1e293b, buttontext)', backgroundColor: isSelected ? 'var(--hub-bg-f2f8f5, #F2F8F5)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--hub-fg-1f2d33, #1F2D33)', marginBottom: '4px' }}>
                    {meta.icon} {lang === 'vi' ? meta.labelVi : meta.labelEn}
                  </div>
                  <div style={{ fontSize: '0.79rem', color: 'var(--hub-fg-4b5e67, #4B5E67)', lineHeight: 1.45 }}>
                    {lang === 'vi' ? meta.benefitVi : meta.benefitEn}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Expert Workspace Search, Guidance & Approval Filter Toolbar (§5.1 / UX-002) */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '14px',
              backgroundColor: 'var(--hub-bg-f8faf9, #F6F9FA)',
              border: '1px solid var(--hub-bd-dce5e1, #DCE7EB)',
              marginBottom: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <strong style={{ fontSize: '0.88rem', color: 'var(--hub-fg-1f2d33, #1F2D33)' }}>
                {lang === 'vi'
                  ? `🔬 Không gian Chuyên gia & Tham khảo 68 Phác đồ (${filteredProtocols.length} phù hợp)`
                  : `🔬 Clinician & Reference Catalog Filter (${filteredProtocols.length} matching)`}
              </strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--hub-fg-4b5e67, #4B5E67)' }}>
                {lang === 'vi'
                  ? 'Phác đồ nháp (draft) hoặc cần chuyên gia luôn bị khóa ở chế độ tự tập của người dùng.'
                  : 'Draft and clinician-assisted protocols stay locked in patient self-guided mode.'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="search"
                aria-label={lang === 'vi' ? 'Tìm trong 68 phác đồ theo tên, mã hoặc chỉ định' : 'Search 68 clinical protocols'}
                value={protocolSearchQuery}
                onChange={(e) => setProtocolSearchQuery(e.target.value)}
                placeholder={lang === 'vi' ? 'Tìm phác đồ (vd: CBT, giấc ngủ, lo âu)...' : 'Search protocol (e.g. CBT, sleep, anxiety)...'}
                style={{
                  flex: '1 1 220px',
                  minHeight: '48px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                  backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)',
                  color: 'var(--hub-fg-1f2d33, #1F2D33)',
                  fontSize: '0.88rem',
                }}
              />
              <select
                aria-label={lang === 'vi' ? 'Lọc theo mức độ hướng dẫn' : 'Filter by guidance level'}
                value={protocolGuidanceFilter}
                onChange={(e) => setProtocolGuidanceFilter(e.target.value as 'ALL' | 'self_guided' | 'clinician_assisted')}
                style={{
                  minHeight: '48px',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                  backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)',
                  color: 'var(--hub-fg-1f2d33, #1F2D33)',
                  fontSize: '0.86rem',
                }}
              >
                <option value="ALL">{lang === 'vi' ? 'Mọi mức hướng dẫn' : 'All guidance levels'}</option>
                <option value="self_guided">{lang === 'vi' ? 'Tự thực hành (Self-guided)' : 'Self-guided'}</option>
                <option value="clinician_assisted">{lang === 'vi' ? 'Cần Chuyên gia Đồng hành' : 'Clinician-assisted'}</option>
              </select>
              <select
                aria-label={lang === 'vi' ? 'Lọc theo trạng thái duyệt lâm sàng' : 'Filter by clinical approval status'}
                value={protocolStatusFilter}
                onChange={(e) => setProtocolStatusFilter(e.target.value as 'ALL' | 'draft' | 'approved')}
                style={{
                  minHeight: '48px',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                  backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)',
                  color: 'var(--hub-fg-1f2d33, #1F2D33)',
                  fontSize: '0.86rem',
                }}
              >
                <option value="ALL">{lang === 'vi' ? 'Mọi trạng thái duyệt' : 'All review statuses'}</option>
                <option value="draft">{lang === 'vi' ? 'Bản nháp (Chờ duyệt)' : 'Draft (Pending review)'}</option>
                <option value="approved">{lang === 'vi' ? 'Đã phê duyệt' : 'Approved'}</option>
              </select>
            </div>
          </div>

          {/* Optional 4-Domain Filter when DBT is selected (§4.3) */}
          {selectedModel === 'DBT' && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
              {(
                [
                  ['ALL', tr('Tất cả 19 kỹ năng DBT', 'All 19 DBT skills')],
                  ['Mindfulness', tr('1. Chánh niệm (Mindfulness • 4)', '1. Mindfulness (4)')],
                  ['Distress Tolerance', tr('2. Chịu đựng Căng thẳng (Distress Tolerance • 6)', '2. Distress Tolerance (6)')],
                  ['Emotion Regulation', tr('3. Điều hòa Cảm xúc (Emotion Regulation • 5)', '3. Emotion Regulation (5)')],
                  ['Interpersonal Effectiveness', tr('4. Hiệu quả Giao tiếp (Interpersonal • 4)', '4. Interpersonal Effectiveness (4)')],
                ] as const
              ).map(([domId, domLabel]) => (
                <button
                  key={domId}
                  type="button"
                  onClick={() => setSelectedDbtDomain(domId)}
                  style={{
                    minHeight: '48px',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    border: selectedDbtDomain === domId ? '2px solid var(--hub-bd-3e6359, #396476)' : '1px solid var(--hub-bd-d5e0dc, #DCE7EB)',
                    backgroundColor: selectedDbtDomain === domId ? 'var(--hub-bg-e6f2ed, #E4EFF2)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                    color: 'var(--hub-fg-1f2d33, #1F2D33)',
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  {domLabel}
                </button>
              ))}
            </div>
          )}

          {/* Protocol Pills within the selected Therapy Model (with RLLA / TC / RLLC Suitability Badges) */}
          <div style={{ fontSize: '0.78rem', color: 'var(--hub-fg-475569, #475569)', marginBottom: '8px' }}>
            💡 <strong>{tr('Chú thích nhóm phù hợp tham khảo:', 'Reference suitability groups:')}</strong> <code>[RLLA]</code>{' '}{tr('Rối loạn Lo âu •', 'Anxiety disorders •')}{' '}<code>[TC]</code>{' '}{tr('Trầm cảm •', 'Depression •')}{' '}<code>[RLLC]</code>{' '}{tr('Rối loạn Lưỡng cực', 'Bipolar disorder')}
          </div>
          {filteredProtocols.length === 0 ? (
            <div
              style={{
                padding: '16px',
                borderRadius: '14px',
                backgroundColor: 'var(--hub-bg-fffbeb, #FFFBEB)',
                border: '1px solid var(--hub-bd-fde68a, #FDE68A)',
                marginBottom: '16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              <span style={{ fontSize: '0.88rem', color: 'var(--hub-fg-78350f, #78350F)' }}>
                {lang === 'vi'
                  ? 'Không tìm thấy phác đồ nào khớp bộ lọc hiện tại trong nhóm liệu pháp này.'
                  : 'No protocols match your active filters in this therapy model.'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setProtocolSearchQuery('');
                  setProtocolGuidanceFilter('ALL');
                  setProtocolStatusFilter('ALL');
                  setSelectedDbtDomain('ALL');
                }}
                style={{
                  minHeight: '48px',
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--hub-bd-b45309, #B45309)',
                  backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)',
                  color: 'var(--hub-fg-92400e, #92400E)',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {lang === 'vi' ? 'Đặt lại bộ lọc' : 'Reset filters'}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {filteredProtocols.map((p) => {
                const isSelected = p.protocol_id === activeProtocol.protocol_id;
                const conds = resolveApplicableConditionCodes(p.protocol_id);
                return (
                  <button
                    key={p.protocol_id}
                    type="button"
                    onClick={() => {
                      setActiveProtocolId(p.protocol_id);
                      setActiveStepIdx(0);
                      setSessionState('idle');
                    }}
                    style={{
                      minHeight: '48px',
                      padding: '8px 13px',
                      borderRadius: '11px',
                      border: isSelected ? '2px solid var(--hub-bd-2a5247, #2A5247)' : '1px solid var(--hub-bd-d5e0dc, #DCE7EB)',
                      backgroundColor: isSelected ? 'var(--hub-bg-2a5247, #2A5247)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                      color: isSelected ? 'var(--hub-fg-ffffff, #FFFFFF)' : 'var(--hub-fg-26353d, #26353D)',
                      fontWeight: 600,
                      fontSize: '0.83rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <span>{lang === 'vi' ? p.title_vi : p.title}</span>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        padding: '1px 6px',
                        borderRadius: '6px',
                        backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : 'var(--hub-bg-edf4f0, #EDF4F0)',
                        color: isSelected ? 'var(--hub-fg-ffffff, #FFFFFF)' : 'var(--hub-fg-23533d, #23533D)',
                        fontWeight: 800,
                      }}
                    >
                      {conds.join('·')}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Standardized §5.1 Protocol Specification Card & Interactive 7-Step Session Flow */}
          <div
            style={{
              padding: '20px',
              borderRadius: '18px',
              backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)',
              border: '1px solid var(--hub-bd-d8e3df, #DCE7EB)',
              boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '0.78rem', fontWeight: 700, color: 'var(--hub-fg-4f7a65, #4F7A65)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <span>
                    {activeProtocol.therapy_model}
                    {activeProtocol.dbt_domain ? ` • ${activeProtocol.dbt_domain}` : ''}
                  </span>
                  {resolveApplicableConditionCodes(activeProtocol.protocol_id).map((c) => {
                    const spec = CLINICAL_CONDITION_BADGES[c];
                    return (
                      <span
                        key={c}
                        title={lang === 'vi' ? spec.fullLabelVi : spec.fullLabelEn}
                        style={{
                          padding: '2px 7px',
                          borderRadius: '6px',
                          backgroundColor: spec.bgHex,
                          color: spec.textHex,
                          border: `1px solid ${spec.borderHex}`,
                          fontSize: '0.72rem',
                          fontWeight: 800,
                        }}
                      >
                        {spec.shortLabelVi}
                      </span>
                    );
                  })}
                </div>
                <h3 style={{ margin: '4px 0 0', fontSize: '1.15rem', color: 'var(--hub-fg-1a272d, #1A272D)' }}>
                  {lang === 'vi' ? activeProtocol.title_vi : activeProtocol.title}
                </h3>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--hub-bg-fef3c7, #FEF3C7)',
                    color: 'var(--hub-fg-92400e, #92400E)',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                  }}
                >
                  {lang === 'vi'
                    ? (activeProtocol.status === 'approved' ? 'Đã phê duyệt' : 'Đang chờ chuyên gia duyệt')
                    : activeProtocol.status}
                </span>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: '8px',
                    backgroundColor:
                      activeProtocol.delivery_boundary === 'clinician_assisted_required' ? '#FCE7F3' : '#E0F2FE',
                    color:
                      activeProtocol.delivery_boundary === 'clinician_assisted_required' ? '#9D174D' : '#075985',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                  }}
                >
                  {activeProtocol.delivery_boundary === 'clinician_assisted_required'
                    ? (lang === 'vi' ? '👩‍⚕️ Cần Chuyên gia Đồng hành' : '👩‍⚕️ Clinician Assisted')
                    : (lang === 'vi' ? '🌱 Tự thực hành có hướng dẫn' : '🌱 Self-Guided')}
                </span>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--hub-bg-f3f4f6, #F3F4F6)',
                    color: 'var(--hub-fg-374151, #374151)',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                  }}
                >
                  ⏱️ {lang === 'vi' ? formatDurationVi(activeProtocol.estimated_duration) : activeProtocol.estimated_duration}
                </span>
              </div>
            </div>

            {/* Clinical Metadata Grid: Goals, Precautions, Contraindications, Evidence Source */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '10px',
                padding: '12px',
                borderRadius: '12px',
                backgroundColor: 'var(--hub-bg-f8faf9, #F6F9FA)',
                border: '1px solid var(--hub-bd-e5ece9, #E5ECE9)',
                fontSize: '0.83rem',
                marginBottom: '16px',
              }}
            >
              <div>
                <strong style={{ color: 'var(--hub-fg-1e3a32, #1E3A32)' }}>{tr('🎯 Mục tiêu bài tập:', '🎯 Exercise goals:')}</strong>
                <div style={{ marginTop: '4px', color: 'var(--hub-fg-37474f, #37474F)' }}>
                  {lang === 'vi' ? humanizeClinicalListVi(activeProtocol.goals) : activeProtocol.goals.join('; ')}
                </div>
              </div>
              <div>
                <strong style={{ color: 'var(--hub-fg-92400e, #92400E)' }}>{tr('⚠️ Lưu ý thận trọng:', '⚠️ Precautions:')}</strong>
                <div style={{ marginTop: '4px', color: 'var(--hub-fg-37474f, #37474F)' }}>
                  {lang === 'vi' ? humanizeClinicalListVi(activeProtocol.precautions) : activeProtocol.precautions.join('; ')}
                </div>
              </div>
              <div>
                <strong style={{ color: 'var(--hub-fg-991b1b, #991B1B)' }}>{tr('⛔ Khi nào KHÔNG nên dùng:', '⛔ When NOT to use:')}</strong>
                <div style={{ marginTop: '4px', color: 'var(--hub-fg-37474f, #37474F)' }}>
                  {lang === 'vi' ? humanizeClinicalListVi(activeProtocol.contraindications) : activeProtocol.contraindications.join('; ')}
                </div>
              </div>
              <div>
                <strong style={{ color: 'var(--hub-fg-1e40af, #1E40AF)' }}>{tr('📚 Nguồn tham khảo chuyên môn:', '📚 Professional references:')}</strong>
                <div style={{ marginTop: '4px', color: 'var(--hub-fg-37474f, #37474F)' }}>
                  {activeProtocol.evidence_references.map((r) => `${r.citation} (${r.relevant_section})`).join('; ')}
                </div>
              </div>
            </div>

            {/* MBCT-Specific Safeguard Controls */}
            {activeProtocol.therapy_model === 'MBCT' && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--hub-bg-eff6ff, #EFF6FF)',
                  border: '1px solid var(--hub-bd-bfdbfe, #BFDBFE)',
                  marginBottom: '14px',
                  fontSize: '0.84rem',
                  color: 'var(--hub-fg-1e3a8a, #1E3A8A)',
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: '6px' }}>
                  {tr('🍃 Lưu ý An toàn Chánh niệm:', '🍃 Mindfulness safety note:')}
                </div>
                <div style={{ marginBottom: '8px' }}>
                  {tr('• Bạn luôn có thể', '• You can always')}{' '}<strong>{tr('mở mắt nhìn một điểm cố định hoặc đặt bàn chân chạm sàn (Tiếp đất / Grounding)', 'keep your eyes open on a fixed point or rest your feet on the floor (grounding)')}</strong>{' '}{tr('thay vì nhắm mắt theo dõi hơi thở. Nếu bài tập làm tăng cảm giác phân ly, bồn chồn hoặc gợi lại ký ức khó chịu, hãy bấm', 'instead of closing your eyes to follow your breath. If the exercise increases dissociation, restlessness or brings back upsetting memories, press')}{' '}<strong>{tr('Dừng bài tập', 'Stop exercise')}</strong> ngay.
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
                  <input
                    className="haven-switch"
                    role="switch"
                    type="checkbox"
                    checked={mbctEyesOpenGrounding}
                    onChange={(e) => setMbctEyesOpenGrounding(e.target.checked)}
                  />
                  {tr('Bật chế độ Thực hành Mở mắt & Tiếp đất an toàn (Eyes-Open Grounding Alternative)', 'Turn on Eyes-Open & Grounding practice mode')}
                </label>
              </div>
            )}

            {/* Distress-Aware Session Controls & V2 Publication / Delivery Boundary Gate (T04 SAFE-03, SAFE-04) */}
            {!activeProtocolEligibility.canStartSession ? (
              <div
                style={{
                  padding: '16px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--hub-bg-fffbeb, #FFFBEB)',
                  border: '1px solid var(--hub-bd-fde68a, #FDE68A)',
                  color: 'var(--hub-fg-92400e, #92400E)',
                  fontSize: '0.88rem',
                  lineHeight: 1.5,
                }}
              >
                <div style={{ fontWeight: 800, marginBottom: '6px' }}>
                  🔒 {lang === 'vi' ? 'Đang chờ chuyên gia lâm sàng phê duyệt:' : 'Pending Clinical Review:'}
                </div>
                <div>{lang === 'vi' ? activeProtocolEligibility.noticeVi : activeProtocolEligibility.noticeEn}</div>
              </div>
            ) : (
            <div
              style={{
                padding: '16px',
                borderRadius: '14px',
                backgroundColor: 'var(--hub-bg-f4f8f6, #F4F8F6)',
                border: '1px solid var(--hub-bd-d5e2dd, #D5E2DD)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--hub-fg-1f2d33, #1F2D33)' }}>
                  {tr('🧭 Quy trình Thực hành Có Hướng dẫn (Bước', '🧭 Guided Practice (Step')}{' '}{activeStepIdx + 1}/{activeProtocol.steps.length})
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setUseNonWritingMode(!useNonWritingMode)}
                    style={{
                      padding: '6px 11px',
                      borderRadius: '9px',
                      border: '1px solid var(--hub-bd-3e6359, #396476)',
                      backgroundColor: useNonWritingMode ? 'var(--hub-bg-3e6359, #396476)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                      color: useNonWritingMode ? 'var(--hub-fg-ffffff, #FFFFFF)' : 'var(--hub-fg-3e6359, #396476)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {useNonWritingMode ? tr('✓ Đang bật: Chạm chọn (Không cần gõ chữ)', '✓ On: tap to choose (no typing needed)') : tr('👆 Chuyển sang Chạm chọn (Không cần gõ chữ)', '👆 Switch to tap to choose (no typing needed)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSessionState(sessionState === 'paused' ? 'active' : 'paused')}
                    style={{
                      padding: '6px 11px',
                      borderRadius: '9px',
                      border: '1px solid var(--hub-bd-d97706, #D97706)',
                      backgroundColor: 'var(--hub-bg-fffbeb, #FFFBEB)',
                      color: 'var(--hub-fg-92400e, #92400E)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {sessionState === 'paused' ? tr('▶️ Tiếp tục', '▶️ Resume') : tr('⏸️ Tạm dừng (Pause)', '⏸️ Pause')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveStepIdx((prev) => (prev + 1 < activeProtocol.steps.length ? prev + 1 : prev))
                    }
                    style={{
                      padding: '6px 11px',
                      borderRadius: '9px',
                      border: '1px solid var(--hub-bd-64748b, #64748B)',
                      backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)',
                      color: 'var(--hub-fg-334155, #334155)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {tr('⏭️ Bỏ qua bước này (Skip)', '⏭️ Skip this step')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSessionState('stopped')}
                    style={{
                      padding: '6px 11px',
                      borderRadius: '9px',
                      border: '1px solid var(--hub-bd-dc2626, #DC2626)',
                      backgroundColor: 'var(--hub-bg-fef2f2, #FEF2F2)',
                      color: 'var(--hub-fg-991b1b, #991B1B)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {tr('⏹️ Dừng bài tập (Stop)', '⏹️ Stop exercise')}
                  </button>
                </div>
              </div>

              {sessionState === 'stopped' ? (
                <div style={{ padding: '14px', borderRadius: '12px', backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)', border: '1px solid var(--hub-bd-e2e8f0, #E2E8F0)' }}>
                  <strong style={{ color: 'var(--hub-fg-1e293b, #1E293B)' }}>{tr('🌿 Bạn đã chủ động dừng bài tập an toàn.', '🌿 You chose to stop the exercise safely.')}</strong>
                  <p style={{ margin: '6px 0 10px', fontSize: '0.86rem', color: 'var(--hub-fg-475569, #475569)' }}>
                    {tr('Việc dừng lại khi thấy mệt hoặc chưa phù hợp là hoàn toàn bình thường (quyền tự quyết của người dùng theo §0.2). Bạn có thể thử một bước nhỏ hơn hoặc mở hỗ trợ con người.', 'Stopping when you feel tired or it does not fit is completely fine; it is your decision. You can try a smaller step or open human support.')}
                  </p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setSessionState('active');
                        setActiveStepIdx(0);
                      }}
                      style={{
                        padding: '7px 13px',
                        borderRadius: '9px',
                        border: '1px solid var(--hub-bd-3e6359, #396476)',
                        backgroundColor: 'var(--hub-bg-3e6359, #396476)',
                        color: 'var(--hub-fg-ffffff, #FFFFFF)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {tr('🔄 Mở lại từ Bước 1', '🔄 Restart from Step 1')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubTab('safety-plan-directory')}
                      style={{
                        padding: '7px 13px',
                        borderRadius: '9px',
                        border: '1px solid var(--hub-bd-be123c, #BE123C)',
                        backgroundColor: 'var(--hub-bg-fff1f2, #FFF1F2)',
                        color: 'var(--hub-fg-881337, #881337)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {tr('🆘 Mở Kế hoạch An toàn & Liên hệ Người hỗ trợ', '🆘 Open Safety Plan & Contact a Support Person')}
                    </button>
                  </div>
                </div>
              ) : sessionState === 'paused' ? (
                <div style={{ padding: '14px', borderRadius: '12px', backgroundColor: 'var(--hub-bg-fffbeb, #FFFBEB)', color: 'var(--hub-fg-92400e, #92400E)', fontSize: '0.88rem' }}>
                  {tr('⏸️ Phiên thực hành đang tạm dừng. Hãy hít thở nhẹ nhàng, uống một ngụm nước và bấm', '⏸️ The session is paused. Breathe gently, take a sip of water and press')}{' '}<strong>{tr('Tiếp tục', 'Resume')}</strong>{' '}{tr('bất cứ khi nào bạn sẵn sàng.', 'whenever you are ready.')}
                </div>
              ) : (
                (() => {
                  const currentStep = activeProtocol.steps[activeStepIdx] ?? activeProtocol.steps[0]!;
                  const stepKey = `${activeProtocol.protocol_id}:${currentStep.id}`;
                  return (
                    <div style={{ padding: '14px', borderRadius: '12px', backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)', border: '1px solid var(--hub-bd-dce5e1, #DCE7EB)' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--hub-fg-1f2d33, #1F2D33)', marginBottom: '8px' }}>
                        {lang === 'vi' ? currentStep.titleVi : currentStep.titleEn}
                      </div>

                      {useNonWritingMode ? (
                        <div>
                          <div style={{ fontSize: '0.84rem', color: 'var(--hub-fg-4b5e67, #4B5E67)', marginBottom: '8px' }}>
                            👆 <strong>{tr('Phương án không cần gõ chữ:', 'No-typing option:')}</strong>{' '}
                            {lang === 'vi'
                              ? currentStep.nonWritingAlternativeVi ?? 'Chạm chọn một phản hồi phù hợp với bạn lúc này:'
                              : currentStep.nonWritingAlternativeEn ?? 'Tap an option that fits right now:'}
                          </div>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                            {[
                              tr('Mình muốn đi từng bước thật nhỏ và chậm rãi', 'I want to go in very small, slow steps'),
                              tr('Mình nhận thấy cơ thể đang hơi căng nhưng vẫn trong tầm kiểm soát', 'I notice my body is a little tense but still within my control'),
                              tr('Mình muốn ghi nhận cảm xúc này mà không tự trách bản thân', 'I want to acknowledge this feeling without blaming myself'),
                              tr('Chưa chắc chắn lắm — mình muốn giữ ở mức quan sát nhẹ nhàng', 'Not really sure yet — I want to stay with gentle observing'),
                            ].map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setSelectedTapOption(opt);
                                  setStepNotes((prev) => ({ ...prev, [stepKey]: opt }));
                                }}
                                style={{
                                  padding: '7px 12px',
                                  borderRadius: '16px',
                                  border: selectedTapOption === opt ? '2px solid var(--hub-bd-3e6359, #396476)' : '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                                  backgroundColor: selectedTapOption === opt ? 'var(--hub-bg-e6f2ed, #E4EFF2)' : 'var(--hub-bg-f8fafc, #F8FAFC)',
                                  color: 'var(--hub-fg-1e293b, #1E293B)',
                                  fontSize: '0.82rem',
                                  cursor: 'pointer',
                                }}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <textarea
                          rows={2}
                          value={stepNotes[stepKey] ?? ''}
                          onChange={(e) =>
                            setStepNotes((prev) => ({ ...prev, [stepKey]: e.target.value }))
                          }
                          placeholder={tr('Ghi chú ngắn gọn (tùy chọn — không bắt buộc viết dài)...', 'Short note (optional — no need to write much)...')}
                          style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            padding: '10px 12px',
                            borderRadius: '10px',
                            border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                            fontSize: '0.88rem',
                            marginBottom: '10px',
                          }}
                        />
                      )}

                      {/* Outcome Domain Check (§6.4) on final step */}
                      {activeStepIdx === activeProtocol.steps.length - 1 && (
                        <div
                          style={{
                            padding: '10px 12px',
                            borderRadius: '10px',
                            backgroundColor: 'var(--hub-bg-f8faf9, #F6F9FA)',
                            border: '1px solid var(--hub-bd-e2e8f0, #E2E8F0)',
                            marginBottom: '10px',
                            fontSize: '0.83rem',
                          }}
                        >
                          <div style={{ fontWeight: 700, marginBottom: '6px' }}>
                            {tr('📊 Ghi nhận Trải nghiệm Sau Bài tập (Phản hồi cá nhân, không dùng làm đánh giá y khoa):', '📊 How it felt after the exercise (personal feedback, not used as a medical assessment):')}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '6px' }}>
                            <span>{tr('Mức độ căng thẳng hiện tại:', 'Current tension level:')}{' '}<strong>{postSkillDistress}/10</strong></span>
                            <input
                              type="range"
                              min={0}
                              max={10}
                              value={postSkillDistress}
                              onChange={(e) => setPostSkillDistress(Number(e.target.value))}
                            />
                          </div>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={adverseExperienceReported}
                              onChange={(e) => setAdverseExperienceReported(e.target.checked)}
                            />
                            {tr('Bài tập này làm mình thấy khó chịu / căng thẳng hơn (Ghi nhận trải nghiệm không mong muốn để điều chỉnh lộ trình)', 'This exercise made me feel more uncomfortable / tense (records an unwanted experience so the pathway can be adjusted)')}
                          </label>
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            disabled={activeStepIdx === 0}
                            onClick={() => setActiveStepIdx((prev) => Math.max(0, prev - 1))}
                            style={{
                              padding: '7px 13px',
                              borderRadius: '9px',
                              border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                              backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)',
                              color: 'var(--hub-fg-334155, #334155)',
                              fontSize: '0.82rem',
                              fontWeight: 600,
                              cursor: activeStepIdx === 0 ? 'not-allowed' : 'pointer',
                              opacity: activeStepIdx === 0 ? 0.5 : 1,
                            }}
                          >
                            {tr('← Bước trước', '← Previous step')}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveStepIdx((prev) =>
                                prev + 1 < activeProtocol.steps.length ? prev + 1 : 0,
                              )
                            }
                            style={{
                              padding: '7px 14px',
                              borderRadius: '9px',
                              border: 'none',
                              backgroundColor: 'var(--hub-bg-3e6359, #396476)',
                              color: 'var(--hub-fg-ffffff, #FFFFFF)',
                              fontSize: '0.83rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {activeStepIdx + 1 < activeProtocol.steps.length
                              ? tr('Bước tiếp theo →', 'Next step →')
                              : tr('✓ Hoàn tất & Lưu theo sự đồng ý của bạn', '✓ Finish & Save with your consent')}
                          </button>
                        </div>
                        <span style={{ fontSize: '0.76rem', color: 'var(--hub-fg-64748b, #64748B)' }}>
                          ℹ️ {lang === 'vi' ? activeProtocol.limitations_statement_vi : activeProtocol.limitations_statement_en}
                        </span>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 2: 6-SECTION PERSONAL SAFETY PLAN & OFFLINE EMERGENCY DIRECTORY (§3.3-3.4)
         ===================================================================== */}
      {subTab === 'safety-plan-directory' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '16px' }}>
          {/* 6-Section Personal Safety Plan (§3.4) */}
          <div style={{ padding: '20px', borderRadius: '18px', backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)', border: '1px solid var(--hub-bd-d8e3df, #DCE7EB)' }}>
            <h3 style={{ marginTop: 0, marginBottom: '6px', color: 'var(--hub-fg-1a272d, #1A272D)' }}>
              🛡️ {tr('Kế hoạch An toàn Cá nhân 6 Mục', 'Personal Safety Plan (6 sections)')}
            </h3>
            <p style={{ marginTop: 0, fontSize: '0.83rem', color: 'var(--hub-fg-4b5e67, #4B5E67)', marginBottom: '14px' }}>
              {tr(
                'Hoàn toàn tự nguyện, lưu ngoại tuyến trên thiết bị và khuyến khích thảo luận cùng chuyên gia y tế.',
                'Entirely voluntary, stored offline on this device. We encourage you to discuss it with a health professional.',
              )}
            </p>

            {(
              [
                [tr('1. Dấu hiệu cho thấy mình sắp không ổn:', '1. Signs that I am starting to feel unwell:'), spWarningSigns, setSpWarningSigns],
                [tr('2. Việc mình tự làm để dịu lại:', '2. Things I can do on my own to calm down:'), spInternalCoping, setSpInternalCoping],
                [tr('3. Người & nơi giúp mình phân tâm an toàn:', '3. People and places that distract me safely:'), spDistractionPlaces, setSpDistractionPlaces],
              ] as const
            ).map(([label, val, setter]) => (
              <div key={label} style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--hub-fg-26353d, #26353D)', marginBottom: '4px' }}>
                  {label}
                </label>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => setter(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 10px',
                    borderRadius: '9px',
                    border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                    fontSize: '0.84rem',
                  }}
                />
              </div>
            ))}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '8px', marginBottom: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--hub-fg-26353d, #26353D)', marginBottom: '4px' }}>
                  {tr('4. Người tin cậy để nhờ giúp (Tên):', '4. A trusted person I can ask for help (name):')}
                </label>
                <input
                  type="text"
                  value={spTrustedContactName}
                  onChange={(e) => setSpTrustedContactName(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '9px', border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)', fontSize: '0.84rem' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--hub-fg-26353d, #26353D)', marginBottom: '4px' }}>
                  {tr('Số điện thoại người tin cậy:', "Trusted person's phone number:")}
                </label>
                <input
                  type="text"
                  value={spTrustedContactPhone}
                  onChange={(e) => setSpTrustedContactPhone(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '9px', border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)', fontSize: '0.84rem' }}
                />
              </div>
            </div>

            {(
              [
                [tr('5. Bác sĩ / cơ sở y tế mình sẽ liên hệ:', '5. The doctor or clinic I will contact:'), spProfessionalContact, setSpProfessionalContact],
              ] as const
            ).map(([label, val, setter]) => (
              <div key={label} style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--hub-fg-26353d, #26353D)', marginBottom: '4px' }}>
                  {label}
                </label>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => setter(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 10px',
                    borderRadius: '9px',
                    border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                    fontSize: '0.84rem',
                  }}
                />
              </div>
            ))}
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', marginBottom: '12px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={spExplicitContactConsent}
                onChange={(e) => setSpExplicitContactConsent(e.target.checked)}
              />
              <span>
                {tr(
                  'Tôi đồng ý rõ ràng cho phép lưu thông tin liên hệ của người tin cậy trong Kế hoạch An toàn trên thiết bị.',
                  "I explicitly agree to store my trusted person's contact details in the Safety Plan on this device.",
                )}
              </span>
            </label>

            {(
              [
                [tr('6. Cách làm nơi ở an toàn hơn:', '6. Ways to make my surroundings safer:'), spEnvironmentSafety, setSpEnvironmentSafety],
              ] as const
            ).map(([label, val, setter]) => (
              <div key={label} style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--hub-fg-26353d, #26353D)', marginBottom: '4px' }}>
                  {label}
                </label>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => setter(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 10px',
                    borderRadius: '9px',
                    border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                    fontSize: '0.84rem',
                  }}
                />
              </div>
            ))}

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  const res = validatePersonalSafetyPlan({
                    id: 'sp-local-1',
                    userId: 'current-user',
                    section1PersonalWarningSigns: [spWarningSigns],
                    section2InternalCopingStrategies: [spInternalCoping],
                    section3DistractionPeopleAndPlaces: [{ label: spDistractionPlaces }],
                    section4TrustedPeopleToAskForHelp: spTrustedContactPhone
                      ? [{ name: spTrustedContactName, relationship: 'Trusted', phone: spTrustedContactPhone }]
                      : [],
                    section5ProfessionalAndEmergencyContacts: spProfessionalContact.trim()
                      ? [{ name: spProfessionalContact, roleOrService: 'Emergency', phone: '115' }]
                      : [],
                    section6EnvironmentSafetySteps: [spEnvironmentSafety],
                    explicitConsentForStoringContacts: spExplicitContactConsent,
                  });
                  const storedLocally = res.valid && saveLocalSafetyPlan(storageNamespace, buildLocalSafetyPlanDraft());
                  setSpSavedMessage(
                    storedLocally
                      ? tr(
                          '✓ Đã kiểm tra hợp lệ và lưu Kế hoạch An toàn 6 mục trên thiết bị này (sẵn sàng truy cập cả khi mất mạng).',
                          '✓ Checked and saved your 6-section Safety Plan on this device (available offline too).',
                        )
                      : res.valid
                      ? tr(
                          '⚠️ Kế hoạch hợp lệ nhưng trình duyệt không cho lưu trên thiết bị.',
                          '⚠️ The plan is valid, but the browser did not allow saving it on this device.',
                        )
                      : `${tr('⚠️ Không thể lưu:', '⚠️ Could not save:')} ${res.errors.join(' ')}`,
                  );
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: 'var(--hub-bg-3e6359, #396476)',
                  color: 'var(--hub-fg-ffffff, #FFFFFF)',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                💾 {tr('Lưu Kế hoạch An toàn', 'Save Safety Plan')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSpTrustedContactName('');
                  setSpTrustedContactPhone('');
                  const lastSaved = loadLocalSafetyPlan(storageNamespace);
                  const removed =
                    !lastSaved ||
                    saveLocalSafetyPlan(storageNamespace, {
                      ...lastSaved,
                      trustedContactName: '',
                      trustedContactPhone: '',
                      explicitContactConsent: lastSaved.explicitContactConsent && spExplicitContactConsent,
                    });
                  setSpSavedMessage(
                    removed
                      ? tr(
                          '🗑️ Đã xóa tên và số điện thoại của người tin cậy (mục 4). Mục 5 về bác sĩ / cơ sở y tế vẫn được giữ.',
                          "🗑️ Removed the trusted person's name and phone number (section 4). Section 5, your doctor or clinic, is kept.",
                        )
                      : tr(
                          '⚠️ Đã xóa trên màn hình, nhưng trình duyệt không cho ghi nên bản đã lưu trên thiết bị vẫn còn người tin cậy. Hãy thử lại.',
                          '⚠️ Cleared on screen, but the browser blocked the write, so the copy saved on this device still has the trusted person. Please try again.',
                        ),
                  );
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--hub-bd-dc2626, #DC2626)',
                  backgroundColor: 'var(--hub-bg-fef2f2, #FEF2F2)',
                  color: 'var(--hub-fg-991b1b, #991B1B)',
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                🗑️ {tr('Xóa người tin cậy', 'Remove trusted person')}
              </button>
            </div>
            {spSavedMessage && (
              <div style={{ marginTop: '10px', padding: '10px', borderRadius: '9px', backgroundColor: 'var(--hub-bg-f0fdf4, #F0FDF4)', color: 'var(--hub-fg-166534, #166534)', fontSize: '0.83rem', fontWeight: 600 }}>
                {spSavedMessage}
              </div>
            )}
          </div>

          {/* Reviewed Offline Emergency Directory (§3.3) */}
          <details className="haven-collapsible" style={{ padding: '20px', borderRadius: '18px', backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)', border: '1px solid var(--hub-bd-d8e3df, #DCE7EB)' }}>
            <summary style={{ cursor: 'pointer', padding: '10px 0', fontWeight: 700, fontSize: '1.05rem', color: 'var(--hub-fg-1a272d, #1A272D)' }}>
              📞 {tr('Số điện thoại khẩn cấp', 'Emergency phone numbers')}
            </summary>
            <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '8px 0' }}>
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value as 'VN' | 'US')}
                style={{ padding: '5px 10px', borderRadius: '8px', border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)', fontSize: '0.83rem' }}
              >
                <option value="VN">🇻🇳 {tr('Việt Nam (VN)', 'Vietnam (VN)')}</option>
                <option value="US">🇺🇸 {tr('Hoa Kỳ / Canada (US)', 'United States / Canada (US)')}</option>
              </select>
            </div>

            <div style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: 'var(--hub-bg-fff1f2, #FFF1F2)', border: '1px solid var(--hub-bd-fecdd3, #FECDD3)', color: 'var(--hub-fg-881337, #881337)', fontSize: '0.82rem', marginBottom: '12px' }}>
              <strong>⚠️ {tr('Lưu ý bắt buộc:', 'Important notice:')}</strong>{' '}
              {lang === 'vi' ? directoryStatus.nonMonitoringNoticeVi : directoryStatus.nonMonitoringNoticeEn}
              <div style={{ marginTop: '4px', fontSize: '0.78rem', opacity: 0.9 }}>
                {tr('Ngày xác minh danh bạ gần nhất:', 'Directory last verified on:')}{' '}
                <strong>{directoryStatus.directory.lastVerifiedDate}</strong> •{' '}
                {tr('Không dùng số điện thoại do AI tự sinh.', 'No AI-generated phone numbers are used.')}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {directoryStatus.directory.contacts.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '12px',
                    backgroundColor: c.isEmergencyDispatch ? 'var(--hub-bg-fef2f2, #FEF2F2)' : 'var(--hub-bg-f8faf9, #F6F9FA)',
                    border: `1px solid ${c.isEmergencyDispatch ? 'var(--hub-bd-fca5a5, #FCA5A5)' : 'var(--hub-bd-dce5e1, #DCE7EB)'}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ color: 'var(--hub-fg-1e293b, #1E293B)', fontSize: '0.9rem' }}>
                      {lang === 'vi' ? c.nameVi : c.nameEn}
                    </strong>
                    <a
                      href={`tel:${c.phone.replace(/\s+/g, '')}`}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        backgroundColor: c.isEmergencyDispatch ? 'var(--hub-bg-dc2626, #DC2626)' : 'var(--hub-bg-3e6359, #396476)',
                        color: 'var(--hub-fg-ffffff, #FFFFFF)',
                        textDecoration: 'none',
                        fontWeight: 700,
                        fontSize: '0.83rem',
                      }}
                    >
                      📞 {tr('Gọi', 'Call')} {c.phone}
                    </a>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--hub-fg-475569, #475569)', marginTop: '4px' }}>
                    {tr('Giờ hoạt động:', 'Hours:')} {lang === 'vi' ? c.hours : c.hoursEn ?? c.hours} •{' '}
                    {lang === 'vi' ? c.notesVi : c.notesEn ?? c.notesVi}
                  </div>
                </div>
              ))}
            </div>
          </details>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 3: MEDICATION SUPPORT (§7) & MULTI-SIGNAL BIPOLAR (§3.5)
         ===================================================================== */}
      {subTab === 'meds-and-bipolar' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '16px' }}>
          {/* Medication Support (§7) */}
          <div style={{ padding: '20px', borderRadius: '18px', backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)', border: '1px solid var(--hub-bd-d8e3df, #DCE7EB)' }}>
            <h3 style={{ marginTop: 0, marginBottom: '6px', color: 'var(--hub-fg-1a272d, #1A272D)' }}>
              💊 {tr('Hỗ trợ Nhắc lịch & Ghi chép Thuốc', 'Medication Reminders & Log')}
            </h3>
            <div style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: 'var(--hub-bg-fffbeb, #FFFBEB)', border: '1px solid var(--hub-bd-fde68a, #FDE68A)', color: 'var(--hub-fg-92400e, #92400E)', fontSize: '0.82rem', marginBottom: '12px' }}>
              {lang === 'vi' ? (
                <>
                  <strong>Ranh giới Y khoa:</strong> Ứng dụng chỉ là công cụ nhắc lịch và ghi chép do bạn tự nhập. Ứng dụng <strong>không kê đơn, không thẩm định toa thuốc</strong> và tuyệt đối không khuyên tăng/giảm liều, uống bù gấp đôi hay ngưng thuốc.
                </>
              ) : (
                <>
                  <strong>Medical boundary:</strong> This app is only a reminder and a log of what you enter yourself. It <strong>does not prescribe or review prescriptions</strong> and never advises raising or lowering a dose, doubling up after a missed dose, or stopping a medication.
                </>
              )}
            </div>

            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '4px' }}>
                {tr('1. Lịch nhắc thuốc (Tách biệt với xác nhận đã uống):', '1. Reminder schedule (separate from confirming a dose):')}
              </label>
              <input
                type="text"
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder={tr('Tên thuốc theo toa bác sĩ...', 'Medication name as prescribed...')}
                style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '9px', border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)', marginBottom: '6px', fontSize: '0.84rem' }}
              />
              <input
                type="text"
                value={medSchedule}
                onChange={(e) => setMedSchedule(e.target.value)}
                placeholder={tr('Khung giờ nhắc...', 'Reminder time...')}
                style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '9px', border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)', fontSize: '0.84rem' }}
              />
            </div>

            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '4px' }}>
                {tr('2. Nhật ký Xác nhận Uống thuốc (MedicationLog — Trung tính, không phán xét):', '2. Dose log (neutral, no judgement):')}
              </label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                {(
                  [
                    ['taken', tr('✓ Đã uống (Taken)', '✓ Taken')],
                    ['missed', tr('⏸️ Quên liều (Missed)', '⏸️ Missed')],
                    ['uncertain', tr('❓ Không chắc chắn (Uncertain)', '❓ Not sure')],
                  ] as const
                ).map(([st, label]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setMedIntakeStatus(st)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '9px',
                      border: medIntakeStatus === st ? '2px solid var(--hub-bd-3e6359, #396476)' : '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                      color: 'var(--hub-fg-1e293b, buttontext)', backgroundColor: medIntakeStatus === st ? 'var(--hub-bg-e6f2ed, #E4EFF2)' : 'var(--hub-bg-ffffff, #FFFFFF)',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={medSideEffectNote}
                onChange={(e) => setMedSideEffectNote(e.target.value)}
                placeholder={tr('Ghi chú tác dụng phụ nghi ngờ để hỏi bác sĩ/dược sĩ (tùy chọn)...', 'Possible side effect to ask your doctor or pharmacist about (optional)...')}
                style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '9px', border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)', fontSize: '0.84rem' }}
              />
            </div>

            <button
              type="button"
              disabled={!medName.trim() || !medIntakeStatus}
              onClick={() => {
                if (!medName.trim() || !medIntakeStatus) return;
                setMedLogs((prev) => [
                  {
                    id: `ml-${Date.now()}`,
                    name: medName.trim(),
                    status: medIntakeStatus,
                    note: medSideEffectNote,
                    time: new Date().toLocaleTimeString(),
                  },
                  ...prev,
                ]);
                setMedSideEffectNote('');
              }}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: !medName.trim() || !medIntakeStatus ? 'var(--hub-bg-94a3b8, #94A3B8)' : 'var(--hub-bg-3e6359, #396476)',
                color: 'var(--hub-fg-ffffff, #FFFFFF)',
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: !medName.trim() || !medIntakeStatus ? 'not-allowed' : 'pointer',
              }}
            >
              📝 {tr('Ghi nhận vào Nhật ký Thuốc', 'Add to Medication Log')}
            </button>

            <div style={{ marginTop: '10px', fontSize: '0.82rem', color: 'var(--hub-fg-334155, #334155)' }}>
              {medLogs[0]
                ? evaluateMedicationSupportAction({
                    intakeStatus: medLogs[0].status,
                    possibleSideEffectNote: medLogs[0].note,
                  })[lang === 'vi' ? 'guidanceVi' : 'guidanceEn']
                : tr(
                    'Chưa ghi nhận trạng thái uống thuốc hôm nay (Vui lòng nhập tên thuốc và chọn trạng thái).',
                    'No dose status recorded today (enter the medication name and choose a status).',
                  )}
            </div>

            {medLogs.length > 0 && (
              <div style={{ marginTop: '10px', borderTop: '1px solid var(--hub-bd-e2e8f0, #E2E8F0)', paddingTop: '8px', fontSize: '0.81rem' }}>
                {medLogs.map((l) => (
                  <div key={l.id} style={{ marginBottom: '4px' }}>
                    • <strong>{l.name}</strong>: {l.status} ({l.time}) {l.note ? `— ${tr('Lưu ý hỏi bác sĩ:', 'To ask the doctor:')} ${l.note}` : ''}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bipolar Multi-Signal Monitoring (§3.5 & §4.4) */}
          <div style={{ padding: '20px', borderRadius: '18px', backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)', border: '1px solid var(--hub-bd-d8e3df, #DCE7EB)' }}>
            <h3 style={{ marginTop: 0, marginBottom: '6px', color: 'var(--hub-fg-1a272d, #1A272D)' }}>
              🌙 {tr('Theo dõi Đa Tín hiệu Lưỡng cực & Nhịp Sinh học', 'Early Signs: Mood & Daily Rhythm')}
            </h3>
            <p style={{ marginTop: 0, fontSize: '0.82rem', color: 'var(--hub-fg-4b5e67, #4B5E67)', marginBottom: '12px' }}>
              {lang === 'vi' ? (
                <>
                  Nguyên tắc theo dõi: <strong>Không bao giờ dùng một ngưỡng giờ ngủ đơn lẻ để kết luận hưng cảm</strong>. Hệ thống chỉ khuyến nghị liên hệ bác sĩ khi có nhiều dấu hiệu thay đổi cùng lúc.
                </>
              ) : (
                <>
                  How this works: <strong>sleep hours alone are never used to conclude a manic episode</strong>. The app only suggests contacting your doctor when several signs change at the same time.
                </>
              )}
            </p>

            {(
              [
                [tr('Giảm nhu cầu ngủ (Ngủ ít nhưng không thấy mệt — khác với mất ngủ)', 'Less need for sleep (sleeping little without feeling tired, which differs from insomnia)'), sigReducedSleepNeed, setSigReducedSleepNeed],
                [tr('Khí sắc hưng phấn bất thường hoặc dễ cáu gắt', 'Unusually elevated or irritable mood'), sigElevatedIrritable, setSigElevatedIrritable],
                [tr('Năng lượng hoặc hoạt động hướng mục tiêu tăng vọt', 'A sharp rise in energy or goal-directed activity'), sigIncreasedEnergy, setSigIncreasedEnergy],
                [tr('Nói nhiều bất thường hoặc suy nghĩ chạy dồn dập', 'Talking much more than usual, or racing thoughts'), sigRacingThoughts, setSigRacingThoughts],
                [tr('Tăng tính bốc đồng (mua sắm, quyết định vội vàng)', 'More impulsive than usual (spending, hasty decisions)'), sigImpulsivity, setSigImpulsivity],
                [tr('Lệch đáng kể khỏi nhịp sinh hoạt cá nhân thường ngày', 'A clear shift away from my usual daily routine'), sigRoutineDeviation, setSigRoutineDeviation],
              ] as const
            ).map(([label, checked, setter]) => (
              <label
                key={label}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.83rem', marginBottom: '8px', cursor: 'pointer' }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setter(e.target.checked)}
                />
                <span>{label}</span>
              </label>
            ))}

            <div
              style={{
                marginTop: '12px',
                padding: '12px 14px',
                borderRadius: '12px',
                backgroundColor: bipolarMultiSignalEval.promptHumanClinicalContactRecommended ? 'var(--hub-bg-fef2f2, #FEF2F2)' : 'var(--hub-bg-f0fdf4, #F0FDF4)',
                border: `1px solid ${bipolarMultiSignalEval.promptHumanClinicalContactRecommended ? 'var(--hub-bd-fca5a5, #FCA5A5)' : 'var(--hub-bd-bbf7d0, #BBF7D0)'}`,
                color: bipolarMultiSignalEval.promptHumanClinicalContactRecommended ? 'var(--hub-fg-991b1b, #991B1B)' : 'var(--hub-fg-166534, #166534)',
                fontSize: '0.84rem',
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: '4px' }}>
                {tr('Số tín hiệu ghi nhận:', 'Signs noted:')} {bipolarMultiSignalEval.activeSignalCount}/6 • {tr('Trạng thái đề xuất:', 'Suggested status:')} {bipolarMultiSignalEval.recommendedPathwayState}
              </div>
              <div>{lang === 'vi' ? bipolarMultiSignalEval.guidanceVi : bipolarMultiSignalEval.guidanceEn}</div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 4: FFT FAMILY SUPPORT & GRANULAR CAREGIVER CONSENT (§4.7)
         ===================================================================== */}
      {subTab === 'fft-caregiver' && (
        <div style={{ padding: '20px', borderRadius: '18px', backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)', border: '1px solid var(--hub-bd-d8e3df, #DCE7EB)' }}>
          <h3 style={{ marginTop: 0, marginBottom: '6px', color: 'var(--hub-fg-1a272d, #1A272D)' }}>
            🤝 {tr('Kiểm soát Quyền Riêng tư & Phân quyền Người thân Đồng hành', 'Privacy & Family Access')}
          </h3>
          <p style={{ marginTop: 0, fontSize: '0.84rem', color: 'var(--hub-fg-4b5e67, #4B5E67)', marginBottom: '14px' }}>
            {lang === 'vi' ? (
              <>
                Chỉ chính bạn (người bệnh) mới có quyền mời hoặc thu hồi quyền của người thân. <strong>Nhật ký riêng tư, nội dung phiên trị liệu và câu trả lời thang đo luôn bị khóa mặc định.</strong> Người thân không bao giờ được phép chỉnh sửa hồ sơ lâm sàng của bạn.
              </>
            ) : (
              <>
                Only you can invite a family member or withdraw their access. <strong>Your private journal, session content and self-check answers are locked by default.</strong> A family member can never edit your record.
              </>
            )}
          </p>

          <div style={{ marginBottom: '12px', maxWidth: '420px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '4px' }}>
              {tr('Tên / Mối quan hệ Người thân được mời:', 'Name / relationship of the person you invite:')}
            </label>
            <input
              type="text"
              value={caregiverName}
              onChange={(e) => setCaregiverName(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '9px', border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)', fontSize: '0.85rem' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px', marginBottom: '14px' }}>
            {(
              [
                [tr('Cho phép xem Kế hoạch Dấu hiệu Sớm (Early Warning Plan)', 'Allow viewing my Early Warning Plan'), cgAllowEarlyWarning, setCgAllowEarlyWarning, true],
                [tr('Cho phép cùng học 6 bài Giao tiếp Gia đình (FFT Modules)', 'Allow joining the 6 family communication lessons'), cgAllowFftModules, setCgAllowFftModules, true],
                [tr('Cho phép xem Tóm tắt Nhịp Sinh hoạt chung', 'Allow viewing my daily rhythm summary'), cgAllowRhythmSummary, setCgAllowRhythmSummary, false],
                [tr('🔒 Nhật ký Tâm sự Riêng tư (Mặc định KHÓA)', '🔒 Private journal (LOCKED by default)'), cgAllowPrivateJournals, setCgAllowPrivateJournals, false],
                [tr('🔒 Nội dung Chi tiết Phiên Trị liệu (Mặc định KHÓA)', '🔒 Session details (LOCKED by default)'), cgAllowSessionContent, setCgAllowSessionContent, false],
                [tr('🔒 Câu trả lời Chi tiết Thang đo (Mặc định KHÓA)', '🔒 Self-check answers (LOCKED by default)'), cgAllowAssessmentAnswers, setCgAllowAssessmentAnswers, false],
              ] as const
            ).map(([label, checked, setter]) => (
              <label
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--hub-bg-f8faf9, #F6F9FA)',
                  border: '1px solid var(--hub-bd-e2e8f0, #E2E8F0)',
                  fontSize: '0.83rem',
                  cursor: 'pointer',
                }}
              >
                <input
                  className="haven-switch"
                  role="switch"
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setter(e.target.checked)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                const res = createGranularCaregiverAccessGrant({
                  grantId: `grant-${Date.now()}`,
                  patientUserId: 'patient-self',
                  caregiverUserId: caregiverName || 'caregiver-01',
                  patientInvitedCaregiver: true,
                  explicitOverrides: {
                    viewEarlyWarningPlan: cgAllowEarlyWarning,
                    viewSharedFftEducation: cgAllowFftModules,
                    viewRhythmSummary: cgAllowRhythmSummary,
                    viewPrivateJournalEntries: cgAllowPrivateJournals,
                    viewTherapySessionContent: cgAllowSessionContent,
                    viewAssessmentAnswers: cgAllowAssessmentAnswers,
                  },
                });
                if (res.data) setActiveCaregiverGrant(res.data);
              }}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: 'var(--hub-bg-3e6359, #396476)',
                color: 'var(--hub-fg-ffffff, #FFFFFF)',
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              ✓ {tr('Cập nhật Phân quyền Chi tiết (AccessGrant)', 'Update access settings')}
            </button>
            {activeCaregiverGrant && !activeCaregiverGrant.revoked && (
              <button
                type="button"
                onClick={() =>
                  setActiveCaregiverGrant(revokeCaregiverAccessGrant(activeCaregiverGrant, 'patient-self'))
                }
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--hub-bd-dc2626, #DC2626)',
                  backgroundColor: 'var(--hub-bg-fef2f2, #FEF2F2)',
                  color: 'var(--hub-fg-991b1b, #991B1B)',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                🚫 {tr('Thu hồi Toàn bộ Quyền Truy cập Ngay lập tức (Revoke)', 'Withdraw all access now')}
              </button>
            )}
          </div>

          {activeCaregiverGrant && (
            <div
              style={{
                marginTop: '14px',
                padding: '12px 14px',
                borderRadius: '12px',
                backgroundColor: activeCaregiverGrant.revoked ? 'var(--hub-bg-fef2f2, #FEF2F2)' : 'var(--hub-bg-f0fdf4, #F0FDF4)',
                border: `1px solid ${activeCaregiverGrant.revoked ? 'var(--hub-bd-fca5a5, #FCA5A5)' : 'var(--hub-bd-bbf7d0, #BBF7D0)'}`,
                fontSize: '0.83rem',
              }}
            >
              <strong>
                {tr('Trạng thái AccessGrant', 'Access status')} ({activeCaregiverGrant.caregiverUserId}):{' '}
                {activeCaregiverGrant.revoked
                  ? tr('ĐÃ THU HỒI TOÀN BỘ QUYỀN (REVOKED)', 'ALL ACCESS WITHDRAWN')
                  : tr('ĐANG HIỆU LỰC THEO PHÂN QUYỀN', 'ACTIVE WITH THE SETTINGS ABOVE')}
              </strong>
              <div style={{ marginTop: '4px', color: 'var(--hub-fg-334155, #334155)' }}>
                • {tr('Quyền chỉnh sửa hồ sơ bệnh nhân:', 'Editing your record:')}{' '}
                <strong>{tr('Bị khóa vĩnh viễn (false)', 'Permanently locked')}</strong> • {tr('Nhật ký riêng tư:', 'Private journal:')}{' '}
                <strong>
                  {activeCaregiverGrant.permissions.viewPrivateJournalEntries ? tr('Cho phép', 'Allowed') : tr('Đang ẩn', 'Hidden')}
                </strong>{' '}
                • {tr('Nhật ký Audit:', 'Change history:')}{' '}
                {activeCaregiverGrant.auditTrail.map((a) => `${a.action} (${a.timestamp.slice(0, 19)})`).join(' → ')}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 5: WHO-5 WELL-BEING (§6.2) & REPORT PREVIEW/REDACTION (§10.3)
         ===================================================================== */}
      {subTab === 'who5-and-redaction' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '16px' }}>
          {/* WHO-5 Well-Being Index (§6.2) */}
          <div style={{ padding: '20px', borderRadius: '18px', backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)', border: '1px solid var(--hub-bd-d8e3df, #DCE7EB)' }}>
            <h3 style={{ marginTop: 0, marginBottom: '6px', color: 'var(--hub-fg-1a272d, #1A272D)' }}>
              {tr('☀️ Chỉ số An vui Tinh thần WHO-5', '☀️ WHO-5 Well-Being Index')}
            </h3>
            <p style={{ marginTop: 0, fontSize: '0.82rem', color: 'var(--hub-fg-4b5e67, #4B5E67)', marginBottom: '12px' }}>
              {tr('Khoảng hồi tưởng:', 'Recall period:')}{' '}<strong>{tr('Trong 2 tuần qua', 'Over the past 2 weeks')}</strong>{' '}{tr('(0 = Không lúc nào → 5 = Toàn bộ thời gian). Đây là thang theo dõi cảm nhận an vui chủ quan, không phải công cụ chẩn đoán.', '(0 = At no time → 5 = All of the time). This scale tracks how you feel about your own well-being; it is not a diagnostic tool.')}
            </p>

            {[
              tr('1. Tôi cảm thấy vui vẻ và có tinh thần tốt', '1. I have felt cheerful and in good spirits'),
              tr('2. Tôi cảm thấy bình tĩnh và thư thái', '2. I have felt calm and relaxed'),
              tr('3. Tôi cảm thấy năng động và có sinh lực', '3. I have felt active and vigorous'),
              tr('4. Khi thức dậy tôi cảm thấy khỏe khoắn và được nghỉ ngơi', '4. I woke up feeling fresh and rested'),
              tr('5. Cuộc sống hằng ngày của tôi có những điều làm tôi quan tâm', '5. My daily life has been filled with things that interest me'),
            ].map((qText, idx) => (
              <div key={qText} style={{ marginBottom: '10px' }}>
                <div style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--hub-fg-1e293b, #1E293B)', marginBottom: '4px' }}>
                  {qText}: <strong>{who5Items[idx] === null ? tr('Chưa chọn', 'Not chosen') : `${who5Items[idx]}/5`}</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5}
                  value={who5Items[idx] ?? 0}
                  onChange={(e) => {
                    const next = [...who5Items] as [number | null, number | null, number | null, number | null, number | null];
                    next[idx] = Number(e.target.value);
                    setWho5Items(next);
                  }}
                  style={{ width: '100%' }}
                />
              </div>
            ))}

            {who5Result ? (
              <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'var(--hub-bg-f0fdf4, #F0FDF4)', border: '1px solid var(--hub-bd-bbf7d0, #BBF7D0)', fontSize: '0.84rem', color: 'var(--hub-fg-166534, #166534)' }}>
                <strong>{lang === 'vi' ? who5Result.labelVi : who5Result.labelEn}</strong>{' '}{tr('(Điểm thô:', '(Raw score:')}{' '}{who5Result.rawScore}/25)
                <div style={{ marginTop: '4px', fontSize: '0.8rem' }}>{lang === 'vi' ? who5Result.interpretationVi : who5Result.interpretationEn}</div>
              </div>
            ) : (
              <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'var(--hub-bg-f8fafc, #F8FAFC)', border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)', fontSize: '0.83rem', color: 'var(--hub-fg-475569, #475569)' }}>
                {tr('Chưa có kết quả WHO-5 (Hãy trả lời đủ 5 câu hỏi ở trên nếu bạn muốn tự kiểm tra mức độ an vui).', 'No WHO-5 result yet (answer all 5 questions above if you want to check your well-being).')}
              </div>
            )}
          </div>

          {/* User-Controlled Report Preview & Redaction (§10.3) */}
          <div style={{ padding: '20px', borderRadius: '18px', backgroundColor: 'var(--hub-bg-ffffff, #FFFFFF)', border: '1px solid var(--hub-bd-d8e3df, #DCE7EB)' }}>
            <h3 style={{ marginTop: 0, marginBottom: '6px', color: 'var(--hub-fg-1a272d, #1A272D)' }}>
              {tr('📋 Xem trước & Ẩn Thông tin Nhạy cảm Trước Khi Chia sẻ Báo cáo', '📋 Preview & Hide Sensitive Information Before Sharing the Report')}
            </h3>
            <p style={{ marginTop: 0, fontSize: '0.82rem', color: 'var(--hub-fg-4b5e67, #4B5E67)', marginBottom: '12px' }}>
              {tr('Bạn kiểm soát 100% nội dung xuất ra cho bác sĩ. Báo cáo gắn nhãn rõ nguồn dữ liệu (', 'You control 100% of what is exported for your doctor. The report clearly labels where data came from (')}<code>{tr('Tự báo cáo', 'Self-reported')}</code> vs <code>{tr('Chuyên gia nhập', 'Entered by clinician')}</code>{tr('), phiên bản thang đo và không chứa chẩn đoán tự động.', '), the scale version, and contains no automatic diagnosis.')}
            </p>

            {(
              [
                [tr('Ẩn toàn bộ nội dung Nhật ký Tâm sự Riêng tư (Redact Private Journals)', 'Hide all Private Journal content'), redactJournals, setRedactJournals],
                [tr('Ẩn bản ghi chi tiết Phiên Thực hành (Redact Session Transcripts)', 'Hide detailed Practice Session records'), redactSessions, setRedactSessions],
                [tr('Chỉ hiện Tổng điểm Thang đo, ẩn từng câu trả lời lẻ (Redact Raw Items)', 'Show total scale scores only, hide individual answers'), redactRawItems, setRedactRawItems],
                [tr('Ẩn ghi chú thuốc cá nhân (Redact Medication Notes)', 'Hide personal medication notes'), redactMedNotes, setRedactMedNotes],
              ] as const
            ).map(([label, checked, setter]) => (
              <label key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.83rem', marginBottom: '8px', cursor: 'pointer' }}>
                <input
                  className="haven-switch"
                  role="switch"
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setter(e.target.checked)}
                />
                <span>{label}</span>
              </label>
            ))}

            {reportPreview.data && (
              <div
                style={{
                  marginTop: '12px',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--hub-bg-f8faf9, #F6F9FA)',
                  border: '1px solid var(--hub-bd-cbd5e1, #CBD5E1)',
                  fontSize: '0.81rem',
                  lineHeight: 1.5,
                  color: 'var(--hub-fg-1e293b, #1E293B)',
                }}
              >
                <div style={{ fontWeight: 800, color: 'var(--hub-fg-3e6359, #396476)', marginBottom: '6px' }}>
                  {tr('🔍 BẢN XEM TRƯỚC BÁO CÁO ĐÃ KIỂM DUYỆT (PREVIEW):', '🔍 REDACTED REPORT PREVIEW:')}
                </div>
                <div>• {reportTag(reportPreview.data.selfReportedMoodSummary)}</div>
                <div>• {reportTag(reportPreview.data.clinicianEnteredNotesSummary)}</div>
                <div>{tr('• Nhật ký:', '• Journal:')}{' '}{reportTag(reportPreview.data.privateJournalsDisplayed.join('; '))}</div>
                <div style={{ marginTop: '6px' }}>
                  <strong>{tr('Thang đo & Giới hạn Diễn giải:', 'Scales & Interpretation Limits:')}</strong>
                  {reportPreview.data.assessmentsDisplayed.map((a) => (
                    <div key={a.instrumentCode} style={{ marginTop: '3px' }}>
                      - <strong>{a.instrumentCode} (v{a.version})</strong>: {a.totalScore}{' '}{tr('điểm [', 'points [')}{a.provenance}] — <em>{lang === 'vi' ? a.limitationVi : a.limitationEn}</em>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: '6px', fontSize: '0.77rem', color: 'var(--hub-fg-64748b, #64748B)' }}>
                  {lang === 'vi' ? reportPreview.data.disclaimerVi : reportPreview.data.disclaimerEn}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Patient-Friendly Clinical Transparency Footnote */}
      <div style={{ marginTop: '16px', padding: '12px 16px', borderRadius: '12px', backgroundColor: 'var(--hub-bg-f8faf9, #F6F9FA)', border: '1px solid var(--hub-bd-e2e8f0, #E2E8F0)', fontSize: '0.78rem', color: 'var(--hub-fg-475569, #475569)' }}>
        {lang === 'vi' ? (
          <>
            <strong>Lưu ý Minh bạch:</strong> Các bài tự kiểm tra sức khỏe tâm trí chỉ mang tính tham khảo cá nhân, không thay thế đánh giá hay chẩn đoán của bác sĩ. Nội dung các bài tập đang ở bản nháp, chưa hoàn tất duyệt bởi chuyên gia lâm sàng.
          </>
        ) : (
          <>
            <strong>Transparency note:</strong> The self-checks are for personal reference only and do not replace a doctor&apos;s assessment or diagnosis. The exercise content is still a draft and has not completed review by clinical experts.
          </>
        )}
      </div>
    </div>
  );
}
