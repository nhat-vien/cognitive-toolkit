import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildRequestPayload,
  buildVertexGenerateContentPayload,
  encodingToExtension,
  isVertexGenerateContentModel,
  loadConfig,
  normalizeAudioEncoding,
  parseCliArgs,
  parseEnvFile,
  parsePauseSegments,
  splitTextIntoUtf8Chunks,
  stitchWavBuffersWithSilence,
} from './tts-chirp3.mjs';

test('parseEnvFile handles comments, quotes, and empty lines', () => {
  const parsed = parseEnvFile(`
    # comment
    GOOGLE_CLOUD_TTS_API_KEY="AIzaTestKey123"
    GOOGLE_APPLICATION_CREDENTIALS='./sa.json'
    EMPTY_VAR=
  `);
  assert.equal(parsed.GOOGLE_CLOUD_TTS_API_KEY, 'AIzaTestKey123');
  assert.equal(parsed.GOOGLE_APPLICATION_CREDENTIALS, './sa.json');
  assert.equal(parsed.EMPTY_VAR, '');
});

test('loadConfig returns Chirp 3 HD Vietnamese defaults', () => {
  const cfg = loadConfig();
  assert.equal(cfg.languageCode, 'vi-VN');
  assert.ok(cfg.voiceName.includes('Chirp3-HD'));
  assert.equal(cfg.audioEncoding, 'MP3');
  assert.equal(cfg.sampleRateHertz, 24000);
});

test('normalizeAudioEncoding and encodingToExtension map formats cleanly', () => {
  assert.equal(normalizeAudioEncoding('mp3'), 'MP3');
  assert.equal(normalizeAudioEncoding('wav'), 'LINEAR16');
  assert.equal(normalizeAudioEncoding('ogg'), 'OGG_OPUS');
  assert.equal(encodingToExtension('MP3'), '.mp3');
  assert.equal(encodingToExtension('LINEAR16'), '.wav');
  assert.equal(encodingToExtension('OGG_OPUS'), '.ogg');
});

test('parsePauseSegments extracts [Nghỉ Xs], [Pause Xs], and SSML <break> tags', () => {
  const segments = parsePauseSegments(
    '<speak>Hãy hít vào thật sâu. [Nghỉ 5s] Thở ra nhẹ nhàng. <break time="3.5s"/> Thả lỏng đôi vai. <break time="500ms"/></speak>',
  );
  assert.deepEqual(segments, [
    { type: 'text', value: 'Hãy hít vào thật sâu.' },
    { type: 'pause', seconds: 5 },
    { type: 'text', value: 'Thở ra nhẹ nhàng.' },
    { type: 'pause', seconds: 3.5 },
    { type: 'text', value: 'Thả lỏng đôi vai.' },
    { type: 'pause', seconds: 0.5 },
  ]);
});

test('splitTextIntoUtf8Chunks respects UTF-8 byte limits for Vietnamese text', () => {
  const sentence = 'Hãy thả lỏng cơ thể và lắng nghe hơi thở nhẹ nhàng. ';
  const longText = sentence.repeat(30);
  const chunks = splitTextIntoUtf8Chunks(longText, 300);
  assert.ok(chunks.length > 3);
  for (const chunk of chunks) {
    assert.ok(Buffer.byteLength(chunk, 'utf8') <= 300);
  }
});

test('buildRequestPayload clamps speakingRate and formats Chirp 3 HD body', () => {
  const payload = buildRequestPayload({
    text: 'Xin chào',
    ssml: null,
    languageCode: 'vi-VN',
    voiceName: 'vi-VN-Chirp3-HD-Charon',
    audioEncoding: 'MP3',
    speakingRate: 0.85,
    sampleRateHertz: 24000,
  });
  assert.deepEqual(payload, {
    input: { text: 'Xin chào' },
    voice: { languageCode: 'vi-VN', name: 'vi-VN-Chirp3-HD-Charon' },
    audioConfig: {
      audioEncoding: 'MP3',
      speakingRate: 0.85,
      sampleRateHertz: 24000,
    },
  });
});

