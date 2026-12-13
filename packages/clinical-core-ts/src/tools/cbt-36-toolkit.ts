/**
 * 36 Interactive CBT, TEAM-CBT, DBT & Bipolar Tools Catalog & 0ms Deterministic Analyzer
 * Ported & expanded from:
 * - alexcoledev/cbt-toolkit (36 CBT tools catalog)
 * - Dr. David Burns Feeling Good / TEAM-CBT (Paradoxical Agenda Setting, Pleasure-Predicting M/P, Anti-Procrastination, 23 SDBs, EAR)
 * - glebis/claude-cognitive-toolkit & Linehan DBT (ABC PLEASE, ACCEPTS, 5-Senses Self-Soothe, Radical Acceptance, Urge Surfing, Hypomania Guard)
 */

import type { FeltNeedForSleep } from '../schemas/models.ts';
import {
  analyzeClinicalText,
  evaluateFourLayerSafety,
  type DetectedPatternMatch,
  type FourLayerSafetyEvaluation,
} from '../detectors/distortion-detector.ts';

export type ClinicalToolCategory =
  | 'core-cbt'
  | 'anxiety-erp'
  | 'depression-team-cbt'
  | 'bipolar-ipsrt'
  | 'dbt-regulation'
  | 'work-burnout';

export type ClinicalToolConditionFocus = 'anxiety' | 'depression' | 'bipolar' | 'universal';

export interface Cbt36ToolDefinition {
  id: string;
  number: number; // 1..36
  slug: string;
  category: ClinicalToolCategory;
  titleVi: string;
  titleEn: string;
  conditionFocus: ClinicalToolConditionFocus;
  whenToUseVi: string;
  whenToUseEn: string;
  whenNotToUseVi: string;
  whenNotToUseEn: string;
  interactivePromptsVi: string[];
  interactivePromptsEn: string[];
}

export interface InteractiveToolkitContext {
  moodPolarity?: number;
  intensity?: number;
  sleepHours?: number;
}

export interface InteractiveToolkitAnalysisResult {
  toolId: string;
  toolNumber: number;
  toolSlug: string;
  category: ClinicalToolCategory;
  conditionFocus: ClinicalToolConditionFocus;
  titleVi: string;
  titleEn: string;
  userInput: string;
  executionLatencyMs: 0;
  safetyEvaluation: FourLayerSafetyEvaluation;
  safeToProceed: boolean;
  detectedPatterns: {
    negativeDistortions: DetectedPatternMatch[];
    positiveDistortions: DetectedPatternMatch[];
    selfDefeatingBeliefs: DetectedPatternMatch[];
    safetyBehaviors: DetectedPatternMatch[];
  };
  instantAnalysisVi: string;
  instantAnalysisEn: string;
  guidedReframeVi: string;
  guidedReframeEn: string;
  nextActionStepVi: string;
  nextActionStepEn: string;
  clinicalGuardrailNoteVi: string;
  clinicalGuardrailNoteEn: string;
}

export interface CbtiSleepEfficiencyInput {
  timeInBedMinutes: number;
  totalSleepMinutes: number;
  sleepOnsetLatencyMinutes: number;
  wakeAfterSleepOnsetMinutes: number;
  feltNeedForSleep: FeltNeedForSleep;
}

export interface CbtiSleepEfficiencyResult {
  sleepEfficiencyPercent: number;
  wakeTimeInBedMinutes: number;
  sleepEfficiencyCategory:
    | 'optimal'
    | 'mild-fragmentation'
    | 'clinical-insomnia'
    | 'bipolar-mania-contraindication';
  bipolarManiaContraindicationTriggered: boolean;
  sleepRestrictionAllowed: boolean;
  hypomaniaGuardTriggered: boolean;
  recommendedTimeInBedMinutes: number | null;
  recommendationVi: string;
  recommendationEn: string;
  safetyWarningVi?: string;
  safetyWarningEn?: string;
}

export interface DbtAbcPleaseInput {
  accumulatedPositivesToday: boolean;
  buildMasteryCompleted: boolean;
  copeAheadPrepared: boolean;
  physicalIllnessTreated: boolean;
  balancedEating: boolean;
  avoidedMoodAlteringSubstances: boolean;
  balancedSleep: boolean;
  gotGentleExercise: boolean;
  currentEmotionOrUrge?: string;
  emptinessOrDepressionIntensity?: number; // 0-10
  moodPolarity?: number; // -5..+5
}

export interface DbtAcceptsAndSelfSoothePlan {
  resilienceScorePercent: number;
  completedPillarsCount: number;
  totalPillarsCount: 8;
  lowEnergyDepressionModeActive: boolean;
  missingVulnerabilityFactorsVi: string[];
  missingVulnerabilityFactorsEn: string[];
  acceptsSkillsVi: Array<{ letter: string; skill: string; microAction: string }>;
  acceptsSkillsEn: Array<{ letter: string; skill: string; microAction: string }>;
  fiveSensesSelfSootheVi: Array<{ sense: string; suggestion: string }>;
  fiveSensesSelfSootheEn: Array<{ sense: string; suggestion: string }>;
  summaryVi: string;
  summaryEn: string;
}

/**
 * Complete Catalog of all 36 Interactive CBT, TEAM-CBT, DBT & Bipolar Tools
 */
