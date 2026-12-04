'use client';

import {
  BREATHING_PATTERNS,
  DBT_STOP_STEPS,
  type BreathingPatternId,
  type Language,
} from '../../clinical/index.ts';

export interface DbtSosPortalDrawerProps {
  lang: Language;
  breathingPattern: BreathingPatternId;
  onSelectBreathingPattern: (pattern: BreathingPatternId) => void;
  ambientAudioOn: boolean;
  onToggleAmbientAudio: () => void;
  breathingFrame: {
    phase: 'inhale' | 'hold' | 'exhale';
    phaseRemainingSeconds: number;
    circleScale: number;
    instructionVi: string;
    instructionEn: string;
  };
  medHeartCondition: boolean;
  onChangeMedHeartCondition: (checked: boolean) => void;
  medBetaBlockers: boolean;
  onChangeMedBetaBlockers: (checked: boolean) => void;
  medSlowHr: boolean;
  onChangeMedSlowHr: (checked: boolean) => void;
  medColdAllergy: boolean;
  onChangeMedColdAllergy: (checked: boolean) => void;
  medEatingDisorder: boolean;
  onChangeMedEatingDisorder: (checked: boolean) => void;
  medUnsure: boolean;
  onChangeMedUnsure: (checked: boolean) => void;
  tippColdWaterDecision: {
    coldWaterAllowed: boolean;
    guidanceVi: string;
    guidanceEn: string;
  };
  isDark?: boolean;
}

const SOS_PALETTE = {
  light: {
    panel: '#F4F7F2', panelBorder: '#B9CDBF', text: '#22332B', heading: '#2F5D50', muted: '#4B5B53',
    card: '#FFFFFF', cardBorder: '#DCE6DE',
    helpBg: '#FBEFEA', helpBorder: '#E3B8A8', helpText: '#7A2E1D', call: '#B4533C',
    chip: '#E8EFE9', chipBorder: '#B9CDBF', chipOn: '#2F5D50',
    ring: '#6FA08C', inhale: '#2B7A9B', hold: '#2F7D6D', exhale: '#A8691A',
    okBg: '#E3F1E7', okText: '#1E4631',
  },
  dark: {
    panel: '#1C1917', panelBorder: '#4A4038', text: '#F3EBDD', heading: '#A9D3C1', muted: '#C9BEAE',
    card: '#26211D', cardBorder: '#3A322C',
    helpBg: '#33211B', helpBorder: '#7A4A3B', helpText: '#F3CFC2', call: '#A34A34',
    chip: '#332C26', chipBorder: '#4A4038', chipOn: '#3E7565',
    ring: '#7FB7A0', inhale: '#8CC7DE', hold: '#8FD1C0', exhale: '#E3B36B',
    okBg: '#1E2F27', okText: '#BFE5D2',
  },
} as const;

/**
 * 1-Tap DBT SOS Portal Drawer with emergency `tel:` hotlines, paced breathing,
 * medical exclusion screening for cold water TIPP, and 5-4-3-2-1 grounding / DBT STOP.
 */
