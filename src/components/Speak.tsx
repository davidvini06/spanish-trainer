import { useEffect, useState } from 'react';
import { loadVoices, speak, speechSupported } from '../lib/speech';
import { useAppState } from '../state/AppState';

export function useSpeak() {
  const { data } = useAppState();
  const { rate, voiceURI } = data.settings;
  return (text: string, r?: number) => speak(text, { rate: r ?? rate, voiceURI });
}

export function SpeakButton({ text, small, label }: { text: string; small?: boolean; label?: string }) {
  const say = useSpeak();
  if (!speechSupported()) return null;
  return (
    <button type="button" className={`speak ${small ? 'speak-sm' : ''}`} title="Озвучить" onClick={() => void say(text)}>
      🔊{label ? ` ${label}` : ''}
    </button>
  );
}

/** Выбор голоса и скорости. */
export function VoiceSettings() {
  const { data, update } = useAppState();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    void loadVoices().then(setVoices);
  }, []);
  if (!speechSupported()) return <p className="warning">Браузер не умеет озвучивать текст (speechSynthesis).</p>;
  const s = data.settings;
  return (
    <div className="row voice-settings">
      <label className="muted small">Голос</label>
      <select className="select" value={s.voiceURI ?? voices[0]?.voiceURI ?? ''} onChange={(e) => update((d) => ({ ...d, settings: { ...d.settings, voiceURI: e.target.value } }))}>
        {voices.length === 0 && <option value="">нет испанских голосов</option>}
        {voices.map((v) => (
          <option key={v.voiceURI} value={v.voiceURI}>
            {v.name} · {v.lang}
          </option>
        ))}
      </select>
      <label className="muted small">Скорость {s.rate.toFixed(2)}</label>
      <input type="range" min={0.7} max={1} step={0.05} value={s.rate} onChange={(e) => update((d) => ({ ...d, settings: { ...d.settings, rate: Number(e.target.value) } }))} />
      <button type="button" className="btn" onClick={() => void speak('Hola, me llamo Lucía. Son las nueve menos cuarto.', { rate: s.rate, voiceURI: s.voiceURI })}>
        Проверить
      </button>
      {voices.length > 0 && !/es[-_]ES/.test(voices[0].lang) && <span className="warn-text small">Нет голоса es-ES — в macOS: Системные настройки → Универсальный доступ → Устная речь → Голоса.</span>}
    </div>
  );
}
