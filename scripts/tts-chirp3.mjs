#!/usr/bin/env node
/**
 * Google Cloud Text-to-Speech (Chirp 3: HD) — Zero-Dependency Local CLI Generator
 *
 * Supports:
 *   - Auth priority 1: GOOGLE_CLOUD_TTS_API_KEY (X-Goog-Api-Key)
 *   - Auth priority 2: GOOGLE_APPLICATION_CREDENTIALS (Service Account JSON -> RS256 OAuth2 Bearer)
 *   - Formats: MP3 (default), WAV (LINEAR16 with exact PCM silence stitching), OGG_OPUS
 *   - Meditation pause tags: [Nghỉ 5s] / [Pause 5s]
 *   - Smart UTF-8 byte chunking (< 4200 bytes/request) for long scripts
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_CONFIG_PATH = path.join(__dirname, 'tts-chirp3.config.json');

const TTS_SYNTHESIZE_URL = 'https://texttospeech.googleapis.com/v1/text:synthesize';
const TTS_VOICES_URL = 'https://texttospeech.googleapis.com/v1/voices';
const GOOGLE_OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const TTS_SCOPE = 'https://www.googleapis.com/auth/cloud-platform';

export function parseEnvFile(content) {
  const result = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key) result[key] = value;
  }
  return result;
}

export function loadLocalEnv(rootDir = REPO_ROOT) {
  const envFiles = [path.join(rootDir, '.env.tts'), path.join(rootDir, '.env')];
  for (const filePath of envFiles) {
    if (!fs.existsSync(filePath)) continue;
    const parsed = parseEnvFile(fs.readFileSync(filePath, 'utf8'));
    for (const [k, v] of Object.entries(parsed)) {
      if (process.env[k] === undefined || process.env[k] === '') {
        process.env[k] = v;
      }
    }
  }
}

export function loadConfig(configPath = DEFAULT_CONFIG_PATH) {
  const defaults = {
    languageCode: 'vi-VN',
    voiceName: 'vi-VN-Chirp3-HD-Aoede',
    speakingRate: 0.9,
    audioEncoding: 'MP3',
    sampleRateHertz: 24000,
    maxChunkBytes: 4200,
    outputDir: 'voice/chirp3',
  };
  if (fs.existsSync(configPath)) {
    const fileCfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    Object.assign(defaults, fileCfg);
  }
  if (process.env.CHIRP3_VOICE) defaults.voiceName = process.env.CHIRP3_VOICE;
  if (process.env.CHIRP3_LANGUAGE_CODE) defaults.languageCode = process.env.CHIRP3_LANGUAGE_CODE;
  if (process.env.CHIRP3_SPEAKING_RATE) {
    const r = Number(process.env.CHIRP3_SPEAKING_RATE);
    if (Number.isFinite(r)) defaults.speakingRate = r;
  }
  if (process.env.CHIRP3_FORMAT) {
    defaults.audioEncoding = normalizeAudioEncoding(process.env.CHIRP3_FORMAT);
  }
  return defaults;
}

export function normalizeAudioEncoding(format) {
  const upper = String(format || 'MP3').trim().toUpperCase();
  if (upper === 'WAV' || upper === 'LINEAR16' || upper === 'PCM') return 'LINEAR16';
  if (upper === 'OGG' || upper === 'OGG_OPUS' || upper === 'OPUS') return 'OGG_OPUS';
  return 'MP3';
}

export function encodingToExtension(audioEncoding) {
  if (audioEncoding === 'LINEAR16') return '.wav';
  if (audioEncoding === 'OGG_OPUS') return '.ogg';
  return '.mp3';
}

export function parsePauseSegments(rawText) {
  const cleaned = rawText
    .replace(/^\s*<speak>\s*/i, '')
    .replace(/\s*<\/speak>\s*$/i, '');
  const segments = [];
  const regex =
    /\[\s*(?:Nghỉ|Nghi|Pause)\s+(\d+(?:\.\d+)?)\s*s?\s*\]|<break\s+[^>]*time\s*=\s*["'](\d+(?:\.\d+)?)(ms|s)["'][^>]*\/?>/gi;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(cleaned)) !== null) {
    const before = cleaned.slice(lastIndex, match.index).trim();
    if (before) segments.push({ type: 'text', value: before });
    let seconds = 0;
    if (match[1] !== undefined) {
      seconds = Number(match[1]);
    } else if (match[2] !== undefined) {
      const val = Number(match[2]);
      seconds = String(match[3]).toLowerCase() === 'ms' ? val / 1000 : val;
    }
    if (Number.isFinite(seconds) && seconds > 0) {
      segments.push({ type: 'pause', seconds });
    }
    lastIndex = regex.lastIndex;
  }
  const tail = cleaned.slice(lastIndex).trim();
  if (tail) segments.push({ type: 'text', value: tail });
  return segments;
}

