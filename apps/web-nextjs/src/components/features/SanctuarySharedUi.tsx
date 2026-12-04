'use client';

import {
  CLINICAL_CONDITION_BADGES,
  type ClinicalConditionCode,
  type Language,
  type SessionOutcome,
} from '../../clinical/index.ts';

/**
 * Calming Pastel Vector Illustrations (Inspired by irolinski/Well_CBT & KazKozDev/cbt-assistant)
 */
export function SanctuaryHeroBanner(props: {
  scene: 'sunrise-hills' | 'calm-waves' | 'moon-stars' | 'botanical-garden' | 'care-notebook';
  title: string;
  subtitle: string;
  isDark: boolean;
}) {
  const bgGradient = props.isDark
    ? 'linear-gradient(135deg, #231D19 0%, #1B1613 100%)'
    : props.scene === 'sunrise-hills'
      ? 'linear-gradient(135deg, #F4EFFA 0%, #E4EFF2 55%, #FDF6EC 100%)'
      : props.scene === 'calm-waves'
        ? 'linear-gradient(135deg, #EBF3F5 0%, #F2EFF9 60%, #FAF8F5 100%)'
        : props.scene === 'moon-stars'
          ? 'linear-gradient(135deg, #EFEBF7 0%, #F9F3E8 100%)'
          : props.scene === 'botanical-garden'
            ? 'linear-gradient(135deg, #E4EFF2 0%, #F6F3EB 100%)'
            : 'linear-gradient(135deg, #F3F0F8 0%, #EEF5F0 100%)';

  return (
    <div
      className="no-print"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        padding: '14px 22px',
        borderRadius: '18px',
        background: bgGradient,
        border: props.isDark ? '1px solid #526A74' : '1px solid #E5E2D9',
        marginBottom: '14px',
        flexWrap: 'wrap',
      }}
    >
      <div style={{ flex: '1 1 320px' }}>
        <h2 style={{ margin: '0 0 4px 0', fontSize: '1.22rem', color: props.isDark ? '#EEF4F5' : '#2F2F2B' }}>
          {props.title}
        </h2>
        <p style={{ margin: 0, fontSize: '0.92rem', color: props.isDark ? '#C5D5D9' : '#5E5E56', lineHeight: 1.5 }}>
          {props.subtitle}
        </p>
      </div>

      {/* Gentle Vector Artwork */}
      <div style={{ flexShrink: 0 }}>
        {props.scene === 'sunrise-hills' && (
          <svg width="132" height="68" viewBox="0 0 160 84" fill="none" aria-hidden="true">
            <rect width="160" height="84" rx="16" fill={props.isDark ? '#293D46' : '#FFFFFF'} fillOpacity="0.6" />
            <circle cx="118" cy="28" r="16" fill="#F6D59E" />
            <circle cx="118" cy="28" r="22" fill="#F6D59E" fillOpacity="0.3" />
            <path d="M0 64 Q40 38 85 58 T160 52 L160 84 L0 84 Z" fill="#C5BEDC" fillOpacity="0.7" />
            <path d="M0 72 Q55 50 110 66 T160 62 L160 84 L0 84 Z" fill="#9BC4AE" fillOpacity="0.85" />
            <path d="M32 24 Q36 20 40 24 Q44 20 48 24" stroke="#797298" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <path d="M52 18 Q55 15 58 18 Q61 15 64 18" stroke="#797298" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          </svg>
        )}
        {props.scene === 'calm-waves' && (
          <svg width="132" height="68" viewBox="0 0 160 84" fill="none" aria-hidden="true">
            <rect width="160" height="84" rx="16" fill={props.isDark ? '#293D46' : '#FFFFFF'} fillOpacity="0.6" />
            <circle cx="44" cy="26" r="12" fill="#E2DCF2" />
            <path d="M75 26 C75 20 83 18 88 22 C92 16 104 17 106 24 C112 24 114 31 108 33 L76 33 C71 32 71 27 75 26 Z" fill="#FFFFFF" fillOpacity="0.9" />
            <path d="M0 54 Q28 44 56 54 T112 54 T160 54 L160 84 L0 84 Z" fill="#B5D3D8" fillOpacity="0.65" />
            <path d="M0 66 Q32 57 64 66 T128 66 T160 66 L160 84 L0 84 Z" fill="#8FB9AA" fillOpacity="0.8" />
          </svg>
        )}
        {props.scene === 'moon-stars' && (
          <svg width="132" height="68" viewBox="0 0 160 84" fill="none" aria-hidden="true">
            <rect width="160" height="84" rx="16" fill={props.isDark ? '#293D46' : '#FFFFFF'} fillOpacity="0.6" />
            <path d="M88 18 A16 16 0 1 0 106 42 A13 13 0 1 1 88 18 Z" fill="#EAB308" fillOpacity="0.8" />
            <circle cx="42" cy="24" r="2" fill="#797298" />
            <circle cx="64" cy="16" r="1.5" fill="#797298" />
            <circle cx="128" cy="22" r="2" fill="#6AA882" />
            <path d="M0 65 Q48 48 96 63 T160 58 L160 84 L0 84 Z" fill="#B8B0D0" fillOpacity="0.6" />
          </svg>
        )}
        {props.scene === 'botanical-garden' && (
          <svg width="132" height="68" viewBox="0 0 160 84" fill="none" aria-hidden="true">
            <rect width="160" height="84" rx="16" fill={props.isDark ? '#293D46' : '#FFFFFF'} fillOpacity="0.6" />
            <circle cx="80" cy="44" r="28" fill="#D5E8DC" fillOpacity="0.7" />
            <path d="M80 68 L80 28" stroke="#528767" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M80 52 C66 48 64 36 78 38" fill="#6AA882" />
            <path d="M80 44 C94 40 96 28 82 30" fill="#797298" fillOpacity="0.85" />
            <circle cx="80" cy="24" r="4" fill="#F2C078" />
          </svg>
        )}
        {props.scene === 'care-notebook' && (
          <svg width="132" height="68" viewBox="0 0 160 84" fill="none" aria-hidden="true">
            <rect width="160" height="84" rx="16" fill={props.isDark ? '#293D46' : '#FFFFFF'} fillOpacity="0.6" />
            <rect x="52" y="14" width="56" height="56" rx="10" fill="#FFFFFF" stroke="#797298" strokeWidth="2" />
            <line x1="64" y1="28" x2="96" y2="28" stroke="#B8B0D0" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="64" y1="38" x2="90" y2="38" stroke="#B8B0D0" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="80" cy="53" r="7" fill="#9BC4AE" />
            <path d="M77 53 L79.5 55.5 L84 50.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
      </div>
    </div>
  );
}

