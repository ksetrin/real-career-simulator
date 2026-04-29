const HALLUCINATION_PATTERNS = [
  /^\s*\[.*\]\s*$/,
  /^\s*\(.*\)\s*$/,
  /продолжение следует/i,
  /subtitles by/i,
  /to be continued/i,
  /амара\.орг/i,
  /субтитры/i,
  /музыкальная заставка/i,
  /тихая музыка/i,
  /мягкая музыка/i,
  /спокойная музыка/i,
  /фоновая музыка/i,
  /background music/i,
  /soft music/i,
  // Whisper silence hallucinations — short filler phrases generated for empty/near-silent audio
  /^\s*thank you[.!,]?\s*$/i,
  /^\s*thanks[.!,]?\s*$/i,
  /^\s*okay[.!,]?\s*$/i,
  /^\s*ok[.!,]?\s*$/i,
  /^\s*you[.!,]?\s*$/i,
  /^\s*bye[.!,]?\s*$/i,
  /^\s*goodbye[.!,]?\s*$/i,
  /^\s*hmm+[.!,]?\s*$/i,
  /^\s*uh+[.!,]?\s*$/i,
  /^\s*um+[.!,]?\s*$/i,
  /^\s*[.…,!?]+\s*$/,
];

export const isHallucination = (text: string): boolean => {
  const t = text.trim();
  if (t.length < 2) return true;
  return HALLUCINATION_PATTERNS.some(p => p.test(t));
};

const deriveAudioEndpoint = (url: string): string => {
  if (url.includes('/chat/completions')) return url.replace('/chat/completions', '/audio/transcriptions');
  if (url.includes('/chat')) return url.replace('/chat', '/audio/transcriptions');
  return url;
};

export const transcribeWithApi = async (
  audioBlob: Blob,
  audioEndpointUrl: string,
  apiKey: string,
  audioModel: string,
  language: 'auto' | 'ru' | 'en',
): Promise<string> => {
  const endpoint = deriveAudioEndpoint(audioEndpointUrl);
  const ext = audioBlob.type.includes('ogg') ? 'audio.ogg' : 'audio.webm';

  const formData = new FormData();
  formData.append('file', audioBlob, ext);
  formData.append('model', audioModel);
  if (language !== 'auto') formData.append('language', language);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => response.statusText);
    throw new Error(`Transcription API error ${response.status}: ${text}`);
  }

  const data = await response.json() as { text?: string };
  const text = data.text?.trim() ?? '';
  return isHallucination(text) ? '' : text;
};
