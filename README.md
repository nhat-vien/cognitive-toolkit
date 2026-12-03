# Haven (Equilibria)

**Hệ sinh thái hỗ trợ sức khỏe tâm trí đa nền tảng (CBT • TEAM-CBT • DBT • IPSRT • MBCT • Giáo dục Tâm lý • FFT)**  
*Multi-Platform Clinical Self-Help & Mental Health Companion Ecosystem*

<p align="center">
  <strong>Next.js 15 / React 19 (Web PWA)</strong> &bull;
  <strong>Flutter (Android & iOS)</strong> &bull;
  <strong>TypeScript Clinical Core</strong> &bull;
  <strong>FastAPI + Supabase (PostgreSQL / pgvector / RLS)</strong>
</p>

<p align="center">
  <a href="#-tiếng-việt"><strong>🇻🇳 Tiếng Việt</strong></a> &nbsp;|&nbsp;
  <a href="#-english"><strong>🇬🇧 English</strong></a>
</p>

---

# 🇻🇳 Tiếng Việt

> [!IMPORTANT]
> **Tuyên bố Phạm vi & Giới hạn Y khoa (Clinical Scope & Disclaimer):**
> **Haven (Equilibria)** là ứng dụng hỗ trợ thực hành kỹ năng tự lực (*self-help*), tự theo dõi triệu chứng – nhịp sinh học, giáo dục tâm lý và đồng hành giữa các buổi khám.
> - **Không phải công cụ chẩn đoán:** Điểm số từ các thang đo sàng lọc (`PHQ-9`, `GAD-7`, `MDQ`, `ASRM`, `ISI`, `BMS`, `WHO-5`) **không phải chẩn đoán y khoa**.
> - **Không tự động kết luận "nguy cơ thấp":** Không có cảnh báo tự động chỉ tương ứng trạng thái `routine_support`, tuyệt đối không đồng nghĩa với kết luận lâm sàng an toàn.
> - **Không kê đơn hay điều chỉnh thuốc:** Tính năng thuốc chỉ phục vụ ghi nhắc lịch do người dùng tự nhập và nhật ký uống thuốc/tác dụng phụ để trao đổi với bác sĩ; không khuyến nghị tăng/giảm liều hay tự ý ngưng thuốc.
> - **Không giám sát trực tiếp 24/7:** Ứng dụng không có nhân sự trực cấp cứu 24/7. Khi có nguy hiểm tức thì, hãy gọi ngay **115** (cấp cứu y tế), **111** (bảo vệ & khẩn cấp), **1900 1267** (Viện Sức khỏe Tâm thần Bạch Mai), **028 3923 4675** (BV Tâm thần TP.HCM) hoặc đến cơ sở y tế gần nhất.

---

## 1. Kiến trúc Trải nghiệm & Điều hướng (V2)

Haven đồng bộ kiến trúc thông tin **4 mục chính** trên cả Web và Mobile (tham chiếu [v2/docs/INFORMATION_ARCHITECTURE.md](./v2/docs/INFORMATION_ARCHITECTURE.md) và [v2/docs/UI_UX_V2_DESIGN_SPEC.md](./v2/docs/UI_UX_V2_DESIGN_SPEC.md)):

| Mục điều hướng | Vai trò chính |
| :--- | :--- |
| **Hôm nay** | Check-in cảm xúc tùy chọn (có nút bỏ qua), gợi ý 1 bước nhỏ vừa sức, trạng thái nhịp sinh học và bạn đồng hành AI. |
| **Thực hành** | Thư viện bài tập hợp nhất, Thiền & Thở thư giãn, cùng phân khu **Công cụ Tâm trí** (CBT, TEAM-CBT, DBT, 36 kỹ thuật nhanh). |
| **Kế hoạch** | Mục tiêu & việc đã chọn trong ngày (không phán xét khi bỏ lỡ), lịch nhịp sinh học/giấc ngủ (IPSRT), và **Kế hoạch An toàn 6 mục**. |
| **Tiến trình** | Lịch sử check-in theo tuần, xu hướng triệu chứng, tự đánh giá định kỳ (tùy chọn) và xuất báo cáo bác sĩ PDF (A4) có ẩn thông tin nhạy cảm. |