test('buildRequestPayload auto-switches to Gemini-TTS when prompt is provided', () => {
  const payload = buildRequestPayload({
    text: 'Hãy hít thở thật sâu.',
    ssml: null,
    prompt: 'Đọc thật chậm rãi, trầm ấm, dịu dàng như dẫn thiền.',
    modelName: null,
    languageCode: 'vi-VN',
    voiceName: 'vi-VN-Chirp3-HD-Aoede',
    audioEncoding: 'MP3',
    speakingRate: 0.9,
    sampleRateHertz: 24000,
  });
  assert.deepEqual(payload, {
    input: {
      text: 'Hãy hít thở thật sâu.',
      prompt: 'Đọc thật chậm rãi, trầm ấm, dịu dàng như dẫn thiền.',
    },
    voice: {
      languageCode: 'vi-VN',
      name: 'Aoede',
      modelName: 'gemini-2.5-flash-tts',
    },
    audioConfig: {
      audioEncoding: 'MP3',
      speakingRate: 0.9,
      sampleRateHertz: 24000,
    },
  });
});

test('isVertexGenerateContentModel and buildVertexGenerateContentPayload support gemini-3.8-flash-tts', () => {
  assert.equal(isVertexGenerateContentModel('gemini-3.8-flash-tts'), true);
  assert.equal(isVertexGenerateContentModel('gemini-2.5-pro-tts'), false);
  const payload = buildVertexGenerateContentPayload({
    text: 'Hãy hít thở thật sâu.',
    prompt: 'Đọc thật chậm rãi, trầm ấm.',
    languageCode: 'vi-VN',
    voiceName: 'vi-VN-Chirp3-HD-Aoede',
  });
  assert.deepEqual(payload, {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: 'Hãy hít thở thật sâu.',
            speechMetadata: { style: 'Đọc thật chậm rãi, trầm ấm.' },
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } },
        languageCode: 'vi-VN',
      },
    },
  });
});

test('stitchWavBuffersWithSilence creates valid RIFF WAVE with exact silence duration', () => {
  const makeMiniWav = (samples) => {
    const pcm = Buffer.alloc(samples * 2, 0x01);
    const header = Buffer.alloc(44);
    header.write('RIFF', 0, 'ascii');
    header.writeUInt32LE(36 + pcm.length, 4);
    header.write('WAVE', 8, 'ascii');
    header.write('fmt ', 12, 'ascii');
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(1, 22);
    header.writeUInt32LE(1000, 24); // 1000 Hz for easy arithmetic
    header.writeUInt32LE(2000, 28);
    header.writeUInt16LE(2, 32);
    header.writeUInt16LE(16, 34);
    header.write('data', 36, 'ascii');
    header.writeUInt32LE(pcm.length, 40);
    return Buffer.concat([header, pcm]);
  };

  const stitched = stitchWavBuffersWithSilence(
    [
      { type: 'wav', buffer: makeMiniWav(100) },
      { type: 'silence', seconds: 0.5 }, // 500 samples = 1000 bytes
      { type: 'wav', buffer: makeMiniWav(100) },
    ],
    1000,
  );
  assert.equal(stitched.toString('ascii', 0, 4), 'RIFF');
  assert.equal(stitched.toString('ascii', 8, 12), 'WAVE');
  // 44 header + (100 + 500 + 100) * 2 bytes = 1444 bytes
  assert.equal(stitched.length, 44 + 700 * 2);
});

test('parseCliArgs parses flags and options cleanly', () => {
  const parsed = parseCliArgs([
    '--input',
    'script.txt',
    '--output',
    'voice/chirp3/out.wav',
    '--voice',
    'vi-VN-Chirp3-HD-Kore',
    '--rate',
    '0.88',
    '--format',
    'wav',
    '--dry-run',
  ]);
  assert.equal(parsed.input, 'script.txt');
  assert.equal(parsed.output, 'voice/chirp3/out.wav');
  assert.equal(parsed.voice, 'vi-VN-Chirp3-HD-Kore');
  assert.equal(parsed.rate, 0.88);
  assert.equal(parsed.format, 'wav');
  assert.equal(parsed.dryRun, true);
});