/**
 * Renders an outcome status pill badge for completed CBT/DBT exercises.
 */
export function renderClinicalBadge(outcome: SessionOutcome, lang: Language) {
  const isPositive = outcome === 'completed' || outcome === 'accurate-thought-exit' || outcome === 'justified-exit';
  const viText =
    outcome === 'accurate-thought-exit'
      ? '✓ Ghi nhận sự thật khách quan'
      : outcome === 'justified-exit'
        ? '✓ Ưu tiên an toàn & nghỉ ngơi'
        : outcome === 'stopped-early'
          ? '⏳ Cần chia nhỏ hành động hơn'
          : outcome === 'safety-stop'
            ? '🛡️ Ưu tiên an toàn'
            : '✓ Đã hoàn thành phân tích';
  const enText =
    outcome === 'accurate-thought-exit'
      ? '✓ Objective Reality Confirmed'
      : outcome === 'justified-exit'
        ? '✓ Safety & Rest Prioritized'
        : outcome === 'stopped-early'
          ? '⏳ Step Shrinking Recommended'
          : outcome === 'safety-stop'
            ? '🛡️ Safety Shield Active'
            : '✓ Complete';
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: '8px',
        fontSize: '0.8rem',
        fontWeight: 600,
        backgroundColor: isPositive ? 'rgba(106, 168, 130, 0.2)' : 'rgba(217, 119, 6, 0.2)',
        color: isPositive ? '#15803d' : '#b45309',
      }}
    >
      {lang === 'vi' ? viText : enText}
    </span>
  );
}

/**
 * Displays compact non-diagnostic condition suitability tags (`RLLA`, `TC`, `RLLC`).
 */
export function ConditionSuitabilityBadges(props: {
  codes: readonly ClinicalConditionCode[];
  lang: Language;
}) {
  return (
    <span style={{ display: 'inline-flex', gap: '4px', flexWrap: 'wrap', alignItems: 'center' }}>
      {props.codes.map((code) => {
        const spec = CLINICAL_CONDITION_BADGES[code];
        return (
          <span
            key={code}
            title={props.lang === 'vi' ? spec.fullLabelVi : spec.fullLabelEn}
            style={{
              display: 'inline-block',
              padding: '2px 7px',
              borderRadius: '6px',
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.02em',
              backgroundColor: spec.bgHex,
              color: spec.textHex,
              border: `1px solid ${spec.borderHex}`,
              lineHeight: 1.35,
            }}
          >
            {spec.shortLabelVi}
          </span>
        );
      })}
    </span>
  );
}