- **Cổng SOS 1 chạm luôn sẵn sàng:** Truy cập tức thì từ mọi màn hình trên cả Web (`/help/urgent` & nút trên header) và Flutter (nút “Bình tâm ngay” cố định trên mọi tab), không yêu cầu đăng nhập trước.
- **Hành trình 3 Tầng (3-Tier Patient Journey):**
  1. **Tầng 1 — Sàng lọc & Phân luồng an toàn:** Phân biệt người tự dùng vs. người thân (FFT), kiểm tra an toàn 48h cấp tính, sàng lọc trầm cảm/lo âu/lưỡng cực và rào cản trì hoãn.
  2. **Tầng 2 — Lộ trình 4 chặng:** *Ổn định cấp tính* → *Gỡ rào cản* → *Can thiệp lõi* → *Duy trì & phòng ngừa tái phát*.
  3. **Tầng 3 — Bộ công cụ tức thời 1 chạm:** Cắt cơn hoảng loạn (DBT TIPP & Thở dẫn nhịp 4-6 / 4-7-8), Thiền buông thư, Gỡ rối suy nghĩ (CBT), Hộp Lo âu.

```mermaid
flowchart LR
    T1["Tầng 1: Sàng lọc & An toàn 48h"] --> T2["Tầng 2: Lộ trình 4 chặng\nỔn định -> Gỡ rào cản -> Can thiệp lõi -> Duy trì"]
    T3["Tầng 3: SOS & Công cụ 1 chạm\n(Luôn mở trên mọi màn hình)"] -.-> T2
```

---

## 2. Danh mục 68 Phác đồ Lâm sàng qua 7 Phương pháp

Định nghĩa trong [packages/clinical-core-ts/src/master-plan/master-plan-governance.ts](./packages/clinical-core-ts/src/master-plan/master-plan-governance.ts) theo chuẩn quản trị của [CLINICAL_PROTOCOL_MASTER_PLAN.md](./CLINICAL_PROTOCOL_MASTER_PLAN.md):

| Phương pháp | Số lượng | Mục tiêu hỗ trợ chính |
| :--- | :---: | :--- |
| **CBT** *(Nhận thức – Hành vi)* | 11 phác đồ | Soi chiếu suy nghĩ tự động (*Accuracy Check*), kích hoạt hành vi có cổng nghỉ ngơi (*Rest Check*), giải quyết vấn đề và tiếp xúc có kiểm soát. |
| **TEAM-CBT** *(Thấu cảm & Gỡ rào cản)* | 7 phác đồ | Đặt lắng nghe thấu cảm (**EAR**) trước thay đổi, tháo gỡ trì hoãn và áp lực hoàn hảo. |
| **DBT** *(Hành vi Biện chứng)* | 19 phác đồ | 4 nhóm kỹ năng: Chánh niệm, Chịu đựng căng thẳng (STOP, TIPP có sàng lọc y khoa), Điều hòa cảm xúc và Hiệu quả giao tiếp. |
| **IPSRT** *(Nhịp Sinh học & Xã hội)* | 7 thành phần | Ổn định 5 mốc sinh hoạt theo nền cá nhân, tách biệt *số giờ ngủ* và *cảm giác cần ngủ* để phát hiện sớm dấu hiệu chuyển pha lưỡng cực. |
| **MBCT** *(Chánh niệm Nhận thức)* | Chuỗi 8 bài | Tách khỏi vòng xoáy suy nghĩ tiêu cực, luôn có lựa chọn **mở mắt & tiếp đất an toàn** và nút dừng tức thì. |
| **Giáo dục Tâm lý** *(Psychoeducation)* | 10 chuyên đề | Kiến thức có trích dẫn hướng dẫn quốc tế (NICE, WHO), phân biệt triệu chứng cơ thể cần khám y khoa. |
| **FFT** *(Đồng hành Gia đình)* | 6 mô-đun | Giao tiếp tích cực và phối hợp dấu hiệu sớm kèm phân quyền `AccessGrant` do người bệnh kiểm soát (khóa mặc định nhật ký riêng tư, thu hồi 1 chạm). |

---

## 3. An toàn, Bảo mật & Trải nghiệm Tiếp cận (V2.1)

- **An toàn lâm sàng tất định (Deterministic Safety Gates):**
  - Cổng sàng lọc y khoa bắt buộc trước khi dùng nước lạnh (DBT TIPP-Temperature); tự động khóa và chuyển sang Thở dẫn nhịp nếu có chống chỉ định tim mạch/thuốc chẹn beta/dị ứng lạnh.
  - Danh bạ khẩn cấp ngoại tuyến (`tel:`) luôn hiển thị trong Cổng SOS.
  - Kế hoạch An toàn 6 mục (Stanley-Brown) hỗ trợ phát hiện xung đột phiên bản (`409 Conflict`) và yêu cầu đồng ý rõ ràng trước khi lưu liên hệ tin cậy.
