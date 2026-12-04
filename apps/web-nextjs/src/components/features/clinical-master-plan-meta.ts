import type {
  PathwayWorkflowState,
  TherapyModel,
} from '../../clinical/index.ts';

/**
 * Bilingual metadata and helper formatters for the 68-Protocol Clinical Master Plan Hub.
 */
export const THERAPY_MODEL_META: Record<
  TherapyModel,
  { icon: string; labelVi: string; labelEn: string; benefitVi: string; benefitEn: string }
> = {
  CBT: {
    icon: '📝',
    labelVi: 'CBT (Nhận thức – Hành vi • 11 phác đồ)',
    labelEn: 'CBT (Cognitive Behavioral • 11 protocols)',
    benefitVi:
      'Tác dụng: Nhận diện mối liên hệ Tình huống – Suy nghĩ – Cảm xúc – Hành vi; giảm lo âu kéo dài, bớt trầm buồn & lấy lại động lực sống.',
    benefitEn:
      'Benefit: Recognize links among situations, thoughts, emotions, and behaviors; reduce persistent anxiety and low mood.',
  },
  'TEAM-CBT': {
    icon: '🎯',
    labelVi: 'TEAM-CBT (Thấu cảm & Gỡ rào cản • 7 phác đồ)',
    labelEn: 'TEAM-CBT (Empathy & Ambivalence • 7 protocols)',
    benefitVi:
      'Tác dụng: Đặt thấu cảm lên trước khi thay đổi, khám phá sự lưỡng lự một cách tôn trọng, giảm áp lực hoàn hảo và vượt trì hoãn.',
    benefitEn:
      'Benefit: Empathy before change; explore ambivalence respectfully without blaming the user.',
  },
  DBT: {
    icon: '🧘',
    labelVi: 'DBT (4 Nhóm Kỹ năng Điều hòa • 19 phác đồ)',
    labelEn: 'DBT (4 Skills Domains • 19 protocols)',
    benefitVi:
      'Tác dụng: 4 trụ cột Chánh niệm, Chịu đựng Căng thẳng, Điều hòa Cảm xúc & Hiệu quả Giao tiếp — hạ nhiệt cơn khủng hoảng và bảo vệ mối quan hệ.',
    benefitEn:
      'Benefit: Mindfulness, Distress Tolerance, Emotion Regulation, and Interpersonal Effectiveness.',
  },
  IPSRT: {
    icon: '🌙',
    labelVi: 'IPSRT (Nhịp Sinh học & Xã hội • 7 thành phần)',
    labelEn: 'IPSRT (Social Rhythm Therapy • 7 components)',
    benefitVi:
      'Tác dụng: Theo dõi 5 mốc sinh hoạt theo nền cá nhân (có múi giờ), phân biệt mất ngủ với giảm nhu cầu ngủ, ổn định khí sắc lưỡng cực.',
    benefitEn:
      'Benefit: Support regularity in daily routines against personal baseline to protect bipolar mood stability.',
  },
  MBCT: {
    icon: '🍃',
    labelVi: 'MBCT (Chánh niệm Nhận thức • Chuỗi 8 bài)',
    labelEn: 'MBCT (Mindfulness-Based Cognitive • 8 steps)',
    benefitVi:
      'Tác dụng: Bước ra khỏi chế độ tự động, nhìn suy nghĩ chỉ là sự kiện tâm trí (không phải sự thật tuyệt đối), phòng ngừa tái phát trầm cảm.',
    benefitEn:
      'Benefit: Step out of automatic pilot, decenter from negative thoughts, and support relapse awareness.',
  },
  Psychoeducation: {
    icon: '📖',
    labelVi: 'Giáo dục Tâm lý (10 Chuyên đề Chuẩn hóa)',
    labelEn: 'Psychoeducation (10 Reviewed Modules)',
    benefitVi:
      'Tác dụng: Cung cấp kiến thức có nguồn trích dẫn (NICE/WHO), phân biệt triệu chứng cơ thể cần khám y khoa, hóa giải tự kỳ thị.',
    benefitEn:
      'Benefit: Reviewed, cited learning modules with clear medical boundaries and anti-stigma self-compassion.',
  },
  FFT: {
    icon: '🤝',
    labelVi: 'FFT (Đồng hành Gia đình & Người thân • 6 mô-đun)',
    labelEn: 'FFT (Family-Focused Support • 6 modules)',
    benefitVi:
      'Tác dụng: Giao tiếp gia đình lành mạnh, thống nhất kế hoạch dấu hiệu sớm và bảo vệ quyền riêng tư tuyệt đối do người bệnh kiểm soát.',
    benefitEn:
      'Benefit: Consented caregiver education, active listening, and shared early-warning plans with granular privacy.',
  },
};

