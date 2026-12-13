# Cấu Hình Google Cloud Text-to-Speech (Chirp 3: HD) — CLI Cục Bộ

Bộ công cụ CLI không phụ thuộc thư viện ngoài (chạy trực tiếp bằng Node.js >= 20) để tạo file âm thanh **MP3 / WAV / OGG** bằng giọng **Google Cloud Chirp 3: HD** tiếng Việt (`vi-VN-Chirp3-HD-*`), phù hợp làm audio thiền và lồng tiếng YouTube.

---

## 1. Bật API & Tạo Khóa Xác Thực trên Google Cloud

1. Vào [Google Cloud Console](https://console.cloud.google.com/) và chọn (hoặc tạo) một Project có bật Billing (Google Cloud TTS có hạn mức miễn phí hàng tháng).
2. Vào **APIs & Services → Library**, tìm **Cloud Text-to-Speech API** và nhấn **Enable**.
3. Tạo **Service Account JSON** *(lưu ý: Google Cloud Text-to-Speech API yêu cầu OAuth2, không hỗ trợ API Key)*:
   - Vào **IAM & Admin → Service Accounts → Create Service Account** (đặt tên bất kỳ, ví dụ `haven-tts-local`).
   - Không cần gán quyền rộng (chỉ cần Project có bật **Cloud Text-to-Speech API**).
   - Mở Service Account vừa tạo → tab **Keys → Add Key → Create new key → JSON** → tải file về và đặt tên là `google-tts.service-account.json` ở thư mục gốc repo (file này đã được `.gitignore` chặn commit).

---

## 2. Tạo File `.env.tts` Cục Bộ

Copy file mẫu `.env.tts.example` thành `.env.tts` (đã được thêm vào `.gitignore`):

```powershell
Copy-Item .env.tts.example .env.tts
```

Mở `.env.tts` và điền đường dẫn file JSON:

```env
GOOGLE_APPLICATION_CREDENTIALS=./google-tts.service-account.json
```

---

## 3. Các Lệnh Sử Dụng Nhanh

### Xem danh sách tất cả giọng `vi-VN-Chirp3-HD-*` đang có
```powershell
npm run tts:voices
```

### Tạo thử 1 đoạn ngắn (xuất MP3)
```powershell
npm run tts:generate -- --text "Hãy khép nhẹ đôi mắt lại, hít vào thật sâu và thả lỏng toàn thân." --output voice/chirp3/test.mp3
```

### Tạo từ file kịch bản dài có thẻ nghỉ `[Nghỉ Xs]`
Ví dụ file `voice/script_thien.txt`:
```text
Hãy nằm xuống, để cơ thể bạn được nâng niu êm ái. [Nghỉ 5s]
Hít vào một hơi thật sâu, rồi từ từ thở ra mọi căng thẳng. [Nghỉ 8s]
Tôi an toàn. Tôi bình yên.
```

- **Xuất MP3** (tự động chuyển `[Nghỉ Xs]` thành SSML `<break>`):
  ```powershell
  npm run tts:generate -- --input voice/script_thien.txt --output voice/chirp3/thien_buong_thu.mp3 --voice vi-VN-Chirp3-HD-Aoede --rate 0.88
  ```
- **Xuất WAV chất lượng phòng thu** (ghép khoảng lặng PCM chính xác từng giây, không cần `ffmpeg`):
  ```powershell
  npm run tts:generate -- --input voice/script_thien.txt --output voice/chirp3/thien_buong_thu.wav --format wav --voice vi-VN-Chirp3-HD-Charon --rate 0.85
  ```

### Kiểm tra chia đoạn trước khi gọi API (`--dry-run`)
```powershell
npm run tts:generate -- --input voice/script_thien.txt --dry-run
```

### Thêm hướng dẫn phong cách đọc (`--prompt`, dùng Gemini-TTS)
> **Lưu ý từ Google Cloud API**: Giọng `Chirp 3: HD` không hỗ trợ trường `prompt`; chỉ **Gemini-TTS** (`gemini-2.5-flash-tts` / `gemini-2.5-pro-tts`, dùng chung 30 giọng như `Aoede`, `Charon`, `Kore`, `Leda`...) hỗ trợ `--prompt`. Để bật Gemini-TTS, vào Google Cloud Console bật thêm **Vertex AI API** và gán role **Vertex AI User** cho Service Account.

```powershell
# Gemini 2.5 Pro TTS (ổn định cho bài thiền dài)
npm run tts:generate -- --input voice/script_thien.txt --output voice/chirp3/thien_25pro.wav --format wav --voice Aoede --model gemini-2.5-pro-tts --prompt "Đọc thật chậm rãi, trầm ấm, thì thầm dịu dàng như đang dẫn thiền trước khi ngủ."

# Gemini 3.8 Flash TTS (qua Vertex AI generateContent, xuất WAV + ghép [Nghỉ Xs])
npm run tts:generate -- --input voice/script_thien.txt --output voice/chirp3/thien_38flash.wav --voice Aoede --model gemini-3.8-flash-tts --prompt "Đọc thật chậm rãi, trầm ấm, thì thầm dịu dàng như đang dẫn thiền trước khi ngủ."
```

---

## 4. Cấu Hình Mặc Định

Chỉnh tại [scripts/tts-chirp3.config.json](../scripts/tts-chirp3.config.json):
- `voiceName`: `vi-VN-Chirp3-HD-Aoede` (gợi ý nữ êm dịu: `Aoede`, `Leda`, `Kore`, `Zephyr`; nam trầm ấm: `Charon`, `Orus`, `Fenrir`, `Puck`).
- `speakingRate`: `0.9` (dải hỗ trợ của Chirp 3: HD: `0.25` – `4.0`).
- `audioEncoding`: `MP3` (`MP3`, `LINEAR16`/WAV, `OGG_OPUS`).
- `outputDir`: `voice/chirp3` (nằm trong `voice/` đã được `.gitignore`).