- **Bảo mật & Quyền riêng tư:**
  - Mã hóa đầu-cuối (Zero-Knowledge E2EE, WebCrypto AES-GCM-256) trên trình duyệt; lưu trữ khóa an toàn qua `flutter_secure_storage` + sinh trắc học (`local_auth`) trên di động.
  - Cô lập hoàn toàn chế độ khách/ẩn danh khỏi dữ liệu tài khoản; hỗ trợ xuất dữ liệu, xóa dữ liệu và ẩn thông tin nhạy cảm (`Report Redaction`) trước khi xuất báo cáo PDF A4.
  - Hạ tầng dữ liệu bền vững trên Supabase PostgreSQL với Row-Level Security (RLS), ghi dữ liệu bất biến theo khóa (`idempotencyKey`) và rate-limiting cho endpoint AI orchestrator.
- **Âm thanh thư giãn & Tiếp cận (Accessibility):**
  - Trình phát Thiền Buông Thư gồm 3 giọng đọc phòng thu, tiếng suối rừng và tùy chọn âm nền 432Hz *(chỉ là tùy chọn âm thanh thư giãn, không tuyên bố tác dụng điều trị)*; không tự phát (no auto-play).
  - Hỗ trợ bàn phím, `focus-visible`, skip link trỏ trực tiếp tới `<main>`, `prefers-reduced-motion`, tương phản đạt WCAG AA và giao diện responsive ổn định từ `320px` đến desktop.

---

## 4. Cấu trúc Monorepo

```text
cognitive-toolkit/
├── packages/
│   ├── clinical-core-ts/          # Lõi TypeScript zero-dependency (68 phác đồ, safety gates, thang đo, IPSRT, E2EE)
│   └── clinical-protocols-kb/     # Kho tri thức song ngữ Markdown, evals RAG & danh bạ khẩn cấp ngoại tuyến
├── apps/
│   ├── web-nextjs/                # Web PWA & Clinician Bridge (Next.js 15, React 19, TypeScript)
│   ├── mobile-flutter/            # Ứng dụng di động Android & iOS (Flutter, Riverpod, just_audio, printing)
│   └── backend-api/               # Python FastAPI Modular Monolith (Grounded RAG, 4-Layer Safety)
├── supabase/
│   └── migrations/                # SQL migrations 0001 -> 0005 (schema, pgvector, RLS, idempotency, role grants)
├── v2/docs/                       # Đặc tả kiến trúc V2 (IA, UI/UX, Auth/Security, Safety, Data, Acceptance Criteria)
├── docs/                          # Sổ đăng ký bằng chứng, báo cáo sẵn sàng phát hành & vận hành V2.1
├── scripts/                       # Script kiểm thử E2E V2.1 & xác minh Supabase RLS
├── CLINICAL_PROTOCOL_MASTER_PLAN.md
├── SPEC.md
└── package.json
```

---

## 5. Cài đặt & Kiểm thử

### Yêu cầu môi trường
- **Node.js** `>= 20.0.0` (cho `packages/clinical-core-ts` và `apps/web-nextjs`)
- **Python** `>= 3.11` (cho `apps/backend-api`)
- **Flutter SDK** `>= 3.24.0` / Dart `>= 3.5.0` (cho `apps/mobile-flutter`)

### Cài đặt & chạy nhanh

```bash
# 1. Cài đặt dependencies cho workspace Node.js
npm install

# 2. Chạy toàn bộ kiểm tra cục bộ (typecheck + 42 test core + typecheck & 21 test web)
npm run verify:local

# 3. Chạy ứng dụng Web cục bộ (http://localhost:3000)
npm run dev --workspace=@cognitive-toolkit/web-nextjs
```

### Các lệnh kiểm thử bổ sung

```bash
# Build production cho Web Next.js
npm run build --workspace=@cognitive-toolkit/web-nextjs

# Chạy suite E2E V2.1 & xác minh Supabase RLS (khi cấu hình môi trường)
npm run test:e2e:v21
npm run verify:supabase-rls

# Kiểm thử Backend Python FastAPI
python -m unittest discover -s apps/backend-api/tests -v

# Phân tích tĩnh & kiểm thử Mobile Flutter
cd apps/mobile-flutter
flutter pub get
flutter analyze
flutter test
```

---

## 6. Tài liệu Quan trọng