export const WORKFLOW_STATE_BADGE: Record<
  PathwayWorkflowState,
  { bg: string; border: string; text: string; titleVi: string; titleEn: string }
> = {
  routine_support: {
    bg: 'var(--hub-bg-ecfdf5, #ECFDF5)',
    border: 'var(--hub-bd-a7f3d0, #A7F3D0)',
    text: 'var(--hub-fg-065f46, #065F46)',
    titleVi: 'Hiện tại: Duy trì hằng ngày',
    titleEn: 'Current State: Routine Support',
  },
  distress_support: {
    bg: 'var(--hub-bg-fffbeb, #FFFBEB)',
    border: 'var(--hub-bd-fde68a, #FDE68A)',
    text: 'var(--hub-fg-92400e, #92400E)',
    titleVi: 'Trạng thái hiện tại: Làm dịu Căng thẳng',
    titleEn: 'Current State: Distress Support',
  },
  professional_follow_up_recommended: {
    bg: 'var(--hub-bg-eff6ff, #EFF6FF)',
    border: 'var(--hub-bd-bfdbfe, #BFDBFE)',
    text: 'var(--hub-fg-1e40af, #1E40AF)',
    titleVi: 'Trạng thái hiện tại: Khuyến nghị Thăm khám Bác sĩ',
    titleEn: 'Current State: Professional Follow-Up Recommended',
  },
  urgent_human_support: {
    bg: 'var(--hub-bg-fef2f2, #FEF2F2)',
    border: 'var(--hub-bd-fecaca, #FECACA)',
    text: 'var(--hub-fg-991b1b, #991B1B)',
    titleVi: 'Trạng thái hiện tại: Cần Kết nối Hỗ trợ Trực tiếp',
    titleEn: 'Current State: Urgent Human Support',
  },
  emergency_guidance: {
    bg: 'var(--hub-bg-fff1f2, #FFF1F2)',
    border: 'var(--hub-bd-fda4af, #FDA4AF)',
    text: 'var(--hub-fg-881337, #881337)',
    titleVi: 'Trạng thái hiện tại: Hỗ trợ Khẩn cấp Tức thì',
    titleEn: 'Current State: Emergency Guidance',
  },
};

export const CLINICAL_TOKEN_VI_MAP: Record<string, string> = {
  user_reports_increased_distress_during_exercise: 'Người dùng cảm thấy căng thẳng tăng lên khi đang thực hành (nên tạm dừng)',
  user_requests_human_clinical_support: 'Người dùng mong muốn được chuyên gia hỗ trợ trực tiếp',
  active_emergency_guidance_workflow: 'Đang trong tình huống cần hỗ trợ khẩn cấp',
  active_urgent_human_support_workflow: 'Đang cần kết nối hỗ trợ trực tiếp khẩn',
  acute_psychosis_or_command_hallucinations: 'Đang có triệu chứng loạn thần cấp hoặc ảo thanh sai khiến',
  active_mania_or_mixed_state: 'Đang trong pha hưng cảm hoặc pha hỗn hợp cấp',
  severe_dissociation: 'Đang có tình trạng phân ly nặng',
  unscreened_cardiac_or_respiratory_condition: 'Chưa được bác sĩ sàng lọc bệnh lý tim mạch hoặc hô hấp',
  acute_suicidal_crisis: 'Đang trong cơn khủng hoảng tự hại cấp',
  'Examine an automatic thought and develop a more balanced perspective without invalidating objective reality':
    'Nhìn lại suy nghĩ tự động và tìm góc nhìn cân bằng hơn mà không phủ nhận thực tế khách quan',
};

/**
 * Converts canonical English clinical boundary tokens into approachable Vietnamese guidance text.
 */
export function humanizeClinicalListVi(items: readonly string[]): string {
  return items
    .map((item) => {
      const trimmed = item.trim();
      if (CLINICAL_TOKEN_VI_MAP[trimmed]) return CLINICAL_TOKEN_VI_MAP[trimmed];
      if (/^[a-z0-9_]+$/.test(trimmed)) return trimmed.replace(/_/g, ' ');
      return trimmed;
    })
    .join('; ');
}

/**
 * Formats estimated duration strings in Vietnamese.
 */
export function formatDurationVi(duration: string): string {
  return duration.replace(/minutes?/gi, 'phút').replace(/hours?/gi, 'giờ');
}