export function DbtSosPortalDrawer({
  lang,
  breathingPattern,
  onSelectBreathingPattern,
  ambientAudioOn,
  onToggleAmbientAudio,
  breathingFrame,
  medHeartCondition,
  onChangeMedHeartCondition,
  medBetaBlockers,
  onChangeMedBetaBlockers,
  medSlowHr,
  onChangeMedSlowHr,
  medColdAllergy,
  onChangeMedColdAllergy,
  medEatingDisorder,
  onChangeMedEatingDisorder,
  medUnsure,
  onChangeMedUnsure,
  tippColdWaterDecision,
  isDark = false,
}: DbtSosPortalDrawerProps) {
  const c = isDark ? SOS_PALETTE.dark : SOS_PALETTE.light;
  const phaseColor =
    breathingFrame.phase === 'inhale' ? c.inhale : breathingFrame.phase === 'hold' ? c.hold : c.exhale;
  const chipStyle = (on: boolean) => ({
    padding: '8px 12px',
    cursor: 'pointer',
    borderRadius: '8px',
    border: `1px solid ${on ? c.chipOn : c.chipBorder}`,
    backgroundColor: on ? c.chipOn : c.chip,
    color: on ? '#FFFFFF' : c.text,
  });
  return (
    <section
      aria-label="DBT SOS Portal"
      className="v2-sos-portal"
      style={{
        width: 'min(1200px, calc(100% - 24px))',
        maxWidth: '100%',
        margin: '16px auto',
        padding: 'clamp(14px, 3vw, 24px)',
        borderRadius: '16px',
        backgroundColor: c.panel,
        color: c.text,
        border: `1px solid ${c.panelBorder}`,
        boxSizing: 'border-box',
        minWidth: 0,
        overflowWrap: 'anywhere',
      }}
    >
      <h2
        style={{
          marginTop: 0,
          color: c.heading,
          overflowWrap: 'anywhere',
          wordBreak: 'break-word',
          lineHeight: 1.35,
        }}
      >
        {lang === 'vi'
          ? 'Hỗ trợ ngay: gọi người giúp, hoặc làm dịu trong vài phút'
          : 'Get help now: call someone, or calm down in a few minutes'}
      </h2>

      {/* Always-visible Emergency Hotlines inside 1-Tap SOS Drawer */}
      <div
        role="region"
        aria-label={lang === 'vi' ? 'Đường dây nóng hỗ trợ khẩn cấp' : 'Emergency Crisis Hotlines'}
        style={{
          padding: 'clamp(12px, 3vw, 16px)',
          marginBottom: '16px',
          borderRadius: '12px',
          backgroundColor: c.helpBg,
          border: `1px solid ${c.helpBorder}`,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          minWidth: 0,
          maxWidth: '100%',
        }}
      >
        <div
          style={{
            fontSize: '0.92rem',
            fontWeight: 700,
            color: c.helpText,
            overflowWrap: 'anywhere',
            wordBreak: 'break-word',
            lineHeight: 1.45,
          }}
        >
          {lang === 'vi'
            ? '📞 Cần hỗ trợ y tế hoặc tâm lý khẩn cấp ngay lập tức? Ứng dụng không có nhân sự trực cấp cứu 24/7 — hãy gọi ngay:'
            : '📞 Need urgent human crisis help now? This app is not monitored 24/7 — call immediately:'}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', minWidth: 0, maxWidth: '100%' }}>
          {(lang === 'vi'
            ? [
                { href: 'tel:115', label: '🚑 Cấp cứu Y tế: 115' },
                { href: 'tel:19001267', label: '🏥 Sức khỏe Tâm thần (Bạch Mai): 1900 1267' },
                { href: 'tel:02839234675', label: '🏥 BV Tâm thần TP.HCM: 028 3923 4675' },
                { href: 'tel:111', label: '🛡️ Bảo vệ & Khẩn cấp: 111' },
              ]
            : [
                { href: 'tel:988', label: '📞 Suicide & Crisis Lifeline: 988' },
                { href: 'tel:112', label: '🚑 Emergency Medical: 112 / 911' },
              ]
          ).map((hotline) => (
            <a
              key={hotline.href}
              href={hotline.href}
              className="v2-sos-hotline-link"
              style={{
                minHeight: '48px',
                padding: '10px 14px',
                borderRadius: '10px',
                backgroundColor: c.call,
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.88rem',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                maxWidth: '100%',
                boxSizing: 'border-box',
                whiteSpace: 'normal',
                overflowWrap: 'anywhere',
                wordBreak: 'break-word',
                lineHeight: 1.35,
              }}
            >
              {hotline.label}
            </a>
          ))}
        </div>
      </div>

      {/* Paced Breathing Visual Circle & Offline Web Audio API Tone Generator */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
          gap: '20px',
          minWidth: 0,
          maxWidth: '100%',
        }}
      >
        <div
          style={{
            padding: '16px',
            backgroundColor: c.card,
            border: `1px solid ${c.cardBorder}`,
            borderRadius: '12px',
            minWidth: 0,
            maxWidth: '100%',
            overflow: 'hidden',
          }}
        >
          <h3>
            {lang === 'vi'
              ? '1. Thở chậm theo nhịp'
              : '1. Paced Breathing (4-6 & 4-7-8) with Ambient Frequency Audio'}
          </h3>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => onSelectBreathingPattern('4-6')}
              aria-pressed={breathingPattern === '4-6'}
              style={chipStyle(breathingPattern === '4-6')}
            >
              {lang === 'vi' ? BREATHING_PATTERNS['4-6'].nameVi : BREATHING_PATTERNS['4-6'].nameEn}
            </button>
            <button
              type="button"
              onClick={() => onSelectBreathingPattern('4-7-8')}
              aria-pressed={breathingPattern === '4-7-8'}
              style={chipStyle(breathingPattern === '4-7-8')}
            >
              {lang === 'vi' ? BREATHING_PATTERNS['4-7-8'].nameVi : BREATHING_PATTERNS['4-7-8'].nameEn}
            </button>
            <button
              type="button"
              onClick={onToggleAmbientAudio}
              aria-pressed={ambientAudioOn}
              style={chipStyle(ambientAudioOn)}
            >
              {ambientAudioOn
                ? (lang === 'vi' ? 'Tắt Âm Thanh Thư Giãn' : 'Turn Off Ambient Tone')
                : (lang === 'vi' ? 'Bật âm thanh thư giãn' : 'Turn On Ambient Tone (174Hz / 220Hz)')}
            </button>
          </div>
          <div
            style={{
              textAlign: 'center',
              padding: '12px',
              border: `2px solid ${c.ring}`,
              borderRadius: '50%',
              width: '150px',
              height: '150px',
              boxSizing: 'border-box',
              // Room for the circle at its largest (1.3x) so it never covers the text around it.
              margin: '36px auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '2px',
              transform: `scale(${1 + (breathingFrame.circleScale - 1) * 0.5})`,
              transition: 'transform 0.5s ease',
              backgroundColor: `${phaseColor}22`,
            }}
          >
            {/* Vivid Nose (Inhale) & Mouth (Exhale) SVG Illustration */}
            {breathingFrame.phase === 'inhale' ? (
              <div style={{ marginBottom: '4px' }} aria-label="Minh họa hít vào bằng mũi">
                <svg width="48" height="40" viewBox="0 0 64 54" fill="none">
                  <path
                    d="M32 6 C32 6 24 24 22 30 C20 35 24 38 28 38 C30 38 32 36 32 36 C32 36 34 38 36 38 C40 38 44 35 42 30 C40 24 32 6 32 6 Z"
                    stroke={phaseColor}
                    strokeWidth="2.5"
                    fill="none"
                  />
                  <path d="M18 50 L26 40 M26 40 L21 41 M26 40 L25 45" stroke={phaseColor} strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M46 50 L38 40 M38 40 L39 45 M38 40 L43 41" stroke={phaseColor} strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </div>
            ) : breathingFrame.phase === 'hold' ? (
              <div style={{ marginBottom: '4px' }} aria-label="Minh họa giữ hơi nhẹ nhàng">
                <div style={{ fontSize: '1.6rem', lineHeight: 1 }}>🫁</div>
              </div>
            ) : (
              <div style={{ marginBottom: '4px' }} aria-label="Minh họa thở ra chậm bằng miệng">
                <svg width="50" height="40" viewBox="0 0 68 54" fill="none">
                  <path
                    d="M14 26 Q24 18 32 22 Q40 18 50 26 Q40 35 32 33 Q24 35 14 26 Z"
                    stroke={phaseColor}
                    strokeWidth="2.5"
                    fill="none"
                  />
                  <ellipse cx="32" cy="26" rx="6" ry="3.2" fill={phaseColor} />
                  <path d="M32 36 L32 50 M32 50 L28 45 M32 50 L36 45" stroke={phaseColor} strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M22 37 Q18 44 14 48" stroke={phaseColor} strokeWidth="1.8" strokeLinecap="round" strokeDasharray="3 2" />
                  <path d="M42 37 Q46 44 50 48" stroke={phaseColor} strokeWidth="1.8" strokeLinecap="round" strokeDasharray="3 2" />
                </svg>
              </div>
            )}
            <strong style={{ fontSize: '0.82rem', color: phaseColor }}>
              {breathingFrame.phase === 'inhale'
                ? (lang === 'vi' ? 'HÍT VÀO (MŨI)' : 'INHALE (NOSE)')
                : breathingFrame.phase === 'hold'
                  ? (lang === 'vi' ? 'GIỮ HƠI' : 'HOLD')
                  : (lang === 'vi' ? 'THỞ RA (MIỆNG)' : 'EXHALE (MOUTH)')}
            </strong>
            <span style={{ fontWeight: 700 }}>{breathingFrame.phaseRemainingSeconds}s</span>
          </div>
          <p style={{ textAlign: 'center' }}>
            {lang === 'vi' ? breathingFrame.instructionVi : breathingFrame.instructionEn}
          </p>
        </div>

        {/* DBT TIPP Cold Water Mandatory Medical Exclusion Screen */}
        <div
          style={{
            padding: '16px',
            backgroundColor: c.card,
            border: `1px solid ${c.cardBorder}`,
            borderRadius: '12px',
            minWidth: 0,
            maxWidth: '100%',
            overflowWrap: 'anywhere',
          }}
        >
          <h3>
            {lang === 'vi'
              ? '2. Làm dịu bằng nước mát: kiểm tra an toàn trước'
              : '2. DBT TIPP — Medical Exclusion Screen Before Cold Water'}
          </h3>
          <p style={{ fontSize: '0.85rem', color: c.muted }}>
            {lang === 'vi'
              ? 'Nếu bạn tích chọn bất kỳ mục nào dưới đây, hệ thống sẽ tự động khóa phương pháp nước lạnh để bảo vệ tim mạch và chuyển sang thở chậm:'
              : 'Checking any item below blocks Cold Water and redirects automatically to Paced Breathing:'}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.9rem' }}>
            <label>
              <input
                type="checkbox"
                checked={medHeartCondition}
                onChange={(e) => onChangeMedHeartCondition((e.target as HTMLInputElement).checked)}
              />{' '}
              {lang === 'vi' ? 'Bệnh lý tim mạch hoặc huyết áp' : 'Heart condition or cardiovascular disorder'}
            </label>
            <label>
              <input
                type="checkbox"
                checked={medBetaBlockers}
                onChange={(e) => onChangeMedBetaBlockers((e.target as HTMLInputElement).checked)}
              />{' '}
              {lang === 'vi' ? 'Đang sử dụng thuốc chẹn beta' : 'Currently taking beta-blockers'}
            </label>
            <label>
              <input
                type="checkbox"
                checked={medSlowHr}
                onChange={(e) => onChangeMedSlowHr((e.target as HTMLInputElement).checked)}
              />{' '}
              {lang === 'vi' ? 'Nhịp tim chậm hoặc có máy tạo nhịp' : 'Slow heart rate or pacemaker'}
            </label>
            <label>
              <input
                type="checkbox"
                checked={medColdAllergy}
                onChange={(e) => onChangeMedColdAllergy((e.target as HTMLInputElement).checked)}
              />{' '}
              {lang === 'vi' ? 'Dị ứng nhiệt độ lạnh hoặc hội chứng Raynaud' : 'Cold allergy or Raynaud syndrome'}
            </label>
            <label>
              <input
                type="checkbox"
                checked={medEatingDisorder}
                onChange={(e) => onChangeMedEatingDisorder((e.target as HTMLInputElement).checked)}
              />{' '}
              {lang === 'vi' ? 'Tiền sử rối loạn ăn uống' : 'History of eating disorders'}
            </label>
            <label>
              <input
                type="checkbox"
                checked={medUnsure}
                onChange={(e) => onChangeMedUnsure((e.target as HTMLInputElement).checked)}
              />{' '}
              {lang === 'vi' ? 'Chưa chắc chắn hoặc đang trong thai kỳ' : 'Unsure or pregnancy precautions'}
            </label>
          </div>
          <div
            style={{
              marginTop: '12px',
              padding: '10px',
              borderRadius: '6px',
              backgroundColor: tippColdWaterDecision.coldWaterAllowed ? c.okBg : c.helpBg,
              color: tippColdWaterDecision.coldWaterAllowed ? c.okText : c.helpText,
            }}
          >
            <strong>
              {tippColdWaterDecision.coldWaterAllowed
                ? (lang === 'vi'
                  ? 'Bạn có thể dùng nước mát: áp khăn mát lên mặt khoảng 25 giây'
                  : 'Cleared for 25s cool water application (Mammalian dive reflex)')
                : (lang === 'vi'
                  ? 'Không dùng nước lạnh. Hãy thở chậm ở bước 1.'
                  : 'Cold water locked -> Redirected to safe 4-6 Paced Breathing')}
            </strong>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem' }}>
              {lang === 'vi'
                ? tippColdWaterDecision.guidanceVi
                : tippColdWaterDecision.guidanceEn}
            </p>
          </div>
        </div>

        {/* 5-4-3-2-1 Grounding & DBT STOP */}
        <div
          style={{
            padding: '16px',
            backgroundColor: c.card,
            border: `1px solid ${c.cardBorder}`,
            borderRadius: '12px',
            minWidth: 0,
            maxWidth: '100%',
            overflowWrap: 'anywhere',
          }}
        >
          <h3>
            {lang === 'vi'
              ? '3. Trở về hiện tại 5-4-3-2-1 & Dừng lại'
              : '3. 5-4-3-2-1 Sensory Grounding & DBT STOP Skill'}
          </h3>
          <ul style={{ fontSize: '0.88rem', paddingLeft: '18px' }}>
            <li><strong>5</strong> {lang === 'vi' ? 'vật mắt bạn đang nhìn thấy trong phòng' : 'things you can see in the room'}</li>
            <li><strong>4</strong> {lang === 'vi' ? 'bề mặt tay bạn chạm vào cảm nhận được' : 'textures or surfaces you can touch'}</li>
            <li><strong>3</strong> {lang === 'vi' ? 'âm thanh tai bạn đang nghe thấy lúc này' : 'distinct sounds you can hear'}</li>
            <li><strong>2</strong> {lang === 'vi' ? 'mùi hương bạn có thể nhận biết' : 'scents you can smell'}</li>
            <li><strong>1</strong> {lang === 'vi' ? 'vị trong khoang miệng hoặc 1 hơi thở sâu' : 'taste in your mouth or 1 deep conscious breath'}</li>
          </ul>
          <hr style={{ border: 'none', borderTop: `1px solid ${c.cardBorder}` }} />
          {DBT_STOP_STEPS.map((st) => (
            <div key={st.letter} style={{ marginBottom: '6px', fontSize: '0.85rem' }}>
              <strong>{st.letter} — {lang === 'vi' ? st.titleVi : st.titleEn}:</strong>{' '}
              {lang === 'vi' ? st.instructionVi : st.instructionEn}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