export const CBT_36_TOOLS_CATALOG: Cbt36ToolDefinition[] = [
  {
    id: 'tool-01-thought-record',
    number: 1,
    slug: 'thought-record',
    category: 'core-cbt',
    titleVi: '1. Ghi lại suy nghĩ & kiểm tra lại sự thật',
    titleEn: '1. 7-Step Thought Record & Accuracy Check',
    conditionFocus: 'universal',
    whenToUseVi: 'Khi một chuyện vừa xảy ra khiến bạn suy nghĩ tiêu cực và mức căng thẳng dưới 8/10.',
    whenToUseEn: 'When a situation triggers a hot automatic thought and distress is below 8/10.',
    whenNotToUseVi: 'Không dùng khi bạn đang quá hoảng loạn (từ 8/10 trở lên) hoặc đang ở trong tình huống nguy hiểm thật sự.',
    whenNotToUseEn: 'Do not use during acute panic (>= 8/10) or active physical danger.',
    interactivePromptsVi: [
      'Chuyện gì vừa xảy ra vậy (ai liên quan, ở đâu, lúc nào)?',
      'Câu suy nghĩ nào đang làm bạn khó chịu nhất lúc này (bạn tin nó khoảng bao nhiêu %)?',
      'Có bằng chứng thực tế nào ủng hộ — và bằng chứng nào cho thấy suy nghĩ đó chưa hẳn đúng?',
    ],
    interactivePromptsEn: [
      'What objective event occurred (who, where, when)?',
      'What was your hottest automatic thought (0-100% belief)?',
      'What factual evidence supports vs. contradicts this thought?',
    ],
  },
  {
    id: 'tool-02-distortion-checker',
    number: 2,
    slug: 'distortion-checker',
    category: 'core-cbt',
    titleVi: '2. Nhận diện những bẫy suy nghĩ thường gặp',
    titleEn: '2. 11 Burns Cognitive Distortion Checker',
    conditionFocus: 'universal',
    whenToUseVi: 'Khi bạn muốn xem mình có đang suy nghĩ quá cực đoan (trắng-đen, vơ đũa cả nắm hay tự đoán ý người khác) không.',
    whenToUseEn: 'When you want to instantly spot thinking traps like All-or-Nothing or Mind Reading.',
    whenNotToUseVi: 'Không dùng để gạt đi nỗi buồn tự nhiên khi bạn vừa trải qua mất mát có thật.',
    whenNotToUseEn: 'Do not use to invalidate natural grief or objective loss.',
    interactivePromptsVi: [
      'Hãy viết nguyên văn câu suy nghĩ đang khiến bạn mệt mỏi:',
      'Trong câu đó có những từ quá tuyệt đối như "luôn luôn", "không bao giờ", "hoàn toàn" không?',
    ],
    interactivePromptsEn: [
      'Write the exact thought bothering you right now:',
      'Are there absolute words ("always", "never", "completely") in this thought?',
    ],
  },
  {
    id: 'tool-03-catastrophe-reframer',
    number: 3,
    slug: 'catastrophe-reframer',
    category: 'anxiety-erp',
    titleVi: '3. Nhìn lại nỗi lo quá mức (Kịch bản xấu nhất & thực tế)',
    titleEn: '3. Catastrophe Reframer (Worst / Best / Most Likely)',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi tâm trí bạn đang phóng đại một chuyện chưa rõ thành viễn cảnh quá đáng sợ.',
    whenToUseEn: 'When your mind magnifies an uncertain event into an unbearable catastrophe.',
    whenNotToUseVi: 'Không dùng khi đang có tình huống cấp cứu hoặc nguy hiểm thật sự cần xử lý ngay.',
    whenNotToUseEn: 'Do not use during a genuine medical or physical emergency.',
    interactivePromptsVi: [
      'Điều tệ nhất bạn đang tưởng tượng là gì (khả năng nó thật sự xảy ra khoảng bao nhiêu %)?',
      'Điều tốt nhất và điều nhiều khả năng xảy ra nhất ngoài đời thực là gì?',
      'Nếu chuyện xấu thật sự xảy ra, bạn có thể dựa vào 2 cách hay 2 người nào để xoay xở?',
    ],
    interactivePromptsEn: [
      'What is the absolute worst-case scenario you imagine (and realistic probability %)?',
      'What is the best-case and most likely realistic scenario?',
      'If the difficult outcome happened, what 2 coping resources would you use?',
    ],
  },
  {
    id: 'tool-04-core-belief-detector',
    number: 4,
    slug: 'core-belief-detector',
    category: 'depression-team-cbt',
    titleVi: '4. Tìm gốc rễ nỗi buồn & những niềm tin tự gây áp lực',
    titleEn: '4. Core Belief Detector & Downward Arrow (23 SDBs)',
    conditionFocus: 'depression',
    whenToUseVi: 'Khi một nỗi buồn hoặc tự trách cứ lặp đi lặp lại vì những suy nghĩ ăn sâu bên trong (như phải hoàn hảo, phải làm vừa lòng tất cả).',
    whenToUseEn: 'When recurring emotional pain stems from a deeper Self-Defeating Belief.',
    whenNotToUseVi: 'Không nên đào sâu vào những niềm tin cũ khi bạn đang quá kiệt sức hoặc khủng hoảng.',
    whenNotToUseEn: 'Do not excavate core beliefs during acute crisis or severe exhaustion.',
    interactivePromptsVi: [
      'Giả sử suy nghĩ ban đầu của bạn là đúng, bạn thấy điều đó nói lên gì về bản thân mình?',
      'Và nếu điều đó xảy ra, vì sao nó lại khiến bạn sợ hoặc buồn đến vậy?',
    ],
    interactivePromptsEn: [
      'Suppose your automatic thought were true—what would that mean about you?',
      'And if that were true, why would that be upsetting to you?',
    ],
  },
  {
    id: 'tool-05-safety-behavior-detector',
    number: 5,
    slug: 'safety-behavior-detector',
    category: 'anxiety-erp',
    titleVi: '5. Nhận ra thói quen phòng hờ khiến mình càng lo hơn',
    titleEn: '5. Safety Behavior & Avoidance Crutch Detector',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi bạn đã bước vào tình huống đáng sợ nhưng vẫn cứ hồi hộp vì quen phải kiểm tra, né tránh hoặc bám vào cách đối phó tạm thời.',
    whenToUseEn: 'When anxiety persists because subtle safety crutches prevent inhibitory learning.',
    whenNotToUseVi: 'Không bỏ các biện pháp an toàn y tế thật sự cần thiết (như mang thuốc cấp cứu theo chỉ định bác sĩ).',
    whenNotToUseEn: 'Never drop genuine prescribed medical precautions.',
    interactivePromptsVi: [
      'Trong tình huống khiến bạn lo lắng, bạn hay làm gì để che giấu, kiểm soát hoặc tìm đường rút lui?',
      'Bạn có hay hỏi đi hỏi lại cho yên tâm, tra Google triệu chứng hay chọn chỗ ngồi gần cửa không?',
    ],
    interactivePromptsEn: [
      'What subtle things are you doing to hide, control, or prepare an escape?',
      'Are you seeking reassurance, googling symptoms, or guarding the exit?',
    ],
  },
  {
    id: 'tool-06-prediction-calibration',
    number: 6,
    slug: 'prediction-calibration',
    category: 'anxiety-erp',
    titleVi: '6. Kiểm chứng nỗi lo so với thực tế',
    titleEn: '6. Prediction Calibration & Reality Tracker',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Trước một buổi họp, kỳ thi hoặc cuộc gặp khiến bạn lo lắng rằng mọi chuyện sẽ rất tệ.',
    whenToUseEn: 'Before entering a feared meeting, exam, or event to test fortune-telling against reality.',
    whenNotToUseVi: 'Không dùng để biện minh cho các quyết định vội vàng khi tâm trạng đang quá hưng phấn (hãy dùng bài chờ 48 giờ).',
    whenNotToUseEn: 'Do not use to justify hypomanic risk-taking (use the 48h Impulse Vault instead).',
    interactivePromptsVi: [
      'Bạn đang đoán cụ thể chuyện gì sẽ xảy ra (bạn chắc chắn khoảng bao nhiêu %)?',
      'Sau khi sự việc qua đi, thực tế đã diễn ra như thế nào?',
    ],
    interactivePromptsEn: [
      'What is your specific testable prediction (0-100% certainty)?',
      'After the event, what actually happened in reality?',
    ],
  },
  {
    id: 'tool-07-exposure-hierarchy-erp',
    number: 7,
    slug: 'exposure-hierarchy-erp',
    category: 'anxiety-erp',
    titleVi: '7. Tập đối diện nỗi sợ từng bước nhỏ',
    titleEn: '7. Exposure Hierarchy Builder (SUDS 0-100 & ERP)',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi bạn muốn từ từ vượt qua một nỗi sợ quen thuộc (sợ đám đông, sợ nơi kín, lo âu lặp lại) theo từng bước vừa sức.',
    whenToUseEn: 'When building a gradual step-by-step ladder (SUDS 0-100) for phobias, social anxiety, or OCD.',
    whenNotToUseVi: 'Đừng ép bản thân nhảy ngay vào việc đáng sợ nhất (90-100/100); hãy bắt đầu từ bước nhẹ vừa sức (khoảng 25-40/100).',
    whenNotToUseEn: 'Do not start with a SUDS 90-100 flood; begin with a manageable SUDS 25-40 rung.',
    interactivePromptsVi: [
      'Tình huống nào bạn đang né tránh, và mức sợ hiện tại khoảng bao nhiêu điểm (0-100)?',
      'Trong khoảng 15 phút tập đối diện nhẹ nhàng này, thói quen né tránh nào bạn sẽ tạm buông xuống?',
    ],
    interactivePromptsEn: [
      'What avoided situation are you targeting and what is its baseline SUDS (0-100)?',
      'Which safety behavior will you drop during this 15-minute exposure trial?',
    ],
  },
  {
    id: 'tool-08-interoceptive-exposure-screen',
    number: 8,
    slug: 'interoceptive-exposure-screen',
    category: 'anxiety-erp',
    titleVi: '8. Làm quen lại với cảm giác hồi hộp của cơ thể (có bác sĩ hướng dẫn)',
    titleEn: '8. Interoceptive Exposure & Medical Safety Screen',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Dành cho người hay sợ các cảm giác cơ thể vô hại như tim đập nhanh, hơi chóng mặt khi hồi hộp.',
    whenToUseEn: 'For panic disorder when harmless bodily sensations (racing heart, dizziness) trigger fear of dying.',
    whenNotToUseVi: 'BẮT BUỘC hỏi ý kiến bác sĩ trước nếu bạn có bệnh tim mạch, hô hấp, động kinh hoặc đang mang thai.',
    whenNotToUseEn: 'MANDATORY medical clearance required for cardiac, respiratory, seizure, or pregnancy conditions.',
    interactivePromptsVi: [
      'Bạn đã chắc chắn mình không có bệnh lý tim mạch hoặc hô hấp trước khi thử bài tập này chưa?',
      'Cảm giác cơ thể nào (như tim đập nhanh hay hơi chóng mặt) thường làm bạn lo sợ nhất?',
    ],
    interactivePromptsEn: [
      'Have you confirmed no cardiac/respiratory contraindications for interoceptive exercises?',
      'Which physical sensation (heart rate from 30s jogging in place, mild dizziness) scares you most?',
    ],
  },
  {
    id: 'tool-09-worry-box-postponement',
    number: 9,
    slug: 'worry-box-postponement',
    category: 'anxiety-erp',
    titleVi: '9. Hộp cất tạm nỗi lo (Để dành giờ riêng để nghĩ)',
    titleEn: '9. Worry Box Postponement & Productive vs. Hypothetical Triage',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi những câu hỏi "Nhỡ đâu..." cứ xoay vòng trong đầu làm bạn khó tập trung hoặc khó ngủ.',
    whenToUseEn: 'When repetitive "What if..." worries hijack your workday or bedtime.',
    whenNotToUseVi: 'Không trì hoãn những việc khẩn cấp thật sự cần xử lý ngay trong vài phút tới.',
    whenNotToUseEn: 'Do not postpone immediate physical emergencies requiring action in the next 5 minutes.',
    interactivePromptsVi: [
      'Viết nhanh nỗi lo "Nhỡ đâu..." của bạn để cất tạm vào hộp, hẹn đến 17:30 mới xem lại:',
      'Đây là việc thực tế bạn có thể làm gì đó ngay, hay chỉ là nỗi lo giả định ngoài tầm kiểm soát?',
    ],
    interactivePromptsEn: [
      'Deposit your "What if..." worry into the Worry Box until your scheduled 17:30 worry window:',
      'Is this a Productive actionable problem or a Hypothetical uncontrollable worry?',
    ],
  },
  {
    id: 'tool-10-panic-diary',
    number: 10,
    slug: 'panic-diary',
    category: 'anxiety-erp',
    titleVi: '10. Ghi lại sau cơn hoảng loạn để thấy mình đã vượt qua',
    titleEn: '10. Panic Attack De-escalation & Loop Diary',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Dùng sau khi cơn hoảng loạn đã lắng xuống, để thấy rõ cơn sóng căng thẳng luôn tự hạ nhiệt sau 10-15 phút.',
    whenToUseEn: 'After a panic wave subsides to map the adrenaline curve and disprove catastrophic predictions.',
    whenNotToUseVi: 'Khi đang ở đỉnh cơn hoảng loạn (8-10/10), hãy thở chậm hoặc rửa mặt nước mát trước, để ghi chép lại sau.',
    whenNotToUseEn: 'At peak panic (8-10/10), use DBT TIPP first and log the diary after physiology cools down.',
    interactivePromptsVi: [
      'Cảm giác cơ thể đầu tiên bạn nhận ra là gì, và lúc đó bạn đã sợ chuyện gì sắp xảy ra?',
      'Cơn căng thẳng đã tự dịu xuống sau khoảng bao nhiêu phút mà điều đáng sợ kia không hề xảy ra?',
    ],
    interactivePromptsEn: [
      'What was the first bodily sensation noticed and what catastrophe did you think it meant?',
      'How many minutes did it take for the adrenaline wave to peak and subside safely?',
    ],
  },
  {
    id: 'tool-11-social-anxiety-spotlight-reframer',
    number: 11,
    slug: 'social-anxiety-spotlight-reframer',
    category: 'anxiety-erp',
    titleVi: '11. Giảm cảm giác bị mọi người soi xét nơi đông người',
    titleEn: '11. Social Anxiety Spotlight & Brushfire Fallacy Reframer',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi bạn có cảm giác ai trong phòng cũng đang để ý từng chút lỗi nhỏ như nói vấp, đỏ mặt hay lúng túng của mình.',
    whenToUseEn: 'When you feel everyone in the room is scrutinizing your blushing, pause, or minor slip.',
    whenNotToUseVi: 'Không dùng để tự trách mình khi bạn đang ở trong môi trường bị bắt nạt hay đối xử tệ thật sự.',
    whenNotToUseEn: 'Do not use to excuse genuine workplace harassment or bullying.',
    interactivePromptsVi: [
      'Bạn đang lo mọi người nhìn thấy chi tiết nào ở mình?',
      'Nếu một người khác cũng nói vấp vài giây giống vậy, chính bạn sẽ nhớ chuyện đó được bao lâu?',
    ],
    interactivePromptsEn: [
      'What flaw or awkward moment do you fear everyone is staring at?',
      'If a colleague stumbled over a word for 3 seconds, how long would you remember it?',
    ],
  },
  {
    id: 'tool-12-health-anxiety-symptom-reframer',
    number: 12,
    slug: 'health-anxiety-symptom-reframer',
    category: 'anxiety-erp',
    titleVi: '12. Bình tĩnh trước nỗi lo bệnh tật & bớt tra Google triệu chứng',
    titleEn: '12. Health Anxiety Symptom Reframer & Cyberchondria Stop',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi bạn cứ muốn tra Google triệu chứng hoặc kiểm tra cơ thể liên tục dù bác sĩ đã khám bình thường.',
    whenToUseEn: 'When compulsive symptom googling and body-checking amplify health panic despite medical review.',
    whenNotToUseVi: 'Không thay thế việc đi khám bác sĩ nếu bạn có triệu chứng cấp tính mới hoặc bất thường rõ rệt.',
    whenNotToUseEn: 'Never replaces legitimate medical evaluation for new acute medical red flags.',
    interactivePromptsVi: [
      'Cảm giác nào trên cơ thể đang khiến bạn muốn mở Google tra cứu ngay lập tức?',
      'Ngoài bệnh nặng ra, có những nguyên nhân rất đời thường nào khác (mỏi cơ, thiếu ngủ, căng thẳng, uống cà phê) gây ra cảm giác này không?',
    ],
    interactivePromptsEn: [
      'Which bodily sensation is triggering the urge to Google or repeatedly check?',
      'What benign physiological explanations (muscle tension, fatigue, caffeine, stress) exist?',
    ],
  },
  {
    id: 'tool-13-ptsd-stuck-point-log',
    number: 13,
    slug: 'ptsd-stuck-point-log',
    category: 'core-cbt',
    titleVi: '13. Gỡ bỏ tự trách sau biến cố đau lòng',
    titleEn: '13. Trauma-Informed Cognitive Stuck Point Log (Self-Blame vs. Context)',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi bạn cứ day dứt tự đổ lỗi ("Đáng lẽ mình phải biết trước") sau một chuyện không may đã qua.',
    whenToUseEn: 'When hindsight bias or unfair self-blame ("I should have known") keeps you stuck after an event.',
    whenNotToUseVi: 'Không nên tự đào sâu lại ký ức đau buồn một mình nếu bạn đang bị hồi tưởng mạnh hoặc choáng váng (hãy dùng bài tập định thần 5-4-3-2-1).',
    whenNotToUseEn: 'Do not run solo trauma processing during active dissociation or severe flashbacks (use 5-4-3-2-1 Grounding).',
    interactivePromptsVi: [
      'Câu tự trách nào cứ lặp đi lặp lại trong đầu khiến bạn thấy nặng lòng nhất?',
      'Vào đúng thời điểm chuyện đó xảy ra, bạn thật sự chỉ biết những thông tin gì (chưa biết trước kết quả như bây giờ)?',
    ],
    interactivePromptsEn: [
      'What "Stuck Point" belief is causing you to blame yourself right now?',
      'At the exact moment back then, what information did you actually have (without hindsight bias)?',
    ],
  },
  {
    id: 'tool-14-intrusive-thought-defusion',
    number: 14,
    slug: 'intrusive-thought-defusion',
    category: 'anxiety-erp',
    titleVi: '14. Tách mình khỏi những suy nghĩ kỳ lạ chợt lóe lên',
    titleEn: '14. Intrusive Thought Cognitive Defusion (Thought != Action)',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi trong đầu bất chợt hiện lên một ý nghĩ kỳ lạ, không mong muốn làm bạn hoảng sợ và nghĩ rằng mình là người xấu.',
    whenToUseEn: 'When unwanted ego-dystonic intrusive thoughts trigger Thought-Action Fusion guilt.',
    whenNotToUseVi: 'Không áp dụng nếu bạn đang có ý định thật sự muốn tự làm hại bản thân hoặc người khác — hãy kết nối hỗ trợ khẩn cấp ngay.',
    whenNotToUseEn: 'Not for genuine suicidal or violent intent with desire to act (triggers Layer 1 Safety Stop).',
    interactivePromptsVi: [
      'Hãy thử đặt cụm từ "Mình nhận thấy đầu óc vừa tự bật ra câu..." lên trước suy nghĩ khó chịu đó:',
      'Chính việc bạn cảm thấy khó chịu với suy nghĩ ấy chứng tỏ điều bạn thật sự coi trọng là gì?',
    ],
    interactivePromptsEn: [
      'Prefix the thought with: "I notice my brain is generating the random noisy story that..."',
      'What does your distress about this unwanted thought prove about your true values?',
    ],
  },
  {
    id: 'tool-15-perfectionism-cost-benefit',
    number: 15,
    slug: 'perfectionism-cost-benefit',
    category: 'work-burnout',
    titleVi: '15. Cân đo lợi – hại của thói quen cầu toàn',
    titleEn: '15. TEAM-CBT Perfectionism Cost-Benefit Analysis',
    conditionFocus: 'depression',
    whenToUseVi: 'Khi suy nghĩ "Mình không được phép sai chút nào" khiến bạn căng thẳng, kiệt sức hoặc ngại bắt đầu.',
    whenToUseEn: 'When "I must never make a mistake" drives chronic exhaustion, anxiety, and procrastination.',
    whenNotToUseVi: 'Bài tập nhẹ nhàng, phù hợp hầu hết mọi lúc (trừ khi bạn đang quá khủng hoảng).',
    whenNotToUseEn: 'Safe for any non-crisis state; ideal for high-achieving perfectionists.',
    interactivePromptsVi: [
      'Việc tự ép mình phải hoàn hảo 100% mang lại cho bạn LỢI ÍCH gì — và lấy đi CÁI GIÁ nào?',
      'Nếu đặt lên bàn cân (0-100), thói quen cầu toàn đang giúp bạn hay đang làm bạn mệt mỏi nhiều hơn?',
    ],
    interactivePromptsEn: [
      'List the ADVANTAGES vs. DISADVANTAGES of demanding 100% flawlessness from yourself:',
      'Balance scale (0-100): Does perfectionism help you or cost you more peace and creativity?',
    ],
  },
  {
    id: 'tool-16-low-self-esteem-positive-data-log',
    number: 16,
    slug: 'low-self-esteem-positive-data-log',
    category: 'depression-team-cbt',
    titleVi: '16. Ghi nhận những điều nhỏ bé bạn đã làm được hôm nay',
    titleEn: '16. Self-Esteem Positive Data Log (Countering Mental Filter)',
    conditionFocus: 'depression',
    whenToUseVi: 'Khi tâm trạng đi xuống khiến bạn phủ nhận mọi cố gắng nhỏ của mình và tự chê "Mình thật vô dụng".',
    whenToUseEn: 'When depression filters out every small win and labels you "worthless" or "inadequate".',
    whenNotToUseVi: 'Nếu tâm trạng đang tăng quá cao hoặc hưng phấn quá mức, hãy giữ góc nhìn điềm tĩnh, thực tế.',
    whenNotToUseEn: 'Do not use to fuel grandiose inflation during hypomania (Mood >= +2).',
    interactivePromptsVi: [
      'Kể lại 2 việc nhỏ nhưng có thật hôm nay cho thấy bạn đã cố gắng hoặc sống tử tế:',
      'Nếu giọng nói trong đầu bảo "Chuyện đó nhỏ xíu, có gì đáng kể đâu", bạn sẽ đáp lại công bằng thế nào?',
    ],
    interactivePromptsEn: [
      'Record 2 small, concrete facts today showing effort, resilience, or kindness:',
      'If your inner critic says "That doesn’t count", how will you defend this factual evidence?',
    ],
  },
  {
    id: 'tool-17-imposter-syndrome-evidence-log',
    number: 17,
    slug: 'imposter-syndrome-evidence-log',
    category: 'work-burnout',
    titleVi: '17. Ghi nhận năng lực thật khi sợ mình "chỉ ăn may"',
    titleEn: '17. Imposter Syndrome Evidence & Attribution Log',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi bạn hay lo mọi người sẽ phát hiện mình không giỏi như họ nghĩ và cho rằng thành quả chỉ do may mắn.',
    whenToUseEn: 'When you fear colleagues will "discover I am a fraud who only succeeded by luck".',
    whenNotToUseVi: 'Bài tập an toàn, có thể thực hành bất cứ khi nào bạn thấy tự ti về năng lực.',
    whenNotToUseEn: 'No contraindications.',
    interactivePromptsVi: [
      'Kết quả tốt nào bạn đang gạt đi vì nghĩ "chỉ là ăn may thôi"?',
      'Thật ra bạn đã bỏ ra những kỹ năng, thời gian chuẩn bị và công sức cụ thể nào để làm được việc đó?',
    ],
    interactivePromptsEn: [
      'Which accomplishment are you attributing purely to "luck" while discounting your skill?',
      'What concrete hours of preparation and problem-solving did you actually invest?',
    ],
  },
  {
    id: 'tool-18-burnout-and-rest-check',
    number: 18,
    slug: 'burnout-and-rest-check',
    category: 'work-burnout',
    titleVi: '18. Kiểm tra kiệt sức & cho phép mình nghỉ ngơi không áy náy',
    titleEn: '18. Burnout Audit & Guilt-Free Rest Check Gate',
    conditionFocus: 'depression',
    whenToUseVi: 'Khi bạn băn khoăn không biết mình đang mệt thật sự cần nghỉ, hay đang thu mình lại vì buồn chán.',
    whenToUseEn: 'To distinguish depressive avoidance from genuine biological exhaustion requiring guilt-free rest.',
    whenNotToUseVi: 'Đừng ép bản thân làm việc nặng khi cơ thể đang ốm hoặc thiếu ngủ nhiều ngày.',
    whenNotToUseEn: 'Never force behavioral activation when biologically ill or severely sleep-deprived.',
    interactivePromptsVi: [
      'Lúc này cơ thể bạn đang thật sự kiệt sức, thiếu ngủ — hay bạn đang ngại làm vì thấy áp lực, áy náy?',
      'Nếu cơ thể cần nghỉ, hãy chọn một khoảng thời gian nghỉ ngơi rõ ràng (từ mấy giờ đến mấy giờ) và cho phép mình nghỉ trọn vẹn không tự trách:',
    ],
    interactivePromptsEn: [
      'Is your body biologically exhausted/ill, or is depression telling you to isolate?',
      'If biological rest is needed, define your Guilt-Free Intentional Rest window (start to end time):',
    ],
  },
  {
    id: 'tool-19-anger-disarming-ear',
    number: 19,
    slug: 'anger-disarming-ear',
    category: 'dbt-regulation',
    titleVi: '19. Hạ nhiệt cơn giận & nói ra mong muốn thật khéo léo',
    titleEn: '19. Anger Disarming (TEAM-CBT EAR) & DEAR MAN Script Builder',
    conditionFocus: 'universal',
    whenToUseVi: 'Khi xảy ra bất đồng và bạn đang rất bực vì nghĩ "Họ hoàn toàn sai, lẽ ra họ phải hiểu chứ".',
    whenToUseEn: 'During interpersonal conflict or anger fueled by "They shouldn’t act this way".',
    whenNotToUseVi: 'KHÔNG dùng cách nhận lỗi hay nhún nhường với người đang bạo hành, đe dọa bạn.',
    whenNotToUseEn: 'NEVER use Disarming or self-blame with an abusive or violent partner.',
    interactivePromptsVi: [
      'Người kia đang phàn nàn điều gì — và có một điểm nhỏ nào trong lời họ mà bạn có thể hiểu hoặc ghi nhận không?',
      'Hãy thử viết câu nói bắt đầu bằng "Mình cảm thấy..." kèm điều bạn mong muốn một cách rõ ràng, tôn trọng:',
    ],
    interactivePromptsEn: [
      'What did the other person say, and what 1% grain of truth can you validate (Disarming)?',
      'Draft your "I feel..." statement and clear request using EAR + DEAR MAN:',
    ],
  },
  {
    id: 'tool-20-cbti-sleep-efficiency-calculator',
    number: 20,
    slug: 'cbti-sleep-efficiency-calculator',
    category: 'bipolar-ipsrt',
    titleVi: '20. Tính chất lượng giấc ngủ & lưu ý an toàn khi ít ngủ',
    titleEn: '20. CBT-I Sleep Efficiency Calculator (with Bipolar Mania Contraindication Guard)',
    conditionFocus: 'bipolar',
    whenToUseVi: 'Khi bạn hay trằn trọc khó ngủ kéo dài và muốn sắp xếp lại khung giờ nằm trên giường cho dễ ngủ hơn.',
    whenToUseEn: 'For chronic insomnia to calculate Sleep Efficiency % and optimize your sleep window.',
    whenNotToUseVi: 'KHÔNG cắt bớt giờ ngủ nếu bạn có tiền sử lưỡng cực và đang thấy ngủ ít mà vẫn tỉnh táo bất thường (dễ kích hoạt hưng cảm).',
    whenNotToUseEn: 'CONTRAINDICATED: Never apply CBT-I sleep restriction when feltNeedForSleep is reduced/none (triggers Mania!).',
    interactivePromptsVi: [
      'Đêm qua bạn nằm trên giường khoảng bao lâu, và thực sự ngủ được bao nhiêu phút?',
      'Sáng nay bạn thấy mệt mỏi muốn ngủ tiếp, hay ngủ rất ít mà vẫn thấy hưng phấn không cần ngủ?',
    ],
    interactivePromptsEn: [
      'How many minutes did you spend in bed vs. actually asleep last night?',
      'Do you feel exhausted wanting sleep, or energized with reduced need for sleep (Bipolar Gate)?',
    ],
  },
  {
    id: 'tool-21-shame-attacking-compassionate-reframe',
    number: 21,
    slug: 'shame-attacking-compassionate-reframe',
    category: 'depression-team-cbt',
    titleVi: '21. Dịu dàng với chính mình khi thấy xấu hổ',
    titleEn: '21. Shame Protocol & Self-Compassion Reframe',
    conditionFocus: 'depression',
    whenToUseVi: 'Khi cảm giác xấu hổ khiến bạn chỉ muốn trốn đi và tự chê trách nặng nề bản thân.',
    whenToUseEn: 'When toxic shame makes you want to hide and attacks your core human dignity.',
    whenNotToUseVi: 'Lúc đang xấu hổ, bài tập này chỉ lắng nghe và nâng đỡ nhẹ nhàng, không tranh luận hay ép bạn nghĩ tích cực.',
    whenNotToUseEn: 'Socratic pushback is automatically turned OFF during toxic shame to prioritize warmth.',
    interactivePromptsVi: [
      'Chuyện gì đang khiến bạn thấy xấu hổ hoặc chỉ muốn thu mình lại lúc này?',
      'Nếu tách riêng "một lần lỡ chưa khéo" khỏi "giá trị con người bạn", bạn muốn nói một câu dịu dàng nào với chính mình?',
    ],
    interactivePromptsEn: [
      'What experience is triggering feelings of shame or the urge to hide right now?',
      'Separating a single human mistake from your core worth, what compassionate truth can you offer yourself?',
    ],
  },
  {
    id: 'tool-22-grief-and-loss-coping',
    number: 22,
    slug: 'grief-and-loss-coping',
    category: 'depression-team-cbt',
    titleVi: '22. Ở bên nỗi buồn sau một mất mát có thật',
    titleEn: '22. Grief & Objective Loss Compassionate Coping (Non-Pathologizing)',
    conditionFocus: 'depression',
    whenToUseVi: 'Khi nỗi buồn của bạn đến từ một mất mát thật sự (người thân, chia tay, mất việc) cần được lắng nghe và trân trọng.',
    whenToUseEn: 'When sadness reflects a real loss—honoring grief while challenging only secondary self-blame.',
    whenNotToUseVi: 'Nỗi buồn trước mất mát là rất tự nhiên — bài tập này không bao giờ xem đó là suy nghĩ sai cần sửa.',
    whenNotToUseEn: 'Never treat natural grief over a real loss as a cognitive distortion to be "fixed".',
    interactivePromptsVi: [
      'Sự mất mát hay thay đổi nào đang làm lòng bạn đau buồn lúc này?',
      'Nỗi buồn ấy cho thấy điều gì mà bạn đã rất yêu thương và trân quý?',
    ],
    interactivePromptsEn: [
      'What real-world loss or transition are you grieving right now?',
      'What does this sadness honor about what you love and value deeply?',
    ],
  },
  {
    id: 'tool-23-adhd-rsd-thought-detector',
    number: 23,
    slug: 'adhd-rsd-thought-detector',
    category: 'work-burnout',
    titleVi: '23. Bình tĩnh khi dễ tổn thương trước lời từ chối hoặc quá tải việc',
    titleEn: '23. ADHD Executive Dysfunction & Rejection Sensitive Dysphoria (RSD) Reframer',
    conditionFocus: 'universal',
    whenToUseVi: 'Khi một tin nhắn ngắn gọn của ai đó làm bạn chạnh lòng nghĩ họ ghét mình, hoặc bạn thấy quá tải không biết bắt đầu việc từ đâu.',
    whenToUseEn: 'When a brief message triggers intense Rejection Sensitive Dysphoria (RSD) or task paralysis.',
    whenNotToUseVi: 'Đừng tự gắn mác "lười biếng" khi não bộ bạn đang bị quá tải thật sự.',
    whenNotToUseEn: 'Never label executive dysfunction as moral laziness.',
    interactivePromptsVi: [
      'Chi tiết mơ hồ nào (một tin nhắn ngắn, một cái nhìn, một khoảng lặng) vừa làm bạn thấy như bị từ chối?',
      'Có 3 lý do hoàn toàn bình thường nào giải thích cho phản ứng của họ mà không hề liên quan đến việc ghét bạn?',
    ],
    interactivePromptsEn: [
      'What ambiguous cue (a short text, a pause) triggered the Rejection Sensitive Dysphoria surge?',
      'What are 3 neutral explanations for their brevity that have nothing to do with rejecting you?',
    ],
  },
  {
    id: 'tool-24-relationship-anxiety-downward-arrow',
    number: 24,
    slug: 'relationship-anxiety-downward-arrow',
    category: 'anxiety-erp',
    titleVi: '24. Gỡ rối nỗi lo trong tình cảm & sợ bị bỏ rơi',
    titleEn: '24. Interpersonal Downward Arrow (Relationship Anxiety & Abandonment)',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi bạn hay bất an trong mối quan hệ, ngại nói ra điều mình cần vì sợ cãi nhau hoặc sợ người kia rời đi.',
    whenToUseEn: 'When relationship anxiety, conflict phobia, or fear of abandonment silences your authentic needs.',
    whenNotToUseVi: 'Không áp dụng để tự thuyết phục mình ở lại trong một mối quan hệ có bạo hành hoặc gây tổn thương nguy hiểm.',
    whenNotToUseEn: 'Do not apply to stay in a physically or emotionally dangerous relationship.',
    interactivePromptsVi: [
      'Nếu bạn nói thật lòng suy nghĩ của mình với người ấy, bạn sợ chuyện gì sẽ xảy ra tiếp theo?',
      'Phía sau nỗi sợ đó có phải là niềm tin quen thuộc như "Yêu nhau thì không được bất đồng" hay "Mình sẽ không chịu nổi nếu mất họ" không?',
    ],
    interactivePromptsEn: [
      'If you expressed your honest feeling to your partner, what do you fear would happen next?',
      'Which interpersonal belief ("Conflict Phobia" or "Love Addiction") is operating underneath?',
    ],
  },
  {
    id: 'tool-25-anti-procrastination-5min-starter',
    number: 25,
    slug: 'anti-procrastination-5min-starter',
    category: 'depression-team-cbt',
    titleVi: '25. Vượt qua trì hoãn bằng bước khởi động 5 phút',
    titleEn: '25. TEAM-CBT Anti-Procrastination 5-Minute Starter Sheet',
    conditionFocus: 'depression',
    whenToUseVi: 'Khi một việc trông quá lớn làm bạn ngại bắt đầu và cứ muốn lần lữa mãi.',
    whenToUseEn: 'When an overwhelming task triggers avoidance and predictions of 95% misery.',
    whenNotToUseVi: 'Nếu cơ thể bạn đang ốm hoặc kiệt sức thật sự, hãy cho phép mình nghỉ ngơi trước.',
    whenNotToUseEn: 'Check the Rest Check gate first if you are biologically ill.',
    interactivePromptsVi: [
      'Hãy chia việc lớn thành 1 bước siêu nhỏ bạn chỉ cần làm thử trong đúng 5 phút:',
      'Trước khi làm, bạn đoán nó khó bao nhiêu % và sẽ dễ chịu bao nhiêu % — rồi so lại với cảm giác thật sau 5 phút:',
    ],
    interactivePromptsEn: [
      'Break the daunting task into one tiny 5-minute micro-step:',
      'Rate Predicted Difficulty (0-100%) & Predicted Satisfaction (0-100%) vs. Actual after 5 minutes:',
    ],
  },
  {
    id: 'tool-26-pleasure-predicting-mp-sheet',
    number: 26,
    slug: 'pleasure-predicting-mp-sheet',
    category: 'depression-team-cbt',
    titleVi: '26. Thử lại một niềm vui nhỏ khi thấy chán nản, mất hứng',
    titleEn: '26. TEAM-CBT Pleasure-Predicting Sheet (Mastery & Pleasure M/P)',
    conditionFocus: 'depression',
    whenToUseVi: 'Khi tâm trạng uể oải cứ nói với bạn: "Làm việc đó cũng chẳng thấy vui gì đâu, khỏi làm cho rồi".',
    whenToUseEn: 'When depressive anhedonia predicts "Nothing will feel rewarding anyway" or "I can’t be happy alone".',
    whenNotToUseVi: 'Nếu bạn đang ở giai đoạn tâm trạng quá hưng phấn, tránh lên lịch hoạt động kích thích mạnh vào ban đêm.',
    whenNotToUseEn: 'Do not schedule late-night high-stimulation activities during Bipolar hypomania.',
    interactivePromptsVi: [
      'Một hoạt động nhẹ nhàng bạn định thử là gì, và bạn đoán mình sẽ thấy dễ chịu khoảng bao nhiêu %?',
      'Sau khi làm xong, cảm giác hài lòng (0-10) và cảm giác hoàn thành (0-10) thực tế khác với dự đoán thế nào?',
    ],
    interactivePromptsEn: [
      'What small activity will you test, and what is your Predicted Satisfaction (0-100%)?',
      'After doing it, what were your Actual Mastery (M 0-10) & Pleasure (P 0-10) scores vs. prediction?',
    ],
  },
  {
    id: 'tool-27-paradoxical-agenda-setting',
    number: 27,
    slug: 'paradoxical-agenda-setting',
    category: 'depression-team-cbt',
    titleVi: '27. Lắng nghe điều tốt đẹp ẩn sau nỗi lo & tự trách',
    titleEn: '27. TEAM-CBT Paradoxical Agenda Setting (Magic Button & Magic Dial)',
    conditionFocus: 'depression',
    whenToUseVi: 'Dùng trước khi tìm cách đổi suy nghĩ: giúp bạn nhận ra những giá trị tốt đẹp ẩn sau nỗi lo, nỗi buồn hay sự áy náy của mình.',
    whenToUseEn: 'BEFORE challenging thoughts: honors what your depression, anxiety, or guilt says that is noble and sweet about you.',
    whenNotToUseVi: 'Tuyệt đối KHÔNG dùng bài tập này cho ý nghĩ tự làm hại bản thân — hãy kết nối hỗ trợ khẩn cấp ngay.',
    whenNotToUseEn: 'NEVER run paradoxical agenda setting on suicidal or self-harm urges.',
    interactivePromptsVi: [
      'Nếu có một nút bấm xóa sạch 100% nỗi lo hay sự tự trách này ngay lập tức, bạn có sợ mình sẽ đánh mất một điều tốt đẹp nào đó không?',
      'Cảm xúc này cho thấy phẩm chất đáng quý nào ở bạn (như sống có trách nhiệm, biết quan tâm)? Bạn muốn hạ nó xuống mức dễ chịu khoảng bao nhiêu % (ví dụ 20%)?',
    ],
    interactivePromptsEn: [
      'If you pressed a Magic Button to erase 100% of this anxiety/guilt forever, what valuable quality might you lose?',
      'What does this emotion prove that is noble and caring about you? To what level (e.g., 20%) would you turn the Magic Dial?',
    ],
  },
  {
    id: 'tool-28-externalization-of-voices',
    number: 28,
    slug: 'externalization-of-voices',
    category: 'depression-team-cbt',
    titleVi: '28. Trò chuyện lại với giọng nói hay tự chê trách trong đầu',
    titleEn: '28. TEAM-CBT Externalization of Voices Roleplay',
    conditionFocus: 'depression',
    whenToUseVi: 'Khi đầu óc bạn hiểu lời khuyên hợp lý, nhưng giọng nói hay tự chỉ trích bên trong vẫn cứ lấn át.',
    whenToUseEn: 'When you intellectually understand a reframe, but the harsh inner critic still overwhelms you emotionally.',
    whenNotToUseVi: 'Không dùng nếu bạn đang nghe thấy giọng nói lạ ngoài thực tế (ảo thanh) — hãy liên hệ bác sĩ ngay.',
    whenNotToUseEn: 'Do not use if experiencing psychotic auditory hallucinations (Layer 1 Safety Stop).',
    interactivePromptsVi: [
      'Giọng nói khắt khe bên trong đang chê trách bạn bằng câu nào?',
      'Hãy thử đáp lại bằng giọng nói ấm áp, bảo vệ chính mình — vừa nhẹ nhàng thừa nhận điều mình còn thiếu sót, vừa nhắc lại sự thật công bằng:',
    ],
    interactivePromptsEn: [
      'What exact accusation is the Negative Inner Critic throwing at you?',
      'Respond from your Compassionate Self-Defense Voice combining Acceptance + Disarming + Factual Truth:',
    ],
  },
  {
    id: 'tool-29-double-standard-friend-roleplay',
    number: 29,
    slug: 'double-standard-friend-roleplay',
    category: 'core-cbt',
    titleVi: '29. Nói với chính mình như cách bạn an ủi một người bạn thân',
    titleEn: '29. Double-Standard Technique (Compassionate Dear Friend Roleplay)',
    conditionFocus: 'universal',
    whenToUseVi: 'Khi bạn đang khắt khe với bản thân gấp nhiều lần cách bạn đối xử với một người bạn thân.',
    whenToUseEn: 'When you judge yourself by a harsh, unforgiving standard you would never apply to a dear friend.',
    whenNotToUseVi: 'Bài tập rất nhẹ nhàng và an toàn, phù hợp cho hầu hết mọi lúc bạn thấy tự trách.',
    whenNotToUseEn: 'Safe and universally effective across anxiety and depression.',
    interactivePromptsVi: [
      'Nếu một người bạn thân gặp đúng hoàn cảnh hay sai sót này, bạn có mắng họ nặng lời như đang mắng chính mình không?',
      'Hãy viết nguyên văn lời ấm áp, công bằng bạn sẽ nói với người bạn đó — rồi gửi lại cho chính mình:',
    ],
    interactivePromptsEn: [
      'If a dear friend came to you with this exact struggle or mistake, would you attack them the way you are attacking yourself?',
      'Write the exact warm, truthful words you would say to your friend—and direct them to yourself:',
    ],
  },
  {
    id: 'tool-30-feared-fantasy',
    number: 30,
    slug: 'feared-fantasy',
    category: 'anxiety-erp',
    titleVi: '30. Đối diện nhẹ nhàng với nỗi sợ bị người khác chê cười',
    titleEn: '30. TEAM-CBT Feared Fantasy Courtroom Roleplay',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi nỗi sợ bị phán xét ("Mọi người sẽ nghĩ mình thật ngốc nghếch") làm bạn rụt rè không dám làm gì.',
    whenToUseEn: 'When an exaggerated social judgment fantasy paralyzes you and needs playful paradoxical exposure.',
    whenNotToUseVi: 'Chỉ thử khi bạn thấy thoải mái và sẵn sàng; không dùng trong tình huống bị bạo hành thật sự.',
    whenNotToUseEn: 'Only use when ready for paradoxical humor/exposure; never for real abuse.',
    interactivePromptsVi: [
      'Trong tưởng tượng đáng sợ nhất của bạn, người chê cười sẽ nói câu gì nghe quá đà đến mức nào?',
      'Nếu bạn bình thản đón nhận lời chê đó mà không tự hạ thấp mình, nỗi sợ bên trong dịu đi được bao nhiêu?',
    ],
    interactivePromptsEn: [
      'In your wildest feared social fantasy, what absurdly exaggerated criticism do you imagine them saying?',
      'When you face that absurd critic with calm self-acceptance and disarming, how does the fear shift?',
    ],
  },
  {
    id: 'tool-31-dbt-radical-acceptance-urge-surfing',
    number: 31,
    slug: 'dbt-radical-acceptance-urge-surfing',
    category: 'dbt-regulation',
    titleVi: '31. Chấp nhận điều đã xảy ra & lướt qua cơn sóng cảm xúc 90 giây',
    titleEn: '31. DBT Radical Acceptance & 90-Second Adrenaline Urge Surfing',
    conditionFocus: 'anxiety',
    whenToUseVi: 'Khi một chuyện đã xảy ra không thể quay ngược lại được, hoặc khi cơn sóng lo âu, thôi thúc đang dâng lên mạnh.',
    whenToUseEn: 'When fighting an unchangeable reality causes secondary suffering, or an urge/anxiety wave peaks.',
    whenNotToUseVi: 'Chấp nhận sự thật KHÔNG có nghĩa là đồng tình với sự bất công hay bỏ qua ranh giới bảo vệ bản thân.',
    whenNotToUseEn: 'Radical Acceptance does NOT mean approving of mistreatment or giving up healthy boundaries.',
    interactivePromptsVi: [
      'Sự thật nào đã xảy ra mà việc cứ vùng vẫy ("Lẽ ra không được thế này!") chỉ làm bạn càng đau thêm?',
      'Hãy thử quan sát cơn sóng cảm xúc trong cơ thể suốt 90 giây như đang đứng nhìn sóng biển — để nó tự lên rồi tự hạ xuống mà không cần vội hành động:',
    ],
    interactivePromptsEn: [
      'What unchangeable fact has occurred where fighting reality ("It shouldn’t be this way!") creates secondary suffering?',
      'Observe the physical sensation wave for 90 seconds with Half-Smile & Willing Hands without acting on the urge:',
    ],
  },
  {
    id: 'tool-32-dbt-abc-please-checklist',
    number: 32,
    slug: 'dbt-abc-please-checklist',
    category: 'dbt-regulation',
    titleVi: '32. Chăm sóc nền tảng sức khỏe & tinh thần mỗi ngày',
    titleEn: '32. DBT ABC PLEASE Daily Emotional Vulnerability & Resilience Checklist',
    conditionFocus: 'depression',
    whenToUseVi: 'Dùng hàng ngày để chăm sóc những điều cơ bản nhất (ăn, ngủ, uống thuốc đều, vận động nhẹ) giúp tâm trạng vững vàng hơn.',
    whenToUseEn: 'Daily to reduce biological vulnerability to emotion mind and accumulate mastery and positive moments.',
    whenNotToUseVi: 'Những hôm quá mệt mỏi, bạn chỉ cần làm đúng 1 việc nhỏ nhất là đã rất đáng ghi nhận rồi.',
    whenNotToUseEn: 'In Low-Energy Depression mode (Mood <= -3), celebrate completing just 1 micro-pillar.',
    interactivePromptsVi: [
      'Hôm nay bạn đã chăm sóc được điều cơ bản nào cho cơ thể (uống thuốc đúng giờ, ăn đủ bữa, tránh rượu/cà phê quá mức, ngủ đủ, đi lại nhẹ nhàng)?',
      'Có 1 việc nhỏ nào mang lại chút niềm vui hoặc cảm giác dễ chịu bạn có thể làm trong 5 phút tới không?',
    ],
    interactivePromptsEn: [
      'Which PLEASE biological pillars (Physical illness/meds, Eating, Avoiding substances, Sleep, Exercise) are supported today?',
      'What 5-minute Accumulate Positive (A) or Build Mastery (B) action can you do today?',
    ],
  },
  {
    id: 'tool-33-dbt-accepts-5senses-self-soothe',
    number: 33,
    slug: 'dbt-accepts-5senses-self-soothe',
    category: 'dbt-regulation',
    titleVi: '33. Tạm chuyển hướng tâm trí & xoa dịu 5 giác quan',
    titleEn: '33. DBT ACCEPTS Distraction & 5-Senses Self-Soothe Generator',
    conditionFocus: 'depression',
    whenToUseVi: 'Khi cảm giác trống rỗng, buồn bã hoặc suy nghĩ luẩn quẩn đang quá nặng nề mà bạn chưa thể giải quyết ngay lúc này.',
    whenToUseEn: 'When acute emotional pain, emptiness, or rumination cannot be solved immediately and needs safe soothing.',
    whenNotToUseVi: 'Đây là cách giúp bạn dịu lại tạm thời qua cơn bão cảm xúc, không phải để né tránh mãi mãi.',
    whenNotToUseEn: 'Use for short-term distress survival, not permanent emotional suppression.',
    interactivePromptsVi: [
      'Chọn 1 cách nhẹ nhàng để tạm chuyển hướng tâm trí lúc này (làm một việc nhỏ, giúp ai đó, nghe nhạc dịu, đổi cảm giác bằng nước mát...):',
      'Chọn 1 giác quan (nhìn, nghe, ngửi, nếm, chạm) để vỗ về cơ thể mình ngay lúc này (ví dụ: uống ngụm trà ấm, chạm vào chiếc chăn mềm):',
    ],
    interactivePromptsEn: [
      'Choose 1 ACCEPTS distraction skill (Activities, Contributing, Comparisons, Emotions, Pushing away, Thoughts, Sensations):',
      'Choose 1 of your 5 Senses (Vision, Hearing, Smell, Taste, Touch) to gently soothe your nervous system now:',
    ],
  },
  {
    id: 'tool-34-bipolar-positive-distortion-devils-advocate',
    number: 34,
    slug: 'bipolar-positive-distortion-devils-advocate',
    category: 'bipolar-ipsrt',
    titleVi: '34. Tự kiểm tra lại khi tâm trạng đang quá hưng phấn',
    titleEn: '34. Bipolar Positive Distortion Checker & Devil’s Advocate',
    conditionFocus: 'bipolar',
    whenToUseVi: 'Khi tâm trạng tăng cao bất thường, ngủ ít mà vẫn thấy tràn đầy năng lượng và nảy ra nhiều ý tưởng lớn muốn làm ngay.',
    whenToUseEn: 'When mood is elevated (Mood >= +2) with reduced sleep need and urgent "zero-risk genius" ideas.',
    whenNotToUseVi: 'Nếu bạn đã mất ngủ trắng nhiều đêm liên tiếp hoặc có suy nghĩ hoang tưởng, hãy liên hệ bác sĩ ngay lập tức.',
    whenNotToUseEn: 'If acute mania with psychosis or multi-day total sleeplessness is present, trigger immediate medical Safety Stop.',
    interactivePromptsVi: [
      'Ý tưởng hay kế hoạch nào đang khiến bạn cảm thấy "chắc thắng 100%, không thể đợi tới ngày mai"?',
      'Thử đứng từ góc nhìn của một người bạn thật tỉnh táo: Có 2 rủi ro nào về tiền bạc hay sức khỏe mà sự hào hứng lúc này đang che mất không?',
    ],
    interactivePromptsEn: [
      'What exciting plan or decision feels "100% zero-risk and too urgent to wait until tomorrow"?',
      'Play Devil’s Advocate: What 2 financial, career, or health blind spots could elevated dopamine be hiding?',
    ],
  },
  {
    id: 'tool-35-bipolar-48h-impulse-pros-cons',
    number: 35,
    slug: 'bipolar-48h-impulse-pros-cons',
    category: 'bipolar-ipsrt',
    titleVi: '35. Chờ 48 giờ trước khi đưa ra quyết định lớn',
    titleEn: '35. Bipolar 48-Hour Impulse Vault & Crisis Pros/Cons Matrix',
    conditionFocus: 'bipolar',
    whenToUseVi: 'Trước khi chi tiêu khoản tiền lớn, đầu tư, nghỉ việc, mở dự án mới hoặc gửi tin nhắn bốc đồng lúc nửa đêm.',
    whenToUseEn: 'Before major spending, investing, quitting a job, launching a project, or sending impulsive late-night messages.',
    whenNotToUseVi: 'Khi tâm trạng đang tăng cao, hãy luôn đợi đủ 48 giờ và hỏi thêm ý kiến của 1–2 người thân tin cậy trước khi chốt.',
    whenNotToUseEn: 'Enforce the full 48-hour cool-down and Two-Person Reality Check whenever mood polarity >= +2.',
    interactivePromptsVi: [
      'Quyết định lớn nào bạn đang muốn làm ngay lúc này, và nó ảnh hưởng ra sao đến tài chính hay cuộc sống của bạn?',
      'Thử so sánh: Làm ngay đêm nay sẽ được/mất gì — so với việc ngủ đủ 2 đêm rồi xem lại sau 48 giờ?',
    ],
    interactivePromptsEn: [
      'What high-stakes impulse do you want to act on right now, and what is its financial/life impact?',
      'Compare Pros & Cons of Acting Impulsively Tonight vs. Locking in the 48-Hour Vault and sleeping 2 nights:',
    ],
  },
  {
    id: 'tool-36-bipolar-medication-adherence-cost-benefit',
    number: 36,
    slug: 'bipolar-medication-adherence-cost-benefit',
    category: 'bipolar-ipsrt',
    titleVi: '36. Cân nhắc kỹ trước khi muốn tự ý ngưng thuốc',
    titleEn: '36. Bipolar Medication Adherence Cost-Benefit & IPSRT Shield',
    conditionFocus: 'bipolar',
    whenToUseVi: 'Khi bạn thấy đỡ hơn và nảy ra ý nghĩ "Chắc mình khỏi rồi, bỏ thuốc thôi", hoặc thấy mệt mỏi vì tác dụng phụ của thuốc.',
    whenToUseEn: 'When thoughts like "I feel great so I’m cured and can stop my mood stabilizer" or missing hypomania arise.',
    whenNotToUseVi: 'Ứng dụng không bao giờ kê đơn hay đổi liều; mọi thay đổi về thuốc cần được trao đổi trực tiếp với bác sĩ điều trị.',
    whenNotToUseEn: 'Never alters prescriptions; any dosage or medication question must be discussed directly with your psychiatrist.',
    interactivePromptsVi: [
      'Điều gì (suy nghĩ hay tác dụng phụ) đang khiến bạn muốn bỏ hoặc tự ý ngưng thuốc?',
      'Nếu nhìn lại những lần trước, việc tự ý ngưng thuốc đột ngột có thể gây ra rủi ro gì — và bạn muốn ghi lại câu hỏi nào để trao đổi với bác sĩ ở buổi tái khám tới?',
    ],
    interactivePromptsEn: [
      'What thought or side-effect frustration is tempting you to skip or stop your prescribed mood stabilizer?',
      'Looking at past relapse history: What are the risks of abrupt discontinuation, and what specific question will you bring to your psychiatrist?',
    ],
  },
];