export function splitTextIntoUtf8Chunks(text, maxBytes = 4200) {
  const cleaned = text.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];
  if (Buffer.byteLength(cleaned, 'utf8') <= maxBytes) return [cleaned];

  const chunks = [];
  const paragraphs = cleaned.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  let current = '';

  const flushCurrent = () => {
    if (current.trim()) chunks.push(current.trim());
    current = '';
  };

  for (const para of paragraphs) {
    const candidate = current ? `${current}\n\n${para}` : para;
    if (Buffer.byteLength(candidate, 'utf8') <= maxBytes) {
      current = candidate;
      continue;
    }

    flushCurrent();
    if (Buffer.byteLength(para, 'utf8') <= maxBytes) {
      current = para;
      continue;
    }

    // Split oversized paragraph by sentences
    const sentences = para.match(/[^.!?…\n]+[.!?…\n]*/g) || [para];
    for (const rawSentence of sentences) {
      const sentence = rawSentence.trim();
      if (!sentence) continue;
      const sentCandidate = current ? `${current} ${sentence}` : sentence;
      if (Buffer.byteLength(sentCandidate, 'utf8') <= maxBytes) {
        current = sentCandidate;
      } else {
        flushCurrent();
        if (Buffer.byteLength(sentence, 'utf8') <= maxBytes) {
          current = sentence;
        } else {
          // Hard split by words
          const words = sentence.split(/\s+/);
          for (const word of words) {
            const wordCandidate = current ? `${current} ${word}` : word;
            if (Buffer.byteLength(wordCandidate, 'utf8') <= maxBytes) {
              current = wordCandidate;
            } else {
              flushCurrent();
              current = word;
            }
          }
        }
      }
    }
  }

  flushCurrent();
  return chunks;
}

export function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function normalizeGeminiVoiceName(voiceName) {
  // Convert "vi-VN-Chirp3-HD-Aoede" -> "Aoede" when switching to Gemini-TTS models
  const match = String(voiceName || '').match(/Chirp3-HD-([A-Za-z0-9_]+)$/i);
  return match ? match[1] : voiceName;
}

export function isVertexGenerateContentModel(modelName) {
  return /^gemini-3\./i.test(String(modelName || '').trim());
}

export function buildVertexGenerateContentPayload({
  text,
  prompt,
  languageCode,
  voiceName,
}) {
  const part = { text };
  if (prompt) {
    part.speechMetadata = { style: prompt };
  }
  return {
    contents: [
      {
        role: 'user',
        parts: [part],
      },
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: normalizeGeminiVoiceName(voiceName),
          },
        },
        languageCode,
      },
    },
  };
}

