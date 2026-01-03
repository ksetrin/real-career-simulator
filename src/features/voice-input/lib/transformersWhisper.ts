import { isHallucination } from './apiWhisper';

const LANGUAGE_NAMES: Record<'ru' | 'en', string> = {
  ru: 'russian',
  en: 'english',
};

export const MODEL_SIZES = {
  tiny: 'Xenova/whisper-tiny',
  small: 'Xenova/whisper-small',
} as const;

export type ModelSize = keyof typeof MODEL_SIZES;

type AnyPipeline = (input: unknown, options?: Record<string, unknown>) => Promise<{ text: string }>;

const pipelines: Partial<Record<ModelSize, AnyPipeline>> = {};

export const loadTransformersModel = async (
  size: ModelSize,
  onProgress?: (pct: number) => void,
): Promise<void> => {
  if (pipelines[size]) return;

  const { pipeline, env } = await import('@huggingface/transformers');
  env.allowLocalModels = false;

  const pipe = await pipeline('automatic-speech-recognition', MODEL_SIZES[size], {
    dtype: 'fp32',
    progress_callback: (info: unknown) => {
      if (
        onProgress &&
        info !== null &&
        typeof info === 'object' &&
        'progress' in info &&
        typeof (info as Record<string, unknown>).progress === 'number'
      ) {
        onProgress(Math.round((info as Record<string, unknown>).progress as number));
      }
    },
  });

  pipelines[size] = pipe as unknown as AnyPipeline;
};

export const isModelLoaded = (size: ModelSize): boolean => !!pipelines[size];

export const transcribeLocally = async (
  audioBlob: Blob,
  language: 'auto' | 'ru' | 'en',
  size: ModelSize,
): Promise<string> => {
  const pipe = pipelines[size];
  if (!pipe) throw new Error(`Model ${size} is not loaded`);

  const url = URL.createObjectURL(audioBlob);
  try {
    const options: Record<string, unknown> = {
      chunk_length_s: 30,
      stride_length_s: 5,
    };
    if (language !== 'auto') {
      options.language = LANGUAGE_NAMES[language];
    }
    const result = await pipe(url, options);
    const text = result.text?.trim() ?? '';
    return isHallucination(text) ? '' : text;
  } finally {
    URL.revokeObjectURL(url);
  }
};

export const clearTransformersCache = async (): Promise<void> => {
  const cacheNames = await caches.keys();
  const hfCaches = cacheNames.filter(
    name => name.toLowerCase().includes('transformers') ||
            name.toLowerCase().includes('huggingface') ||
            name.toLowerCase().includes('onnx') ||
            name.toLowerCase().includes('xenova')
  );
  await Promise.all(hfCaches.map(name => caches.delete(name)));
  for (const key of Object.keys(MODEL_SIZES) as ModelSize[]) {
    delete pipelines[key];
  }
};