- [CLINICAL_PROTOCOL_MASTER_PLAN.md](./CLINICAL_PROTOCOL_MASTER_PLAN.md) — Quản trị lâm sàng, 68 phác đồ, cổng an toàn và 9 Release Gates.
- [v2/docs/UI_UX_V2_DESIGN_SPEC.md](./v2/docs/UI_UX_V2_DESIGN_SPEC.md) & [v2/docs/INFORMATION_ARCHITECTURE.md](./v2/docs/INFORMATION_ARCHITECTURE.md) — Đặc tả thiết kế và kiến trúc thông tin V2.
- [v2/docs/CLINICAL_SAFETY_SPEC.md](./v2/docs/CLINICAL_SAFETY_SPEC.md) & [v2/docs/AUTH_SECURITY_REFACTOR.md](./v2/docs/AUTH_SECURITY_REFACTOR.md) — An toàn lâm sàng, xác thực và bảo mật.
- [docs/EVIDENCE_AND_REFERENCE_REGISTER.md](./docs/EVIDENCE_AND_REFERENCE_REGISTER.md) — Nguồn bằng chứng tham chiếu (NICE, WHO, Linehan, Burns, Frank, Segal, Miklowitz, Stanley-Brown).
- [docs/RELEASE_READINESS_REPORT.md](./docs/RELEASE_READINESS_REPORT.md) & [docs/V21_OPERATIONS_BACKUP_ROLLBACK_RETENTION.md](./docs/V21_OPERATIONS_BACKUP_ROLLBACK_RETENTION.md) — Trạng thái phát hành và vận hành V2.1.

---
---

# 🇬🇧 English

> [!IMPORTANT]
> **Clinical Scope & Medical Disclaimer:**
> **Haven (Equilibria)** is a digital self-help skills-practice, symptom/rhythm self-monitoring, psychoeducation, and between-session support application.
> - **Screening is not diagnosis:** Scores from standardized scales (`PHQ-9`, `GAD-7`, `MDQ`, `ASRM`, `ISI`, `BMS`, `WHO-5`) are **never** a medical diagnosis.
> - **No autonomous "low risk" clearance:** The absence of an automated alert maps to `routine_support` and never establishes clinical low risk.
> - **No prescribing or dose changes:** Medication tools support user-entered reminders and neutral intake/side-effect logs for clinician discussions only; the app never advises changing or stopping medication.
> - **Not monitored 24/7:** Haven is not staffed by live emergency responders. In immediate danger, call your local emergency number (**115** in Vietnam, **911/988** in the US/Canada, **112/999** in the EU/UK) or go to the nearest emergency department.

## Overview

Haven provides a consistent **4-tab V2 experience** across Web (Next.js 15 / React 19) and Mobile (Flutter) backed by a zero-dependency TypeScript clinical core (`@equilibria/clinical-core-ts`), Python FastAPI modular backend, and Supabase PostgreSQL (`pgvector` + Row-Level Security):

- **Unified 4-Tab Navigation:** `Today` (`Hôm nay`) • `Practice` (`Thực hành`, including Meditation/Breathing & Mind Tools) • `Plan` (`Kế hoạch`, daily gentle goals, circadian rhythm & 6-step Safety Plan) • `Progress` (`Tiến trình`, weekly history, optional assessments & redacted A4 clinician PDF export).
- **Always-Accessible 1-Tap SOS:** Available from every screen without requiring sign-in (`/help/urgent` and header button on Web; persistent SOS pill across all tabs on Flutter), featuring verified offline `tel:` hotlines, paced breathing (4-6 & 4-7-8), mandatory DBT TIPP cold-water medical exclusion screening, and 5-4-3-2-1 grounding.
- **68 Standardized Clinical Protocols (7 Modalities):** CBT (11), TEAM-CBT (7), DBT (19), IPSRT (7), MBCT (8-step eyes-open-safe sequence), Psychoeducation (10), and Family-Focused Support / FFT (6) with patient-controlled `AccessGrant` permissions.
- **Security, Privacy & Accessibility:** WebCrypto AES-GCM-256 client-side E2EE, `flutter_secure_storage` + biometric lock on mobile, idempotent V2 APIs with `409 Conflict` detection for Safety Plans, keyboard skip-link to `<main>`, `prefers-reduced-motion`, WCAG AA contrast, and verified responsive mobile layouts down to `320px`.

## Quick Start

```bash
npm install
npm run verify:local
npm run dev --workspace=@cognitive-toolkit/web-nextjs
```

See the Vietnamese section above for the full monorepo map, Python/Flutter test commands, and links to all V2/V2.1 governance and architecture specifications.