export function buildRequestPayload({
  text,
  ssml,
  prompt,
  modelName,
  languageCode,
  voiceName,
  audioEncoding,
  speakingRate,
  sampleRateHertz,
}) {
  const effectiveModel = modelName || (prompt ? 'gemini-2.5-flash-tts' : null);
  const input = ssml ? { ssml } : { text };
  if (prompt && effectiveModel) {
    input.prompt = prompt;
  }
  const voice = {
    languageCode,
    name: effectiveModel ? normalizeGeminiVoiceName(voiceName) : voiceName,
  };
  if (effectiveModel) {
    voice.modelName = effectiveModel;
  }
  const audioConfig = {
    audioEncoding,
    speakingRate: Math.max(0.25, Math.min(4.0, Number(speakingRate) || 1.0)),
  };
  if (sampleRateHertz) {
    audioConfig.sampleRateHertz = Number(sampleRateHertz);
  }
  return {
    input,
    voice,
    audioConfig,
  };
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, 'utf8');
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function getServiceAccountAccessToken(saFilePath) {
  const resolved = path.isAbsolute(saFilePath) ? saFilePath : path.resolve(REPO_ROOT, saFilePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Không tìm thấy file Service Account JSON tại: ${resolved}`);
  }
  const sa = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  if (!sa.client_email || !sa.private_key) {
    throw new Error('File Service Account JSON thiếu client_email hoặc private_key.');
  }

  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: sa.client_email,
      scope: TTS_SCOPE,
      aud: sa.token_uri || GOOGLE_OAUTH_TOKEN_URL,
      iat: now,
      exp: now + 3600,
    }),
  );

  const unsignedJwt = `${header}.${claimSet}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsignedJwt);
  signer.end();
  const signature = base64UrlEncode(signer.sign(sa.private_key));
  const assertion = `${unsignedJwt}.${signature}`;

  const tokenResp = await fetch(sa.token_uri || GOOGLE_OAUTH_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });

  if (!tokenResp.ok) {
    const errText = await tokenResp.text();
    throw new Error(`Lấy OAuth2 token từ Service Account thất bại (${tokenResp.status}): ${errText}`);
  }

  const data = await tokenResp.json();
  const envProject = (process.env.GOOGLE_CLOUD_PROJECT || '').trim();
  const validEnvProject = /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(envProject) ? envProject : '';
  return {
    token: data.access_token,
    projectId: validEnvProject || sa.project_id || '',
  };
}

export async function resolveAuthHeaders() {
  const saPath = (process.env.GOOGLE_APPLICATION_CREDENTIALS || '').trim();
  if (saPath) {
    const { token, projectId } = await getServiceAccountAccessToken(saPath);
    const headers = {
      Authorization: `Bearer ${token}`,
    };
    if (projectId) {
      headers['X-Goog-User-Project'] = projectId;
    }
    return {
      mode: 'service-account',
      headers,
    };
  }

  const accessToken = (process.env.GOOGLE_CLOUD_ACCESS_TOKEN || '').trim();
  if (accessToken) {
    const headers = {
      Authorization: `Bearer ${accessToken}`,
    };
    if (process.env.GOOGLE_CLOUD_PROJECT) {
      headers['X-Goog-User-Project'] = process.env.GOOGLE_CLOUD_PROJECT.trim();
    }
    return {
      mode: 'oauth2-access-token',
      headers,
    };
  }

  const apiKey = (process.env.GOOGLE_CLOUD_TTS_API_KEY || '').trim();
  if (apiKey) {
    throw new Error(
      [
        'Google Cloud Text-to-Speech API (texttospeech.googleapis.com) hiện KHÔNG hỗ trợ API Key (lỗi 401: API keys are not supported by this API).',
        'Hãy dùng Service Account JSON (OAuth2) trong file .env.tts:',
        '  1) Vào Google Cloud Console → IAM & Admin → Service Accounts → chọn hoặc tạo Service Account',
        '  2) Vào tab Keys → Add Key → Create new key → JSON → tải về lưu thành ./google-tts.service-account.json',
        '  3) Trong .env.tts đặt: GOOGLE_APPLICATION_CREDENTIALS=./google-tts.service-account.json',
      ].join('\n'),
    );
  }

  throw new Error(
    [
      'Chưa cấu hình xác thực Google Cloud Text-to-Speech!',
      'Hãy copy file .env.tts.example thành .env.tts và điền Service Account JSON:',
      '  GOOGLE_APPLICATION_CREDENTIALS=./google-tts.service-account.json',
      'Hoặc OAuth2 token từ gcloud:',
      '  GOOGLE_CLOUD_ACCESS_TOKEN=<token>',
    ].join('\n'),
  );
}

/**
 * Extracts raw PCM data and format metadata from a standard RIFF WAVE buffer.
 */
