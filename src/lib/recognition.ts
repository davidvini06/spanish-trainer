/** Распознавание речи (Web Speech API, есть в Chrome/Edge/Safari; в Firefox нет). */

interface RecAlt { transcript: string; confidence: number }
interface RecEvent { results: ArrayLike<ArrayLike<RecAlt> & { isFinal: boolean }> }
interface Rec {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: RecEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecCtor = new () => Rec;

function ctor(): RecCtor | undefined {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export const recognitionSupported = () => !!ctor();

export const RECOGNITION_ERRORS: Record<string, string> = {
  'not-allowed': 'Нет доступа к микрофону — разрешите его в настройках браузера (значок в адресной строке).',
  'service-not-allowed': 'Браузер запретил распознавание речи.',
  'no-speech': 'Ничего не услышано — попробуйте ещё раз, ближе к микрофону.',
  'audio-capture': 'Микрофон не найден.',
  network: 'Нет связи с сервером распознавания (нужен интернет).',
  aborted: 'Остановлено.',
};

/** Слушает одну фразу; возвращает варианты распознавания (лучший — первый). */
export function listenOnce(lang = 'es-ES'): { promise: Promise<string[]>; stop: () => void } {
  const C = ctor();
  if (!C) return { promise: Promise.reject(new Error('unsupported')), stop: () => {} };
  const rec = new C();
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 5;
  rec.continuous = false;
  const promise = new Promise<string[]>((resolve, reject) => {
    let got: string[] = [];
    rec.onresult = (e) => {
      const r = e.results[0];
      got = Array.from({ length: r.length }, (_, i) => r[i].transcript);
    };
    rec.onerror = (e) => reject(new Error(e.error));
    rec.onend = () => resolve(got);
  });
  rec.start();
  return { promise, stop: () => rec.stop() };
}
