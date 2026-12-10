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

/**
 * Слушает фразу. Непрерывный режим + промежуточные результаты: Safari часто отдаёт только interim,
 * а Chrome в одиночном режиме обрывается, если начать говорить не сразу.
 * Останавливается сам через `silenceMs` тишины после последних слов или через `maxMs`.
 */
export function listenOnce(
  lang = 'es-ES',
  onInterim?: (text: string) => void,
  { silenceMs = 1600, maxMs = 12000 } = {},
): { promise: Promise<string[]>; stop: () => void } {
  const C = ctor();
  if (!C) return { promise: Promise.reject(new Error('unsupported')), stop: () => {} };
  const rec = new C();
  rec.lang = lang;
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  rec.continuous = true;
  let silence: ReturnType<typeof setTimeout> | undefined;
  const hard = setTimeout(() => rec.stop(), maxMs);
  const promise = new Promise<string[]>((resolve, reject) => {
    let alts: string[] = [];
    let failed = false;
    rec.onresult = (e) => {
      // склеиваем все сегменты; для первого берём все альтернативы
      const res = Array.from(e.results as ArrayLike<ArrayLike<RecAlt>>);
      const head = res.map((r) => r[0]?.transcript ?? '').join(' ').replace(/\s+/g, ' ').trim();
      const extra: string[] = [];
      if (res.length === 1) for (let k = 1; k < res[0].length; k++) extra.push(res[0][k].transcript.trim());
      alts = [head, ...extra].filter(Boolean);
      onInterim?.(head);
      clearTimeout(silence);
      silence = setTimeout(() => rec.stop(), silenceMs);
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return; // решим в onend
      failed = true;
      reject(new Error(e.error));
    };
    rec.onend = () => {
      clearTimeout(silence);
      clearTimeout(hard);
      if (!failed) resolve(alts);
    };
  });
  try {
    rec.start();
  } catch (e) {
    clearTimeout(hard);
    return { promise: Promise.reject(e instanceof Error ? e : new Error(String(e))), stop: () => {} };
  }
  return { promise, stop: () => rec.stop() };
}