function parseWavBuffer(wavBuf) {
  if (wavBuf.length < 44 || wavBuf.toString('ascii', 0, 4) !== 'RIFF') {
    throw new Error('Dữ liệu WAV không hợp lệ (thiếu RIFF header).');
  }
  let offset = 12;
  let sampleRate = 24000;
  let numChannels = 1;
  let bitsPerSample = 16;
  let pcmData = null;

  while (offset + 8 <= wavBuf.length) {
    const chunkId = wavBuf.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuf.readUInt32LE(offset + 4);
    const dataStart = offset + 8;
    if (chunkId === 'fmt ') {
      numChannels = wavBuf.readUInt16LE(dataStart + 2);
      sampleRate = wavBuf.readUInt32LE(dataStart + 4);
      bitsPerSample = wavBuf.readUInt16LE(dataStart + 14);
    } else if (chunkId === 'data') {
      pcmData = wavBuf.subarray(dataStart, Math.min(wavBuf.length, dataStart + chunkSize));
      break;
    }
    offset = dataStart + chunkSize + (chunkSize % 2);
  }

  if (!pcmData) {
    throw new Error('Không tìm thấy data chunk trong buffer WAV.');
  }
  return { sampleRate, numChannels, bitsPerSample, pcmData };
}

/**
 * Stitches an array of { type: 'wav', buffer } and { type: 'silence', seconds } items
 * into one valid 16-bit PCM WAV Buffer (zero external dependencies).
 */
export function stitchWavBuffersWithSilence(items, fallbackSampleRate = 24000) {
  let sampleRate = fallbackSampleRate;
  let numChannels = 1;
  let bitsPerSample = 16;
  const pcmParts = [];

  for (const item of items) {
    if (item.type === 'wav') {
      const parsed = parseWavBuffer(item.buffer);
      sampleRate = parsed.sampleRate;
      numChannels = parsed.numChannels;
      bitsPerSample = parsed.bitsPerSample;
      pcmParts.push(parsed.pcmData);
    } else if (item.type === 'silence' && item.seconds > 0) {
      const bytesPerSample = bitsPerSample / 8;
      const silentFrames = Math.round(item.seconds * sampleRate);
      pcmParts.push(Buffer.alloc(silentFrames * numChannels * bytesPerSample, 0));
    }
  }

  const totalPcmBytes = pcmParts.reduce((sum, b) => sum + b.length, 0);
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);

  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + totalPcmBytes, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16); // PCM fmt chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(totalPcmBytes, 40);

  return Buffer.concat([header, ...pcmParts]);
}

async function fetchWithRetry(url, options, maxAttempts = 6) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const resp = await fetch(url, options);
      if (resp.ok || (resp.status !== 429 && resp.status < 500)) {
        return resp;
      }
      const errBody = await resp.text();
      lastErr = new Error(`HTTP ${resp.status}: ${errBody.slice(0, 240)}`);
      if (attempt < maxAttempts) {
        const delayMs = resp.status === 429 ? Math.min(65000, 15000 * attempt) : 1500 * Math.pow(2, attempt - 1);
        console.log(`    [Retry ${attempt}/${maxAttempts - 1}] Gặp HTTP ${resp.status}, đợi ${Math.round(delayMs / 1000)}s...`);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts) {
        const delayMs = 1500 * Math.pow(2, attempt - 1);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  throw lastErr;
}

async function synthesizeOneChunk(payload, authHeaders) {
  const resp = await fetchWithRetry(TTS_SYNTHESIZE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...authHeaders,
    },
    body: JSON.stringify(payload),
  });

  if (!resp.ok) {
    const errBody = await resp.text();
    throw new Error(`Google TTS API lỗi (${resp.status}): ${errBody}`);
  }

  const data = await resp.json();
  if (!data.audioContent) {
    throw new Error('Google TTS API không trả về audioContent.');
  }
  return Buffer.from(data.audioContent, 'base64');
}

function wrapRawPcmAsWav(pcmBuf, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(pcmBuf.length, 40);
  return Buffer.concat([header, pcmBuf]);
}

