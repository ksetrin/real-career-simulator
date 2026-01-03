const DEFAULT_SILENCE_THRESHOLD = 0.015;
const DEFAULT_SILENCE_DURATION_MS = 900;
const MIN_SPEECH_DURATION_MS = 600;   // don't flush segments shorter than this
const RECORDER_WARMUP_MS = 250;       // wait before flushing after recorder starts
const ANALYSER_FFT_SIZE = 2048;
const POLL_INTERVAL_MS = 50;

function getSupportedMimeType(): string {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

export interface EnergyVadOptions {
  silenceThreshold?: number;
  silenceDurationMs?: number;
}

export class EnergyVad {
  private readonly silenceThreshold: number;
  private readonly silenceDurationMs: number;
  private readonly onChunkReady: (blob: Blob) => void;
  private readonly mimeType: string;

  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private chunks: BlobPart[] = [];
  private isSpeaking = false;
  private silenceStart: number | null = null;
  private speechStart: number | null = null;
  private recorderStartTime = 0;
  private stopped = false;
  private pollIntervalId: ReturnType<typeof setInterval> | null = null;

  constructor(onChunkReady: (blob: Blob) => void, options: EnergyVadOptions = {}) {
    this.onChunkReady = onChunkReady;
    this.silenceThreshold = options.silenceThreshold ?? DEFAULT_SILENCE_THRESHOLD;
    this.silenceDurationMs = options.silenceDurationMs ?? DEFAULT_SILENCE_DURATION_MS;
    this.mimeType = getSupportedMimeType();
  }

  async start(): Promise<void> {
    this.stopped = false;
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    try {
      this.audioContext = new AudioContext();
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
    } catch {
      this.stream.getTracks().forEach(t => t.stop());
      throw new Error('Не удалось инициализировать аудио. Проверьте что микрофон не занят другим приложением.');
    }

    const source = this.audioContext.createMediaStreamSource(this.stream);
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = ANALYSER_FFT_SIZE;
    source.connect(this.analyser);

    this.startRecorder();
    this.pollAudioLevel();
  }

  private startRecorder(): void {
    if (!this.stream || this.stopped) return;
    this.chunks = [];
    this.recorderStartTime = Date.now();

    const options = this.mimeType ? { mimeType: this.mimeType } : {};
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(this.stream, options);
    } catch {
      recorder = new MediaRecorder(this.stream);
    }

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };

    recorder.onstop = () => {
      if (this.chunks.length > 0 && !this.stopped) {
        const blobType = this.mimeType || 'audio/webm';
        const blob = new Blob(this.chunks, { type: blobType });
        this.onChunkReady(blob);
      }
      this.chunks = [];
      if (!this.stopped) this.startRecorder();
    };

    recorder.start();
    this.mediaRecorder = recorder;
  }

  private getRms(): number {
    if (!this.analyser) return 0;
    const buffer = new Float32Array(this.analyser.fftSize);
    this.analyser.getFloatTimeDomainData(buffer);
    let sum = 0;
    for (let i = 0; i < buffer.length; i++) sum += buffer[i] * buffer[i];
    return Math.sqrt(sum / buffer.length);
  }

  private pollAudioLevel(): void {
    this.pollIntervalId = setInterval(() => {
      if (this.stopped) {
        if (this.pollIntervalId !== null) clearInterval(this.pollIntervalId);
        return;
      }
      const rms = this.getRms();
      const now = Date.now();

      if (rms >= this.silenceThreshold) {
        if (!this.isSpeaking) {
          this.isSpeaking = true;
          this.speechStart = now;
        }
        this.silenceStart = null;
      } else if (this.isSpeaking) {
        if (this.silenceStart === null) {
          this.silenceStart = now;
        } else if (now - this.silenceStart >= this.silenceDurationMs) {
          const speechDuration = now - (this.speechStart ?? now);
          const warmupElapsed = now - this.recorderStartTime;

          this.isSpeaking = false;
          this.silenceStart = null;
          this.speechStart = null;

          // Only flush if speech was long enough and recorder has warmed up
          if (
            speechDuration >= MIN_SPEECH_DURATION_MS &&
            warmupElapsed >= RECORDER_WARMUP_MS &&
            this.mediaRecorder?.state === 'recording'
          ) {
            this.mediaRecorder.stop();
          }
        }
      }
    }, POLL_INTERVAL_MS);
  }

  stop(): void {
    this.stopped = true;
    if (this.pollIntervalId !== null) {
      clearInterval(this.pollIntervalId);
      this.pollIntervalId = null;
    }
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try { this.mediaRecorder.stop(); } catch { /* ignore */ }
    }
    this.stream?.getTracks().forEach(t => t.stop());
    this.audioContext?.close().catch(() => {});
    this.audioContext = null;
    this.analyser = null;
    this.mediaRecorder = null;
    this.stream = null;
  }
}
