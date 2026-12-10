/** Озвучка через speechSynthesis (голос es-ES). */

const PREFERRED = ['Mónica (Enhanced)', 'Monica (Enhanced)', 'Mónica (Premium)', 'Jorge (Enhanced)', 'Mónica', 'Monica', 'Jorge', 'Marisol', 'Google español', 'Microsoft Elvira', 'Microsoft Alvaro'];

export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

export function spanishVoices(): SpeechSynthesisVoice[] {
  if (!speechSupported()) return [];
  const all = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es'));
  const score = (v: SpeechSynthesisVoice) => {
    let s = 0;
    if (v.lang === 'es-ES' || v.lang === 'es_ES') s += 100;
    if (/enhanced|premium|mejorad/i.test(v.name)) s += 50;
    const i = PREFERRED.findIndex((p) => v.name.startsWith(p));
    if (i >= 0) s += 40 - i;
    if (v.localService) s += 5;
    return s;
  };
  return all.sort((a, b) => score(b) - score(a));
}

/** Голоса грузятся асинхронно: ждём событие voiceschanged (не дольше 1,5 с). */
export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!speechSupported()) return Promise.resolve([]);
  const now = spanishVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(spanishVoices());
    window.speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1500);
  });
}

export function speak(text: string, opts: { rate?: number; voiceURI?: string } = {}): Promise<void> {
  if (!speechSupported()) return Promise.resolve();
  const synth = window.speechSynthesis;
  synth.cancel();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    const voices = spanishVoices();
    const v = voices.find((x) => x.voiceURI === opts.voiceURI) ?? voices[0];
    if (v) u.voice = v;
    u.lang = v?.lang ?? 'es-ES';
    u.rate = opts.rate ?? 0.85;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    synth.speak(u);
  });
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
}

/** Делит текст на фразы для повтора по одной. */
export function splitPhrases(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