async function synthesizeVertexGenerateContentChunk({ modelName, payload, authHeaders }) {
  const projectId = authHeaders['X-Goog-User-Project'] || process.env.GOOGLE_CLOUD_PROJECT || '';
  if (!projectId) {
    throw new Error(
      `Model ${modelName} cần Project ID từ Service Account JSON (GOOGLE_APPLICATION_CREDENTIALS).`,
    );
  }
  const url = `https://aiplatform.googleapis.com/v1beta1/projects/${encodeURIComponent(
    projectId,
  )}/locations/global/publishers/google/models/${encodeURIComponent(modelName)}:generateContent`;

  const resp = await fetchWithRetry(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...authHeaders,
    },
    body: JSON.stringify(payload),
  });

  if (!resp.ok) {
    const errBody = await resp.text();
    throw new Error(`Vertex AI ${modelName} lỗi (${resp.status}): ${errBody}`);
  }

  const data = await resp.json();
  const inlineData = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (!inlineData?.data) {
    throw new Error(`Vertex AI ${modelName} không trả về dữ liệu âm thanh (inlineData).`);
  }

  const rawBuf = Buffer.from(inlineData.data, 'base64');
  if (rawBuf.length >= 4 && rawBuf.toString('ascii', 0, 4) === 'RIFF') {
    return rawBuf;
  }
  const rateMatch = String(inlineData.mimeType || '').match(/rate=(\d+)/i);
  const sr = rateMatch ? Number(rateMatch[1]) : 24000;
  return wrapRawPcmAsWav(rawBuf, sr);
}

async function listChirp3Voices({ languageCode, allVoices, authHeaders }) {
  const url = `${TTS_VOICES_URL}?languageCode=${encodeURIComponent(languageCode)}`;
  const resp = await fetch(url, { headers: authHeaders });
  if (!resp.ok) {
    const errBody = await resp.text();
    throw new Error(`Không lấy được danh sách giọng (${resp.status}): ${errBody}`);
  }
  const data = await resp.json();
  const voices = (data.voices || []).filter((v) =>
    allVoices ? true : String(v.name || '').includes('Chirp3-HD'),
  );
  voices.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  return voices;
}

export function parseCliArgs(argv) {
  const args = {
    help: false,
    listVoices: false,
    allVoices: false,
    dryRun: false,
    ssml: false,
    text: null,
    prompt: null,
    model: null,
    input: null,
    output: null,
    voice: null,
    lang: null,
    rate: null,
    format: null,
    sampleRate: null,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--list-voices') args.listVoices = true;
    else if (arg === '--all-voices') args.allVoices = true;
    else if (arg === '--dry-run') args.dryRun = true;
    else if (arg === '--ssml') args.ssml = true;
    else if ((arg === '--text' || arg === '-t') && argv[i + 1]) args.text = argv[++i];
    else if ((arg === '--prompt' || arg === '-p') && argv[i + 1]) args.prompt = argv[++i];
    else if ((arg === '--model' || arg === '-m') && argv[i + 1]) args.model = argv[++i];
    else if ((arg === '--input' || arg === '-i') && argv[i + 1]) args.input = argv[++i];
    else if ((arg === '--output' || arg === '-o') && argv[i + 1]) args.output = argv[++i];
    else if ((arg === '--voice' || arg === '-v') && argv[i + 1]) args.voice = argv[++i];
    else if ((arg === '--lang' || arg === '-l') && argv[i + 1]) args.lang = argv[++i];
    else if ((arg === '--rate' || arg === '-r') && argv[i + 1]) args.rate = Number(argv[++i]);
    else if ((arg === '--format' || arg === '-f') && argv[i + 1]) args.format = argv[++i];
    else if (arg === '--sample-rate' && argv[i + 1]) args.sampleRate = Number(argv[++i]);
  }
  return args;
}

