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
  tippPostEval: {
    messageVi: string;
    messageEn: string;
  };
}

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
  tippPostEval,
}: DbtSosPortalDrawerProps) {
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
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        border: '2px solid #e11d48',
        boxSizing: 'border-box',
        minWidth: 0,
        overflowWrap: 'anywhere',
      }}
    >
      <h2
        style={{
          marginTop: 0,
          color: '#fb7185',
          overflowWrap: 'anywhere',
          wordBreak: 'break-word',
          lineHeight: 1.35,
        }}
      >
        {lang === 'vi'
          ? 'CỔNG HỖ TRỢ KHẨN CẤP & BÌNH TĨNH NHANH (Hạ Nhiệt • Thở Dẫn Nhịp • Neo Thực Tại • Kỹ Năng Dừng Lại)'
          : '1-TAP DBT SOS PORTAL (TIPP • Paced Breathing • 5-4-3-2-1 Grounding • STOP)'}
      </h2>

      {/* Always-visible Emergency Hotlines inside 1-Tap SOS Drawer */}
      <div
        role="region"
        aria-label={lang === 'vi' ? 'Đường dây nóng hỗ trợ khẩn cấp' : 'Emergency Crisis Hotlines'}
        style={{
          padding: 'clamp(12px, 3vw, 16px)',
          marginBottom: '16px',
          borderRadius: '12px',
          backgroundColor: 'rgba(225, 29, 72, 0.16)',
          border: '1px solid #fb7185',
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
            color: '#fecdd3',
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
                backgroundColor: '#be123c',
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
            backgroundColor: '#1e293b',
            borderRadius: '12px',
            minWidth: 0,
            maxWidth: '100%',
            overflow: 'hidden',
          }}
        >
          <h3>
            {lang === 'vi'
              ? '1. Thở Dẫn Nhịp (4-6 & 4-7-8) kèm Âm Thanh Thư Giãn Tần Số'
              : '1. Paced Breathing (4-6 & 4-7-8) with Ambient Frequency Audio'}
          </h3>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => onSelectBreathingPattern('4-6')}
              style={{
                padding: '6px 12px',
                cursor: 'pointer',
                borderRadius: '6px',
                border: breathingPattern === '4-6' ? '2px solid #38bdf8' : '1px solid #475569',
                backgroundColor: breathingPattern === '4-6' ? '#0369a1' : '#334155',
                color: '#ffffff',
              }}
            >
              {lang === 'vi' ? BREATHING_PATTERNS['4-6'].nameVi : BREATHING_PATTERNS['4-6'].nameEn}
            </button>
            <button
              type="button"
              onClick={() => onSelectBreathingPattern('4-7-8')}
              style={{
                padding: '6px 12px',
                cursor: 'pointer',
                borderRadius: '6px',
                border: breathingPattern === '4-7-8' ? '2px solid #38bdf8' : '1px solid #475569',
                backgroundColor: breathingPattern === '4-7-8' ? '#0369a1' : '#334155',
                color: '#ffffff',
              }}
            >
              {lang === 'vi' ? BREATHING_PATTERNS['4-7-8'].nameVi : BREATHING_PATTERNS['4-7-8'].nameEn}
            </button>
            <button
              type="button"
              onClick={onToggleAmbientAudio}
              style={{
                padding: '6px 12px',
                backgroundColor: ambientAudioOn ? '#0d9488' : '#334155',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
            >
              {ambientAudioOn
                ? (lang === 'vi' ? 'Tắt Âm Thanh Thư Giãn' : 'Turn Off Ambient Tone')
                : (lang === 'vi' ? 'Bật Âm Thanh Tần Số (174Hz / 220Hz)' : 'Turn On Ambient Tone (174Hz / 220Hz)')}
            </button>
          </div>
          <div
            style={{
              textAlign: 'center',
              padding: '20px',
              border: '2px dashed #38bdf8',
              borderRadius: '50%',
              width: '210px',
              height: '210px',
              margin: '12px auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${breathingFrame.circleScale})`,
              transition: 'transform 0.5s ease',
              backgroundColor:
                breathingFrame.phase === 'inhale'
                  ? 'rgba(14, 165, 233, 0.18)'
                  : breathingFrame.phase === 'hold'
                    ? 'rgba(20, 184, 166, 0.18)'
                    : 'rgba(245, 158, 11, 0.18)',
            }}
          >
            {/* Vivid Nose (Inhale) & Mouth (Exhale) SVG Illustration */}
            {breathingFrame.phase === 'inhale' ? (
              <div style={{ marginBottom: '4px' }} aria-label="Minh họa hít vào bằng mũi">
                <svg width="64" height="54" viewBox="0 0 64 54" fill="none">
                  <path
                    d="M32 6 C32 6 24 24 22 30 C20 35 24 38 28 38 C30 38 32 36 32 36 C32 36 34 38 36 38 C40 38 44 35 42 30 C40 24 32 6 32 6 Z"
                    stroke="#38BDF8"
                    strokeWidth="2.5"
                    fill="rgba(56, 189, 248, 0.2)"
                  />
                  <path d="M18 50 L26 40 M26 40 L21 41 M26 40 L25 45" stroke="#7DD3FC" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M46 50 L38 40 M38 40 L39 45 M38 40 L43 41" stroke="#7DD3FC" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
                <div style={{ fontSize: '0.75rem', color: '#7DD3FC', fontWeight: 700 }}>👃⬅️🌬️ Hít nhẹ bằng MŨI</div>
              </div>
            ) : breathingFrame.phase === 'hold' ? (
              <div style={{ marginBottom: '4px' }} aria-label="Minh họa giữ hơi nhẹ nhàng">
                <div style={{ fontSize: '2rem', lineHeight: 1 }}>🫁✨</div>
                <div style={{ fontSize: '0.75rem', color: '#5EEAD4', fontWeight: 700 }}>Giữ nhịp êm dịu</div>
              </div>
            ) : (
              <div style={{ marginBottom: '4px' }} aria-label="Minh họa thở ra chậm bằng miệng">
                <svg width="68" height="54" viewBox="0 0 68 54" fill="none">
                  <path
                    d="M14 26 Q24 18 32 22 Q40 18 50 26 Q40 35 32 33 Q24 35 14 26 Z"
                    stroke="#FBBF24"
                    strokeWidth="2.5"
                    fill="rgba(251, 191, 36, 0.22)"
                  />
                  <ellipse cx="32" cy="26" rx="6" ry="3.2" fill="#FEF3C7" />
                  <path d="M32 36 L32 50 M32 50 L28 45 M32 50 L36 45" stroke="#FDE68A" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M22 37 Q18 44 14 48" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="3 2" />
                  <path d="M42 37 Q46 44 50 48" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="3 2" />
                </svg>
                <div style={{ fontSize: '0.75rem', color: '#FDE68A', fontWeight: 700 }}>👄💨➡️ Thở chậm bằng MIỆNG</div>
              </div>
            )}
            <strong style={{ fontSize: '1.1rem' }}>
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
            backgroundColor: '#1e293b',
            borderRadius: '12px',
            minWidth: 0,
            maxWidth: '100%',
            overflowWrap: 'anywhere',
          }}
        >
          <h3>
            {lang === 'vi'
              ? '2. Sàng Lọc An Toàn Trước Khi Dùng Nước Mát (Kỹ Thuật Hạ Nhiệt TIPP)'
              : '2. DBT TIPP — Medical Exclusion Screen Before Cold Water'}
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
            {lang === 'vi'
              ? 'Nếu bạn tích chọn bất kỳ mục nào dưới đây, hệ thống sẽ tự động khóa phương pháp nước lạnh để bảo vệ tim mạch và chuyển sang Thở Dẫn Nhịp:'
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
              backgroundColor: tippColdWaterDecision.coldWaterAllowed ? '#064e3b' : '#7f1d1d',
            }}
          >
            <strong>
              {tippColdWaterDecision.coldWaterAllowed
                ? (lang === 'vi'
                  ? 'Đủ điều kiện an toàn: Áp nước mát 25 giây (Kích hoạt phản xạ lặn làm dịu thần kinh)'
                  : 'Cleared for 25s cool water application (Mammalian dive reflex)')
                : (lang === 'vi'
                  ? 'Đã khóa bước nước lạnh -> Chuyển sang Thở Dẫn Nhịp 4-6 an toàn'
                  : 'Cold water locked -> Redirected to safe 4-6 Paced Breathing')}
            </strong>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem' }}>
              {lang === 'vi'
                ? tippColdWaterDecision.guidanceVi
                : tippColdWaterDecision.guidanceEn}
            </p>
          </div>
          <p style={{ marginTop: '10px', fontSize: '0.85rem' }}>
            {lang === 'vi' ? tippPostEval.messageVi : tippPostEval.messageEn}
          </p>
        </div>

        {/* 5-4-3-2-1 Grounding & DBT STOP */}
        <div
          style={{
            padding: '16px',
            backgroundColor: '#1e293b',
            borderRadius: '12px',
            minWidth: 0,
            maxWidth: '100%',
            overflowWrap: 'anywhere',
          }}
        >
          <h3>
            {lang === 'vi'
              ? '3. Kỹ Thuật Neo Thực Tại 5-4-3-2-1 & Dừng Lại (DBT STOP)'
              : '3. 5-4-3-2-1 Sensory Grounding & DBT STOP Skill'}
          </h3>
          <ul style={{ fontSize: '0.88rem', paddingLeft: '18px' }}>
            <li><strong>5</strong> {lang === 'vi' ? 'vật mắt bạn đang nhìn thấy trong phòng' : 'things you can see in the room'}</li>
            <li><strong>4</strong> {lang === 'vi' ? 'bề mặt tay bạn chạm vào cảm nhận được' : 'textures or surfaces you can touch'}</li>
            <li><strong>3</strong> {lang === 'vi' ? 'âm thanh tai bạn đang nghe thấy lúc này' : 'distinct sounds you can hear'}</li>
            <li><strong>2</strong> {lang === 'vi' ? 'mùi hương bạn có thể nhận biết' : 'scents you can smell'}</li>
            <li><strong>1</strong> {lang === 'vi' ? 'vị trong khoang miệng hoặc 1 hơi thở sâu' : 'taste in your mouth or 1 deep conscious breath'}</li>
          </ul>
          <hr style={{ borderColor: '#334155' }} />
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