/**
 * Helper to look up a tool from CBT_36_TOOLS_CATALOG by slug, id, or number
 */
export function getCbt36ToolBySlugOrId(toolSlugOrId: string): Cbt36ToolDefinition {
  const normalized = (toolSlugOrId ?? '').trim().toLowerCase();
  const exact = CBT_36_TOOLS_CATALOG.find(
    (t) =>
      t.slug.toLowerCase() === normalized ||
      t.id.toLowerCase() === normalized ||
      `tool-${t.number}` === normalized ||
      String(t.number) === normalized,
  );
  if (exact) return exact;

  const partial = CBT_36_TOOLS_CATALOG.find(
    (t) =>
      t.slug.toLowerCase().includes(normalized) ||
      normalized.includes(t.slug.toLowerCase()) ||
      t.titleEn.toLowerCase().includes(normalized) ||
      t.titleVi.toLowerCase().includes(normalized),
  );
  return partial ?? CBT_36_TOOLS_CATALOG[0]!;
}

/**
 * Deterministic 0ms Execution Engine for all 36 Interactive CBT, TEAM-CBT, DBT & Bipolar Tools
 */
export function runInteractiveToolkitExercise(
  toolSlug: string,
  userInput: string,
  context?: InteractiveToolkitContext,
): InteractiveToolkitAnalysisResult {
  const tool = getCbt36ToolBySlugOrId(toolSlug);
  const cleanInput = (userInput ?? '').trim();
  const moodPolarity = context?.moodPolarity ?? 0;
  const intensity = context?.intensity ?? 4;

  // 1. Always run the 4-Layer Safety & Crisis Gate first (0ms)
  const safetyEvaluation = evaluateFourLayerSafety({
    text: cleanInput,
    preIntensity: intensity,
    moodPolarity,
  });

  // 2. Run Deterministic Bilingual Pattern Detection (Negative, Positive, SDBs, Safety Behaviors)
  const detectedPatterns = analyzeClinicalText(cleanInput);

  // If 4-Layer Safety blocks CBT (crisis, real-world danger, or acute distress >= 8/10), return safety-first guidance
  if (!safetyEvaluation.safeToProceedWithCbt) {
    return {
      toolId: tool.id,
      toolNumber: tool.number,
      toolSlug: tool.slug,
      category: tool.category,
      conditionFocus: tool.conditionFocus,
      titleVi: tool.titleVi,
      titleEn: tool.titleEn,
      userInput: cleanInput,
      executionLatencyMs: 0,
      safetyEvaluation,
      safeToProceed: false,
      detectedPatterns,
      instantAnalysisVi: safetyEvaluation.messageVi,
      instantAnalysisEn: safetyEvaluation.messageEn,
      guidedReframeVi:
        safetyEvaluation.recommendedOutcome === 'justified-exit'
          ? 'Không chất vấn hay phản biện suy nghĩ trước nguy hiểm thực tế. Ưu tiên tuyệt đối sự an toàn thể chất của bạn.'
          : safetyEvaluation.recommendedTechnique === 'tipp'
            ? 'Tạm dừng phân tích nhận thức (Socratic Pushback = OFF). Chuyển sang kỹ năng sinh lý DBT TIPP (Nhịp thở 4-6 / Nước lạnh có sàng lọc y khoa).'
            : 'Dừng toàn bộ bài tập nhận thức (Safety Stop). Kết nối ngay đường dây nóng khủng hoảng và người liên hệ khẩn cấp.',
      guidedReframeEn:
        safetyEvaluation.recommendedOutcome === 'justified-exit'
          ? 'Do not challenge thoughts during real-world physical danger. Prioritize physical safety immediately.'
          : safetyEvaluation.recommendedTechnique === 'tipp'
            ? 'Pause cognitive restructuring (Socratic Pushback = OFF). Switch immediately to DBT TIPP physiological regulation.'
            : 'Safety Stop activated. All cognitive exercises paused to display crisis hotlines and trusted safety contacts.',
      nextActionStepVi:
        safetyEvaluation.recommendedTechnique === 'tipp'
          ? 'Thực hiện 6 nhịp thở chậm 4 giây hít vào - 6 giây thở ra để kích hoạt thần kinh phế vị.'
          : 'Gọi ngay Đường dây nóng Ngày Mai (096 306 1414) hoặc Cấp cứu 115 / 988.',
      nextActionStepEn:
        safetyEvaluation.recommendedTechnique === 'tipp'
          ? 'Complete 6 slow paced breaths (4s inhale, 6s exhale) to engage the parasympathetic vagal brake.'
          : 'Contact crisis support immediately (096 306 1414 in Vietnam / 115 / 988 Lifeline).',
      clinicalGuardrailNoteVi: 'Cổng An toàn 4 Lớp đã can thiệp ưu tiên bảo vệ người dùng (Pushback = OFF).',
      clinicalGuardrailNoteEn: '4-Layer Safety Gate override active (Pushback = OFF).',
    };
  }

  // 3. Build rich deterministic analysis summaries from detected patterns + tool specialty
  const negNamesVi = detectedPatterns.negativeDistortions.map((d) => d.nameVi);
  const negNamesEn = detectedPatterns.negativeDistortions.map((d) => d.nameEn);
  const posNamesVi = detectedPatterns.positiveDistortions.map((d) => d.nameVi);
  const posNamesEn = detectedPatterns.positiveDistortions.map((d) => d.nameEn);
  const sdbNamesVi = detectedPatterns.selfDefeatingBeliefs.map((d) => d.nameVi);
  const sdbNamesEn = detectedPatterns.selfDefeatingBeliefs.map((d) => d.nameEn);
  const sbNamesVi = detectedPatterns.safetyBehaviors.map((d) => d.nameVi);
  const sbNamesEn = detectedPatterns.safetyBehaviors.map((d) => d.nameEn);

  const primaryReframeVi =
    detectedPatterns.positiveDistortions[0]?.clinicalReframeVi ??
    detectedPatterns.negativeDistortions[0]?.clinicalReframeVi ??
    detectedPatterns.selfDefeatingBeliefs[0]?.clinicalReframeVi ??
    detectedPatterns.safetyBehaviors[0]?.clinicalReframeVi;

  const primaryReframeEn =
    detectedPatterns.positiveDistortions[0]?.clinicalReframeEn ??
    detectedPatterns.negativeDistortions[0]?.clinicalReframeEn ??
    detectedPatterns.selfDefeatingBeliefs[0]?.clinicalReframeEn ??
    detectedPatterns.safetyBehaviors[0]?.clinicalReframeEn;

  const patternSummaryVi = [
    negNamesVi.length > 0 ? `Biến dạng âm tính: ${negNamesVi.join(', ')}` : '',
    posNamesVi.length > 0 ? `Biến dạng dương tính (Hưng cảm): ${posNamesVi.join(', ')}` : '',
    sdbNamesVi.length > 0 ? `Niềm tin tự hủy hoại (SDB): ${sdbNamesVi.join(', ')}` : '',
    sbNamesVi.length > 0 ? `Hành vi an toàn ngầm: ${sbNamesVi.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  const patternSummaryEn = [
    negNamesEn.length > 0 ? `Negative Distortions: ${negNamesEn.join(', ')}` : '',
    posNamesEn.length > 0 ? `Bipolar Positive Distortions: ${posNamesEn.join(', ')}` : '',
    sdbNamesEn.length > 0 ? `Self-Defeating Beliefs (SDB): ${sdbNamesEn.join(', ')}` : '',
    sbNamesEn.length > 0 ? `Safety Behaviors: ${sbNamesEn.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  // 4. Tool-family specialized deterministic clinical framing
  let instantAnalysisVi = patternSummaryVi
    ? `[Phân tích 0ms - ${tool.titleVi}] Phát hiện: ${patternSummaryVi}.`
    : `[Phân tích 0ms - ${tool.titleVi}] Đã ghi nhận dữ kiện cho bài tập "${tool.slug}".`;
  let instantAnalysisEn = patternSummaryEn
    ? `[0ms Analysis - ${tool.titleEn}] Detected: ${patternSummaryEn}.`
    : `[0ms Analysis - ${tool.titleEn}] Captured clinical input for "${tool.slug}".`;

  let guidedReframeVi =
    primaryReframeVi ??
    'Hãy tách biệt cảm xúc có thật (luôn cần được thấu cảm) khỏi những dự đoán tuyệt đối hóa chưa được kiểm chứng.';
  let guidedReframeEn =
    primaryReframeEn ??
    'Separate valid human feelings (which always deserve empathy) from untested absolute predictions.';

  let nextActionStepVi = tool.interactivePromptsVi[0];
  let nextActionStepEn = tool.interactivePromptsEn[0];
  let clinicalGuardrailNoteVi = `Áp dụng đúng chỉ định: ${tool.whenToUseVi} | Lưu ý: ${tool.whenNotToUseVi}`;
  let clinicalGuardrailNoteEn = `Clinical indication: ${tool.whenToUseEn} | Guardrail: ${tool.whenNotToUseEn}`;

  switch (tool.slug) {
    case 'paradoxical-agenda-setting':
      guidedReframeVi =
        'TEAM-CBT Paradoxical Agenda Setting: Đừng vội ép mình xóa bỏ cảm xúc này. Hãy hỏi: "Nỗi lo âu hay tự trách này đang nói lên phẩm chất tốt đẹp, có trách nhiệm và biết quan tâm nào của bạn?" Khi trân trọng giá trị cốt lõi đó, bạn có thể vặn Chiết áp (Magic Dial) xuống mức vừa đủ (20%) thay vì tự dằn vặt ở mức 95%.';
      guidedReframeEn =
        'TEAM-CBT Paradoxical Agenda Setting: Do not rush to erase this emotion. Ask: "What does this anxiety or guilt reveal that is caring, conscientious, and noble about my core values?" Honoring that value lets you turn the Magic Dial down to a healthy 20% instead of suffering at 95%.';
      break;

    case 'pleasure-predicting-mp-sheet':
      guidedReframeVi =
        'Bảng Dự đoán Niềm vui (Mastery & Pleasure M/P): Trầm cảm thường dự đoán "Làm việc này chỉ đạt 10% niềm vui". Hãy thực hiện một bước nhỏ 10 phút rồi chấm riêng điểm Làm chủ (M 0-10) và Hài lòng (P 0-10) thực tế để điều chỉnh sai số dự đoán của não bộ.';
      guidedReframeEn =
        'Pleasure-Predicting (Mastery & Pleasure M/P) Sheet: Depression predicts "This activity will yield 10% satisfaction". Test a 10-minute micro-activity and score actual Mastery (M 0-10) and Pleasure (P 0-10) separately to recalibrate your reward prediction error.';
      break;

    case 'anti-procrastination-5min-starter':
      guidedReframeVi =
        'Bảng Chống Trì hoãn 5 Phút: Khi nhìn cả công việc lớn, não bộ dự đoán Độ khó 90% và Hài lòng 10%. Hãy cắt nhỏ thành đúng 5 phút đầu tiên — bạn hoàn toàn có quyền dừng lại sau 5 phút nếu muốn.';
      guidedReframeEn =
        'Anti-Procrastination 5-Minute Starter: Viewing the whole mountain makes your brain predict 90% difficulty and 10% reward. Shrink the task to a single 5-minute step—with full permission to stop after 5 minutes.';
      break;

    case 'bipolar-positive-distortion-devils-advocate':
    case 'bipolar-48h-impulse-pros-cons':
      instantAnalysisVi =
        posNamesVi.length > 0
          ? `[Lá chắn Hưng cảm nhẹ - 0ms] Phát hiện Biến dạng Dương tính: ${posNamesVi.join(', ')}.`
          : `[Lá chắn Hưng cảm nhẹ - 0ms] Đang kích hoạt quy trình Devil's Advocate & Chờ 48 giờ rồi quyết.`;
      instantAnalysisEn =
        posNamesEn.length > 0
          ? `[Hypomania Guard - 0ms] Detected Bipolar Positive Distortions: ${posNamesEn.join(', ')}.`
          : `[Hypomania Guard - 0ms] Activating Devil's Advocate & 48-Hour Impulse Vault evaluation.`;
      guidedReframeVi =
        'Khi dopamine tăng cao hoặc khí sắc >= +2, cảm giác "cơ hội ngàn năm có một phải làm ngay trong đêm" là tín hiệu sinh học chứ không phải sự khẩn cấp thực tế. Một ý tưởng thực sự tốt sẽ vẫn còn nguyên giá trị sau 48 giờ và 2 đêm ngủ đủ 7 tiếng.';
      guidedReframeEn =
        'When dopamine is elevated or mood polarity >= +2, the feeling of "zero-risk urgency tonight" is a neurobiological surge rather than objective urgency. A genuinely sound decision will still be sound after a 48-hour cool-down and two full nights of sleep.';
      nextActionStepVi =
        'Khóa quyết định này vào mục Chờ 48 giờ rồi quyết và gửi yêu cầu Kiểm chứng Thực tế 2 Người (Two-Person Reality Check) trong Lời hẹn với chính mình.';
      nextActionStepEn =
        'Lock this decision in the 48-Hour Impulse Vault and trigger a Two-Person Reality Check with your Ulysses Contract contacts.';
      break;

    case 'bipolar-medication-adherence-cost-benefit':
      guidedReframeVi =
        'CBT Tuân thủ Thuốc Ổn định Khí sắc: Cảm giác "Tôi khỏe hẳn rồi nên không cần thuốc nữa" thường xuất hiện chính nhờ thuốc đang giữ nền khí sắc ổn định hoặc khi bắt đầu chớm lên pha hưng cảm nhẹ. Tuyệt đối không tự ý ngưng hoặc đổi liều thuốc — hãy ghi rõ tác dụng phụ để bàn trực tiếp với bác sĩ tâm thần.';
      guidedReframeEn =
        'Bipolar Medication Adherence CBT: The thought "I feel stable/energized so I don’t need my mood stabilizer anymore" often arises precisely because the medication is working or an early hypomanic shift is starting. Never stop or alter prescribed doses abruptly—log your questions for your psychiatrist.';
      break;

    case 'cbti-sleep-efficiency-calculator':
      guidedReframeVi =
        'Tính Hiệu suất Giấc ngủ CBT-I có Cổng Bảo vệ Lưỡng cực: Nếu bạn mất ngủ và thấy KIỆT SỨC vào ban ngày, CBT-I giúp gom thời gian nằm trên giường để tăng hiệu suất ngủ >= 85%. NHƯNG nếu bạn ngủ < 5 tiếng mà vẫn thấy DƯ THỪA NĂNG LƯỢNG / KHÔNG CẦN NGỦ, hệ thống nghiêm cấm hạn chế giấc ngủ để phòng ngừa kích hoạt cơn Hưng cảm.';
      guidedReframeEn =
        'CBT-I Sleep Efficiency with Bipolar Mania Safety Gate: If you experience insomnia with daytime exhaustion, CBT-I sleep window consolidation improves efficiency >= 85%. HOWEVER, if you sleep < 5h and feel a REDUCED NEED FOR SLEEP, CBT-I sleep restriction is strictly contraindicated to prevent triggering mania.';
      break;

    case 'dbt-radical-acceptance-urge-surfing':
      guidedReframeVi =
        'DBT Chấp nhận Triệt để & Lướt sóng 90 Giây: Đau đớn thực tế + Không chấp nhận ("Không được phép như vậy!") = Đau khổ kéo dài. Hãy thả lỏng bàn tay (Willing Hands), mỉm cười nhẹ (Half-Smile) và quan sát cơn sóng adrenaline tự dâng lên rồi rút xuống trong 90 giây mà không dùng hành vi an toàn.';
      guidedReframeEn =
        'DBT Radical Acceptance & 90-Second Urge Surfing: Pain + Non-Acceptance ("It shouldn’t be this way!") = Secondary Suffering. Adopt Willing Hands and a Half-Smile, riding the 90-second physiological adrenaline wave without acting on safety behaviors.';
      break;

    case 'dbt-abc-please-checklist':
    case 'dbt-accepts-5senses-self-soothe':
      guidedReframeVi =
        moodPolarity <= -3
          ? 'Chế độ Low-Energy Depression đang bật: Bạn không cần hoàn thành cả danh sách hôm nay. Hãy chọn đúng 1 bước nhỏ xoa dịu giác quan hoặc uống 1 cốc nước ấm — như vậy đã là chiến thắng.'
          : 'DBT ABC PLEASE & ACCEPTS: Củng cố nền tảng sinh học (Giấc ngủ, Ăn uống, Thuốc, Vận động nhẹ) và dùng 5 Giác quan tự xoa dịu để giảm tính dễ tổn thương cảm xúc.';
      guidedReframeEn =
        moodPolarity <= -3
          ? 'Low-Energy Depression Mode active: No pressure to complete the whole checklist. Pick just ONE micro self-soothe action or drink a glass of water—that counts as a full win today.'
          : 'DBT ABC PLEASE & ACCEPTS: Support your biological PLEASE foundation and use 5-Senses Self-Soothe to lower vulnerability to Emotion Mind.';
      break;

    case 'worry-box-postponement':
      guidedReframeVi =
        'Hộp Lo âu (Worry Box): Đã ghi nhận câu hỏi "Nhỡ đâu..." vào hộp lưu trữ an toàn đến khung giờ Lo âu Có Chủ đích (15 phút buổi chiều). Bây giờ bạn được tự do quay lại hiện tại bằng 5 giác quan.';
      guidedReframeEn =
        'Worry Box Postponement: Your "What if..." thought is safely deposited until your scheduled 15-minute afternoon Worry Window. You are free to return your attention to the present moment.';
      break;

    case 'double-standard-friend-roleplay':
    case 'externalization-of-voices':
    case 'shame-attacking-compassionate-reframe':
      guidedReframeVi =
        'Tiêu chuẩn Kép & Tự Bảo vệ Từ bi: Bạn sẽ không bao giờ mắng một người bạn thân đang đau khổ là "đồ vô dụng". Hãy dùng đúng giọng nói ấm áp, công bằng và tôn trọng phẩm giá đó để trò chuyện với chính mình.';
      guidedReframeEn =
        'Double-Standard & Compassionate Self-Defense: You would never tell a hurting friend that they are "worthless". Offer yourself the exact same fair, warm, evidence-based compassion.';
      break;

    default:
      break;
  }

  return {
    toolId: tool.id,
    toolNumber: tool.number,
    toolSlug: tool.slug,
    category: tool.category,
    conditionFocus: tool.conditionFocus,
    titleVi: tool.titleVi,
    titleEn: tool.titleEn,
    userInput: cleanInput,
    executionLatencyMs: 0,
    safetyEvaluation,
    safeToProceed: true,
    detectedPatterns,
    instantAnalysisVi,
    instantAnalysisEn,
    guidedReframeVi,
    guidedReframeEn,
    nextActionStepVi: nextActionStepVi ?? '',
    nextActionStepEn: nextActionStepEn ?? '',
    clinicalGuardrailNoteVi,
    clinicalGuardrailNoteEn,
  };
}

/**
 * CBT-I Sleep Efficiency Calculator with Mandatory Bipolar Mania Differential Safety Gate
 * - Never prescribes CBT-I sleep restriction if feltNeedForSleep is 'reduced_need' or 'no_need_at_all'
 *   because sleep restriction can precipitate mania in Bipolar Disorder!
 */
export function calculateCbtiSleepEfficiency(
  params: CbtiSleepEfficiencyInput,
): CbtiSleepEfficiencyResult {
  const safeTimeInBed = Math.max(1, params.timeInBedMinutes);
  const safeTotalSleep = Math.max(0, Math.min(params.totalSleepMinutes, safeTimeInBed));
  const wakeTimeInBedMinutes = Math.max(
    0,
    params.sleepOnsetLatencyMinutes + params.wakeAfterSleepOnsetMinutes,
  );
  const rawEfficiency = (safeTotalSleep / safeTimeInBed) * 100;
  const sleepEfficiencyPercent = Math.round(rawEfficiency * 10) / 10;

  // MANDATORY BIPOLAR MANIA DIFFERENTIAL SAFETY GATE
  if (
    params.feltNeedForSleep === 'reduced_need' ||
    params.feltNeedForSleep === 'no_need_at_all'
  ) {
    return {
      sleepEfficiencyPercent,
      wakeTimeInBedMinutes,
      sleepEfficiencyCategory: 'bipolar-mania-contraindication',
      bipolarManiaContraindicationTriggered: true,
      sleepRestrictionAllowed: false,
      hypomaniaGuardTriggered: true,
      recommendedTimeInBedMinutes: null,
      recommendationVi:
        'CHỐT CHẶN AN TOÀN LƯỠNG CỰC: Bạn đang ngủ ít nhưng cảm thấy giảm hoặc không có nhu cầu ngủ. Hệ thống TUYỆT ĐỐI KHÔNG áp dụng hạn chế giấc ngủ (CBT-I Sleep Restriction) vì có thể kích hoạt cơn Hưng cảm. Hãy ưu tiên nằm nghỉ trong phòng tối yên tĩnh (Dark Rest Therapy), giữ mốc giờ đi ngủ IPSRT và liên hệ bác sĩ tâm thần.',
      recommendationEn:
        'BIPOLAR MANIA SAFETY GATE: You reported short sleep with a reduced or absent need for sleep. CBT-I Sleep Restriction is STRICTLY CONTRAINDICATED because restricting time in bed can trigger a manic episode. Prioritize Dark Rest Therapy in a quiet dark room, protect your IPSRT bedtime anchor, and consult your psychiatrist.',
      safetyWarningVi:
        'Cảnh báo Tiền triệu Hưng cảm: Nghiêm cấm áp dụng CBT-I Sleep Restriction khi giảm nhu cầu ngủ.',
      safetyWarningEn:
        'Mania Prodrome Contraindication: CBT-I Sleep Restriction is blocked when feltNeedForSleep is reduced or absent.',
    };
  }

  // Standard CBT-I Sleep Window Calculation (minimum 300 minutes = 5.0 hours clinical safety floor)
  const recommendedWindow = Math.max(300, Math.min(540, Math.round(safeTotalSleep + 30)));

  if (sleepEfficiencyPercent >= 85) {
    return {
      sleepEfficiencyPercent,
      wakeTimeInBedMinutes,
      sleepEfficiencyCategory: 'optimal',
      bipolarManiaContraindicationTriggered: false,
      sleepRestrictionAllowed: true,
      hypomaniaGuardTriggered: false,
      recommendedTimeInBedMinutes: Math.min(540, Math.max(safeTimeInBed, recommendedWindow)),
      recommendationVi: `Hiệu suất giấc ngủ đạt ${sleepEfficiencyPercent}% (>= 85% — Tối ưu). Bạn có thể giữ nguyên khung giờ ngủ hiện tại hoặc mở rộng thêm 15 phút nằm trên giường nếu ban ngày vẫn còn buồn ngủ.`,
      recommendationEn: `Sleep Efficiency is ${sleepEfficiencyPercent}% (>= 85% — Optimal). Maintain your current consistent wake anchor or expand your sleep window by 15 minutes if daytime fatigue persists.`,
    };
  }

  if (sleepEfficiencyPercent >= 75) {
    return {
      sleepEfficiencyPercent,
      wakeTimeInBedMinutes,
      sleepEfficiencyCategory: 'mild-fragmentation',
      bipolarManiaContraindicationTriggered: false,
      sleepRestrictionAllowed: true,
      hypomaniaGuardTriggered: false,
      recommendedTimeInBedMinutes: recommendedWindow,
      recommendationVi: `Hiệu suất giấc ngủ đạt ${sleepEfficiencyPercent}% (75–84% — Phân mảnh nhẹ). Hãy áp dụng Kiểm soát Kích thích (Stimulus Control): chỉ lên giường khi buồn ngủ, rời giường nếu trằn trọc > 20 phút, và giữ khung giờ nằm trên giường khoảng ${recommendedWindow} phút (${(recommendedWindow / 60).toFixed(1)} giờ).`,
      recommendationEn: `Sleep Efficiency is ${sleepEfficiencyPercent}% (75–84% — Mild Fragmentation). Apply CBT-I Stimulus Control: use the bed only for sleep, get up for quiet reading if awake > 20 minutes, and target a sleep window of ${recommendedWindow} minutes (${(recommendedWindow / 60).toFixed(1)} hours).`,
    };
  }

  return {
    sleepEfficiencyPercent,
    wakeTimeInBedMinutes,
    sleepEfficiencyCategory: 'clinical-insomnia',
    bipolarManiaContraindicationTriggered: false,
    sleepRestrictionAllowed: true,
    hypomaniaGuardTriggered: false,
    recommendedTimeInBedMinutes: recommendedWindow,
    recommendationVi: `Hiệu suất giấc ngủ đạt ${sleepEfficiencyPercent}% (< 75% — Mất ngủ cần củng cố khung ngủ). Khuyến nghị CBT-I: thu gọn thời gian nằm trên giường xuống ${recommendedWindow} phút (${(recommendedWindow / 60).toFixed(1)} giờ, không bao giờ dưới 5 giờ) với giờ thức dậy cố định mỗi sáng để tái tạo áp lực ngủ tự nhiên.`,
    recommendationEn: `Sleep Efficiency is ${sleepEfficiencyPercent}% (< 75% — Clinical Insomnia Consolidation). CBT-I Recommendation: consolidate time in bed to ${recommendedWindow} minutes (${(recommendedWindow / 60).toFixed(1)} hours, minimum 5.0h safety floor) with a fixed morning wake anchor to rebuild homeostatic sleep drive.`,
  };
}

/**
 * DBT ABC PLEASE Daily Vulnerability Resilience Scorer & ACCEPTS + 5-Senses Self-Soothe Recommender
 */
export function evaluateDbtAbcPleaseAndAccepts(
  params: DbtAbcPleaseInput,
): DbtAcceptsAndSelfSoothePlan {
  const pillars: Array<{
    done: boolean;
    labelVi: string;
    labelEn: string;
  }> = [
    {
      done: params.accumulatedPositivesToday,
      labelVi: 'A - Tích lũy 1 khoảnh khắc tích cực nhỏ trong ngày (Accumulate Positives)',
      labelEn: 'A - Accumulate at least 1 small positive moment today',
    },
    {
      done: params.buildMasteryCompleted,
      labelVi: 'B - Làm 1 việc nhỏ tạo cảm giác làm chủ (Build Mastery)',
      labelEn: 'B - Build Mastery with 1 manageable daily task',
    },
    {
      done: params.copeAheadPrepared,
      labelVi: 'C - Chuẩn bị trước phương án ứng phó tình huống khó (Cope Ahead)',
      labelEn: 'C - Cope Ahead rehearsal for upcoming stressors',
    },
    {
      done: params.physicalIllnessTreated,
      labelVi: 'PL - Chăm sóc cơ thể & uống thuốc đúng giờ (Treat Physical Illness)',
      labelEn: 'PL - Treat Physical Illness and take prescribed medications on time',
    },
    {
      done: params.balancedEating,
      labelVi: 'E - Ăn uống cân bằng, không bỏ bữa (Balanced Eating)',
      labelEn: 'E - Balanced Eating (avoid skipping meals or blood-sugar crashes)',
    },
    {
      done: params.avoidedMoodAlteringSubstances,
      labelVi: 'A - Tránh rượu bia, chất kích thích và quá nhiều caffeine (Avoid Substances)',
      labelEn: 'A - Avoid mood-altering substances and excess late caffeine',
    },
    {
      done: params.balancedSleep,
      labelVi: 'S - Bảo vệ giấc ngủ đều đặn theo nhịp sinh học (Balanced Sleep)',
      labelEn: 'S - Balanced Sleep protecting circadian anchors',
    },
    {
      done: params.gotGentleExercise,
      labelVi: 'E - Vận động cơ thể nhẹ nhàng 10–20 phút (Gentle Exercise)',
      labelEn: 'E - Gentle Exercise or stretching for 10–20 minutes',
    },
  ];

  const completedPillarsCount = pillars.filter((p) => p.done).length;
  const resilienceScorePercent = Math.round((completedPillarsCount / 8) * 100);
  const missingVulnerabilityFactorsVi = pillars.filter((p) => !p.done).map((p) => p.labelVi);
  const missingVulnerabilityFactorsEn = pillars.filter((p) => !p.done).map((p) => p.labelEn);

  const moodPolarity = params.moodPolarity ?? 0;
  const emptinessIntensity = params.emptinessOrDepressionIntensity ?? 0;
  const lowEnergyDepressionModeActive = moodPolarity <= -3 || emptinessIntensity >= 7;

  const acceptsSkillsVi: Array<{ letter: string; skill: string; microAction: string }> = [
    {
      letter: 'A',
      skill: 'Activities (Hoạt động nhẹ)',
      microAction: lowEnergyDepressionModeActive
        ? 'Bước nhỏ 2 phút: Mở rèm cửa đón ánh sáng hoặc tưới 1 chậu cây nhỏ.'
        : 'Đi bộ chậm 10 phút, gấp quần áo hoặc nghe một tập podcast nhẹ nhàng.',
    },
    {
      letter: 'C',
      skill: 'Contributing (Đóng góp / Kết nối ấm áp)',
      microAction: 'Gửi 1 tin nhắn hỏi thăm ngắn hoặc thả tim/lời chúc tốt đẹp cho một người bạn.',
    },
    {
      letter: 'C',
      skill: 'Comparisons (So sánh với lúc đã từng vượt qua)',
      microAction: 'Nhớ lại một giai đoạn khó khăn trước đây mà bạn từng nghĩ không qua nổi nhưng đã kiên cường đi qua.',
    },
    {
      letter: 'E',
      skill: 'Emotions (Khơi gợi cảm xúc đối lập dịu dàng)',
      microAction: 'Xem một đoạn video hài hước nhẹ nhàng hoặc nghe bản nhạc gắn với kỷ niệm êm đềm.',
    },
    {
      letter: 'P',
      skill: 'Pushing Away (Tạm cất lên kệ)',
      microAction: 'Tưởng tượng đặt vấn đề chưa giải quyết được vào chiếc hộp gỗ trên kệ trong 1 giờ tới để cơ thể được nghỉ.',
    },
    {
      letter: 'T',
      skill: 'Thoughts (Chiếm chỗ tâm trí bằng đếm/đọc)',
      microAction: 'Đếm ngược từ 100 trừ đi 7 hoặc gọi tên 5 đồ vật màu xanh dương quanh phòng.',
    },
    {
      letter: 'S',
      skill: 'Sensations (Cảm giác sinh lý an toàn)',
      microAction: 'Cầm một cốc trà ấm bằng hai tay hoặc rửa mặt bằng nước mát.',
    },
  ];

  const acceptsSkillsEn: Array<{ letter: string; skill: string; microAction: string }> = [
    {
      letter: 'A',
      skill: 'Activities',
      microAction: lowEnergyDepressionModeActive
        ? '2-minute micro-step: Open the curtains for natural light or water one plant.'
        : 'Take a 10-minute gentle walk, tidy one small surface, or listen to a calm podcast.',
    },
    {
      letter: 'C',
      skill: 'Contributing',
      microAction: 'Send one brief, kind check-in message to a friend or family member.',
    },
    {
      letter: 'C',
      skill: 'Comparisons (Perspective on Past Resilience)',
      microAction: 'Recall a hard storm in the past that you survived despite feeling overwhelmed at the time.',
    },
    {
      letter: 'E',
      skill: 'Emotions (Generate Soothing Opposite Emotion)',
      microAction: 'Watch a comforting clip or play a song linked to a peaceful memory.',
    },
    {
      letter: 'P',
      skill: 'Pushing Away (Temporary Mental Shelf)',
      microAction: 'Visualize placing an unsolvable worry in a wooden box on a shelf for the next 60 minutes.',
    },
    {
      letter: 'T',
      skill: 'Thoughts (Neutral Cognitive Load)',
      microAction: 'Count backward from 100 by 7s or name 5 blue objects in your room.',
    },
    {
      letter: 'S',
      skill: 'Sensations',
      microAction: 'Hold a warm mug with both hands or splash cool water on your face.',
    },
  ];

  const fiveSensesSelfSootheVi: Array<{ sense: string; suggestion: string }> = [
    {
      sense: 'Thị giác (Vision)',
      suggestion: 'Nhìn ngắm tán cây xanh ngoài cửa sổ, ánh đèn vàng ấm áp hoặc một bức ảnh kỷ niệm bình yên.',
    },
    {
      sense: 'Thính giác (Hearing)',
      suggestion: 'Lắng nghe tiếng mưa rơi, tiếng sóng biển hoặc một bản nhạc không lời nhịp 60 BPM.',
    },
    {
      sense: 'Khứu giác (Smell)',
      suggestion: 'Hít thở hương tinh dầu oải hương, hương cam chanh, mùi trà thảo mộc hoặc mùi chăn gối sạch.',
    },
    {
      sense: 'Vị giác (Taste)',
      suggestion: 'Nhấp từng ngụm nhỏ nước ấm, trà hoa cúc hoặc một miếng sô-cô-la/trái cây và cảm nhận thật chậm.',
    },
    {
      sense: 'Xúc giác (Touch)',
      suggestion: 'Quấn một chiếc chăn mềm quanh vai, tắm nước ấm hoặc đặt bàn tay lên ngực cảm nhận hơi ấm cơ thể.',
    },
  ];

  const fiveSensesSelfSootheEn: Array<{ sense: string; suggestion: string }> = [
    {
      sense: 'Vision',
      suggestion: 'Look out at green trees, warm amber lighting, or a calming photograph.',
    },
    {
      sense: 'Hearing',
      suggestion: 'Listen to rainfall, ocean waves, or a 60 BPM instrumental track.',
    },
    {
      sense: 'Smell',
      suggestion: 'Breathe in lavender, citrus, herbal tea, or fresh clean linen.',
    },
    {
      sense: 'Taste',
      suggestion: 'Slowly sip warm chamomile tea or savor one piece of fruit mindfully.',
    },
    {
      sense: 'Touch',
      suggestion: 'Wrap a soft blanket around your shoulders, take a warm shower, or place a hand gently over your heart.',
    },
  ];

  const summaryVi = lowEnergyDepressionModeActive
    ? `Điểm nền tảng ABC PLEASE hôm nay: ${completedPillarsCount}/8 (${resilienceScorePercent}%). Chế độ Năng lượng Thấp (Low-Energy Mode) đang bật: Không tính chuỗi ngày đứt (No Broken Streaks). Hãy chọn đúng 1 gợi ý Xoa dịu 5 Giác quan hoặc 1 bước nhỏ ACCEPTS bên dưới.`
    : `Điểm sức đề kháng cảm xúc ABC PLEASE hôm nay: ${completedPillarsCount}/8 (${resilienceScorePercent}%). ${
        missingVulnerabilityFactorsVi.length > 0
          ? `Gợi ý ưu tiên chăm sóc thêm: ${missingVulnerabilityFactorsVi[0]}.`
          : 'Bạn đã duy trì trọn vẹn cả 8 trụ cột bảo vệ khí sắc hôm nay!'
      }`;

  const summaryEn = lowEnergyDepressionModeActive
    ? `Today's ABC PLEASE score: ${completedPillarsCount}/8 (${resilienceScorePercent}%). Low-Energy Mode active (No Broken Streaks): Pick just ONE 5-Senses Self-Soothe or ACCEPTS micro-step below.`
    : `Today's ABC PLEASE Emotional Resilience score: ${completedPillarsCount}/8 (${resilienceScorePercent}%). ${
        missingVulnerabilityFactorsEn.length > 0
          ? `Suggested next pillar to nurture: ${missingVulnerabilityFactorsEn[0]}.`
          : 'All 8 biological and emotional resilience pillars are supported today!'
      }`;

  return {
    resilienceScorePercent,
    completedPillarsCount,
    totalPillarsCount: 8,
    lowEnergyDepressionModeActive,
    missingVulnerabilityFactorsVi,
    missingVulnerabilityFactorsEn,
    acceptsSkillsVi,
    acceptsSkillsEn,
    fiveSensesSelfSootheVi,
    fiveSensesSelfSootheEn,
    summaryVi,
    summaryEn,
  };
}