function printHelp(cfg) {
  console.log(`
Google Cloud Text-to-Speech (Chirp 3: HD) — Local CLI Generator

Cách dùng:
  node scripts/tts-chirp3.mjs --list-voices [--lang vi-VN]
  node scripts/tts-chirp3.mjs --text "Xin chào..." [--output voice/chirp3/test.mp3]
  node scripts/tts-chirp3.mjs --input script.txt --output voice/chirp3/thien.wav --format wav

Tùy chọn:
  --list-voices          Liệt kê tất cả giọng Chirp 3: HD hỗ trợ cho ngôn ngữ (mặc định: ${cfg.languageCode})
  --all-voices           Dùng kèm --list-voices để hiện cả Neural2/Standard/WaveNet
  --text, -t <chuỗi>     Nội dung văn bản cần đọc trực tiếp
  --prompt, -p <chuỗi>   Hướng dẫn phong cách/cảm xúc đọc (tự động dùng Gemini-TTS)
  --model, -m <model>    Model Gemini-TTS (vd: gemini-2.5-flash-tts, gemini-2.5-pro-tts)
  --input, -i <file>     Đường dẫn file kịch bản .txt (UTF-8, hỗ trợ thẻ [Nghỉ Xs])
  --output, -o <file>    Đường dẫn file xuất (.mp3 / .wav / .ogg)
  --voice, -v <tên>      Tên giọng Chirp 3: HD (mặc định: ${cfg.voiceName})
  --lang, -l <mã>        Mã ngôn ngữ BCP-47 (mặc định: ${cfg.languageCode})
  --rate, -r <số>        Tốc độ đọc 0.25 - 4.0 (mặc định: ${cfg.speakingRate})
  --format, -f <định dạng> mp3 | wav | ogg (mặc định: ${cfg.audioEncoding})
  --sample-rate <Hz>     Tần số lấy mẫu (mặc định: ${cfg.sampleRateHertz})
  --ssml                 Gửi dạng SSML (<speak>...</speak>, tự động bật khi có [Nghỉ Xs] ở chế độ MP3)
  --dry-run              Kiểm tra cấu hình & cách chia đoạn văn bản (không gọi API)
  --help, -h             Hiển thị hướng dẫn này

Xác thực (.env.tts ở thư mục gốc repo):
  1) GOOGLE_CLOUD_TTS_API_KEY=<api-key> (ưu tiên)
  2) GOOGLE_APPLICATION_CREDENTIALS=./path/to/service-account.json (fallback tự động)
`);
}

async function main() {
  loadLocalEnv();
  const cfg = loadConfig();
  const args = parseCliArgs(process.argv.slice(2));

  if (args.help) {
    printHelp(cfg);
    return;
  }

  const languageCode = args.lang || cfg.languageCode;
  const voiceName = args.voice || cfg.voiceName;
  const prompt = args.prompt || process.env.CHIRP3_PROMPT || null;
  const modelName = args.model || process.env.CHIRP3_MODEL || (prompt ? 'gemini-2.5-flash-tts' : null);
  const useVertexGenContent = isVertexGenerateContentModel(modelName);
  const speakingRate = Number.isFinite(args.rate) ? args.rate : cfg.speakingRate;
  const sampleRateHertz = Number.isFinite(args.sampleRate) ? args.sampleRate : cfg.sampleRateHertz;
  const audioEncoding = useVertexGenContent
    ? 'LINEAR16'
    : args.format
      ? normalizeAudioEncoding(args.format)
      : args.output
        ? normalizeAudioEncoding(path.extname(args.output).replace('.', '') || cfg.audioEncoding)
        : normalizeAudioEncoding(cfg.audioEncoding);

  if (args.listVoices) {
    const auth = await resolveAuthHeaders();
    console.log(`Đang tải danh sách giọng Chirp 3: HD (${languageCode}) [auth: ${auth.mode}]...`);
    const voices = await listChirp3Voices({
      languageCode,
      allVoices: args.allVoices,
      authHeaders: auth.headers,
    });
    if (voices.length === 0) {
      console.log('Không tìm thấy giọng phù hợp.');
      return;
    }
    for (const v of voices) {
      console.log(`  - ${v.name.padEnd(32)} | ${String(v.ssmlGender).padEnd(8)} | ${v.naturalSampleRateHertz} Hz`);
    }
    console.log(`Tổng cộng: ${voices.length} giọng.`);
    return;
  }

  let rawText = args.text || '';
  if (args.input) {
    const inputPath = path.isAbsolute(args.input) ? args.input : path.resolve(process.cwd(), args.input);
    if (!fs.existsSync(inputPath)) {
      throw new Error(`Không tìm thấy file input: ${inputPath}`);
    }
    rawText = fs.readFileSync(inputPath, 'utf8');
  }

  if (!rawText.trim()) {
    printHelp(cfg);
    process.exitCode = 1;
    return;
  }

  const ext = encodingToExtension(audioEncoding);
  const defaultOutName = `chirp3_${voiceName.split('-').pop().toLowerCase()}_${Date.now()}${ext}`;
  const outputPath = args.output
    ? path.isAbsolute(args.output)
      ? args.output
      : path.resolve(process.cwd(), args.output)
    : path.resolve(REPO_ROOT, cfg.outputDir, defaultOutName);

  const segments = parsePauseSegments(rawText);
  const hasPauses = segments.some((s) => s.type === 'pause');

  // Build synthesis plan
  const plan = [];
  if (audioEncoding === 'LINEAR16' && hasPauses) {
    // WAV mode: exact PCM silence stitching between segments (zero ffmpeg needed)
    for (const seg of segments) {
      if (seg.type === 'pause') {
        plan.push({ type: 'silence', seconds: seg.seconds });
      } else {
        for (const chunk of splitTextIntoUtf8Chunks(seg.value, cfg.maxChunkBytes)) {
          plan.push({ type: 'synth', text: chunk, ssml: null });
        }
      }
    }
  } else if (hasPauses) {
    // MP3 / OGG mode with [Nghỉ Xs]: emit SSML <break time="Xs"/> chunks
    let ssmlParts = [];
    let currentBytes = 32; // <speak></speak> overhead
    const flushSsml = () => {
      if (ssmlParts.length > 0) {
        plan.push({ type: 'synth', text: null, ssml: `<speak>${ssmlParts.join(' ')}</speak>` });
        ssmlParts = [];
        currentBytes = 32;
      }
    };
    for (const seg of segments) {
      if (seg.type === 'pause') {
        // Google TTS <break> supports up to 10s per tag; chain multiple breaks for longer pauses
        let rem = seg.seconds;
        while (rem > 0) {
          const step = Math.min(10, rem);
          const tag = `<break time="${step}s"/>`;
          if (currentBytes + tag.length > cfg.maxChunkBytes) flushSsml();
          ssmlParts.push(tag);
          currentBytes += tag.length + 1;
          rem = Number((rem - step).toFixed(2));
        }
      } else {
        for (const chunk of splitTextIntoUtf8Chunks(seg.value, cfg.maxChunkBytes - 200)) {
          const escaped = escapeXml(chunk);
          const bytes = Buffer.byteLength(escaped, 'utf8');
          if (currentBytes + bytes > cfg.maxChunkBytes) flushSsml();
          ssmlParts.push(escaped);
          currentBytes += bytes + 1;
        }
      }
    }
    flushSsml();
  } else {
    for (const chunk of splitTextIntoUtf8Chunks(rawText, cfg.maxChunkBytes)) {
      plan.push({
        type: 'synth',
        text: args.ssml ? null : chunk,
        ssml: args.ssml ? `<speak>${escapeXml(chunk)}</speak>` : null,
      });
    }
  }

  const synthCount = plan.filter((p) => p.type === 'synth').length;
  const silenceCount = plan.filter((p) => p.type === 'silence').length;

  console.log(`--- Google Cloud TTS (${modelName ? `Gemini-TTS: ${modelName}` : 'Chirp 3: HD'}) ---`);
  console.log(`Giọng đọc : ${modelName ? normalizeGeminiVoiceName(voiceName) : voiceName} (${languageCode})`);
  if (prompt) console.log(`Hướng dẫn : ${prompt}`);
  console.log(`Tốc độ    : ${speakingRate}x`);
  console.log(`Định dạng : ${audioEncoding} (${sampleRateHertz} Hz)`);
  console.log(`Số đoạn   : ${synthCount} đoạn gọi API${silenceCount ? ` + ${silenceCount} khoảng nghỉ PCM` : ''}`);
  console.log(`File xuất : ${outputPath}`);

  if (args.dryRun) {
    const authHint = process.env.GOOGLE_CLOUD_TTS_API_KEY
      ? 'api-key (GOOGLE_CLOUD_TTS_API_KEY)'
      : process.env.GOOGLE_APPLICATION_CREDENTIALS
        ? 'service-account (GOOGLE_APPLICATION_CREDENTIALS)'
        : 'CHƯA CẤU HÌNH (.env.tts)';
    console.log(`Xác thực  : ${authHint}`);
    console.log('[DRY-RUN] Hoàn tất kiểm tra, không gọi Google Cloud API.');
    return;
  }

  const auth = await resolveAuthHeaders();
  console.log(`Xác thực  : ${auth.mode}`);

  const synthResults = new Array(plan.length);
  const synthJobs = [];
  for (let i = 0; i < plan.length; i++) {
    if (plan[i].type === 'silence') {
      synthResults[i] = plan[i];
    } else {
      synthJobs.push({ planIndex: i, seq: synthJobs.length + 1, item: plan[i] });
    }
  }

  const cacheDir = path.resolve(REPO_ROOT, cfg.outputDir, '.cache');
  fs.mkdirSync(cacheDir, { recursive: true });

  const concurrency = Math.min(modelName ? 2 : 3, Math.max(1, synthJobs.length));
  let nextJobIdx = 0;
  let completedCount = 0;

  const runWorker = async () => {
    while (nextJobIdx < synthJobs.length) {
      const job = synthJobs[nextJobIdx++];
      const { item, planIndex, seq } = job;
      const cacheKey = crypto
        .createHash('sha256')
        .update(
          JSON.stringify({
            modelName: modelName || 'chirp3-hd',
            voiceName,
            languageCode,
            prompt: prompt || '',
            speakingRate,
            audioEncoding,
            sampleRateHertz,
            text: item.text || '',
            ssml: item.ssml || '',
          }),
        )
        .digest('hex')
        .slice(0, 24);
      const cacheFile = path.join(cacheDir, `${cacheKey}.bin`);

      let audioBuf;
      let fromCache = false;
      if (fs.existsSync(cacheFile)) {
        audioBuf = fs.readFileSync(cacheFile);
        fromCache = true;
      } else if (useVertexGenContent) {
        const payload = buildVertexGenerateContentPayload({
          text: item.text,
          prompt,
          languageCode,
          voiceName,
        });
        audioBuf = await synthesizeVertexGenerateContentChunk({
          modelName,
          payload,
          authHeaders: auth.headers,
        });
        fs.writeFileSync(cacheFile, audioBuf);
      } else {
        const payload = buildRequestPayload({
          text: item.text,
          ssml: item.ssml,
          prompt,
          modelName,
          languageCode,
          voiceName,
          audioEncoding,
          speakingRate,
          sampleRateHertz,
        });
        audioBuf = await synthesizeOneChunk(payload, auth.headers);
        fs.writeFileSync(cacheFile, audioBuf);
      }
      synthResults[planIndex] = {
        type: audioEncoding === 'LINEAR16' ? 'wav' : 'raw',
        buffer: audioBuf,
      };
      completedCount += 1;
      console.log(
        `  [${completedCount}/${synthCount}] Đoạn #${seq} OK (${(audioBuf.length / 1024).toFixed(1)} KB${fromCache ? ', cache' : ''})`,
      );
    }
  };

  await Promise.all(Array.from({ length: concurrency }, () => runWorker()));

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  let finalBuffer;
  if (audioEncoding === 'LINEAR16') {
    finalBuffer = stitchWavBuffersWithSilence(synthResults, sampleRateHertz);
  } else {
    finalBuffer = Buffer.concat(synthResults.filter((r) => r.buffer).map((r) => r.buffer));
  }

  fs.writeFileSync(outputPath, finalBuffer);
  console.log(`Hoàn tất! Đã lưu file âm thanh (${(finalBuffer.length / 1024).toFixed(1)} KB): ${outputPath}`);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  main().catch((err) => {
    console.error(`\n[LỖI] ${err.message}`);
    process.exitCode = 1;
  });
}
