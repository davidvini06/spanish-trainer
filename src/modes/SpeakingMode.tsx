import { useEffect, useMemo, useRef, useState } from 'react';
import { LISTENING } from '../content/listening';
import { UNIT_TITLES } from '../content/index';
import { VoiceSettings, useSpeak } from '../components/Speak';
import { useSectionUnits } from '../components/UnitPicker';
import { RECOGNITION_ERRORS, listenOnce, recognitionSupported } from '../lib/recognition';
import type { SectionId, UnitId } from '../lib/types';
import { diffScore, diffWords, type DiffToken } from '../lib/wordDiff';
import { useAppState } from '../state/AppState';
import { recordItem } from '../state/store';
import { DiffView } from './ListeningMode';

interface Phrase { text: string; unit: UnitId }

function phrasesFor(units: readonly UnitId[]): Phrase[] {
  const seen = new Set<string>();
  const out: Phrase[] = [];
  for (const l of LISTENING)
    if (units.includes(l.unit))
      for (const x of l.lines)
        for (const s of x.text.split(/(?<=[.!?])\s+/)) {
          const n = s.split(' ').length;
          if (n >= 3 && n <= 12 && !seen.has(s)) {
            seen.add(s);
            out.push({ text: s, unit: l.unit });
          }
        }
  return out;
}

function Recorder({ text }: { text: string }) {
  const say = useSpeak();
  const [url, setUrl] = useState<string>();
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [err, setErr] = useState<string>();
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  useEffect(() => setUrl(undefined), [text]);
  const start = async () => {
    setErr(undefined);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setUrl(URL.createObjectURL(new Blob(chunks, { type: mr.mimeType })));
        setRec(null);
      };
      mr.start();
      setRec(mr);
    } catch {
      setErr('Нет доступа к микрофону.');
    }
  };
  if (typeof MediaRecorder === 'undefined') return <p className="warning">Браузер не умеет записывать звук.</p>;
  return (
    <div className="panel">
      <div className="panel-title">Запиши и сравни</div>
      <p className="muted small">Запись остаётся только в этой вкладке браузера, никуда не отправляется и не сохраняется.</p>
      <div className="row">
        {!rec ? <button className="btn primary" onClick={() => void start()}>● Записать</button> : <button className="btn danger" onClick={() => rec.stop()}>■ Стоп</button>}
        <button className="btn" onClick={() => void say(text)}>▶ Эталон</button>
        {url && <audio controls src={url} />}
      </div>
      {err && <p className="bad-text">{err}</p>}
    </div>
  );
}

export function SpeakingMode({ section }: { section: SectionId }) {
  const units = useSectionUnits(section);
  const all = useMemo(() => phrasesFor(units), [units.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const { update } = useAppState();
  const say = useSpeak();
  const [i, setI] = useState(0);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState<string>();
  const [diff, setDiff] = useState<DiffToken[]>();
  const [err, setErr] = useState<string>();
  const [interim, setInterim] = useState('');
  const stopRef = useRef<() => void>(() => {});
  const supported = recognitionSupported();
  const p = all[i % Math.max(all.length, 1)];

  const reset = () => { setHeard(undefined); setDiff(undefined); setErr(undefined); };
  const go = (d: number) => { reset(); setI((i + d + all.length) % all.length); };
  const random = () => { reset(); setI(Math.floor(Math.random() * all.length)); };

  const start = async () => {
    if (listening) return;
    reset();
    setInterim('');
    setListening(true);
    const h = listenOnce('es-ES', setInterim);
    stopRef.current = h.stop;
    try {
      const alts = await h.promise;
      if (!alts.length) { setErr(RECOGNITION_ERRORS['no-speech'] + ' Если так каждый раз — см. подсказку ниже.'); return; }
      // лучший из вариантов распознавания
      const best = alts.map((a) => ({ a, d: diffWords(p.text, a) })).sort((x, y) => diffScore(y.d, false).ok - diffScore(x.d, false).ok)[0];
      setHeard(best.a);
      setDiff(best.d);
      const s = diffScore(best.d, false);
      update((dd) => recordItem(dd, section, 'pr', p.unit, { text: p.text, blanks: [] }, s.ok === s.total, best.a));
    } catch (e) {
      const code = (e as Error).message;
      setErr(RECOGNITION_ERRORS[code] ?? `Ошибка распознавания: ${code}`);
    } finally {
      setListening(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      if (e.code === 'Space' && supported) { e.preventDefault(); if (listening) stopRef.current(); else void start(); }
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'p' || e.key === 'з') void say(p.text);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!p) return <p className="card muted">Для выбранных юнитов нет фраз.</p>;
  const s = diff && diffScore(diff, false);
  return (
    <div className="speaking">
      <div className="warning small">
        Это проверка <b>понятности</b>: распознаёт ли браузер ваши слова. Это не оценка акцента — распознаватель часто «додумывает» слова.
        В Chrome звук для распознавания отправляется на сервер Google; в Safari — может обрабатываться на устройстве или на сервере Apple.
        Ударения при сравнении не учитываются.
      </div>
      <VoiceSettings />
      <div className="card">
        <div className="row">
          <span className="muted small">Юнит {p.unit} · {UNIT_TITLES[p.unit]} · фраза {(i % all.length) + 1} из {all.length}</span>
        </div>
        <p className="speak-phrase" lang="es">{p.text}</p>
        <div className="row">
          <button className="btn" onClick={() => void say(p.text)}>▶ Послушать <kbd>P</kbd></button>
          {supported && (
            !listening ? <button className="btn primary" onClick={(e) => { e.currentTarget.blur(); void start(); }}>🎤 Сказать <kbd>Space</kbd></button> : <button className="btn danger" onClick={() => stopRef.current()}>■ Готово</button>
          )}
          <button className="btn" onClick={() => go(-1)}>← </button>
          <button className="btn" onClick={() => go(1)}>Дальше →</button>
          <button className="btn" onClick={random}>Случайная</button>
        </div>
        {listening && <p className="muted">🎙 Слушаю… говорите. {interim && <span lang="es">«{interim}»</span>}</p>}
        {err && (
          <div className="bad-text">
            <p>{err}</p>
            <ul className="small muted">
              <li>Chrome: значок микрофона в адресной строке → «Разрешить». Нужен интернет (распознавание идёт на сервере Google).</li>
              <li>Safari: включите диктовку — Системные настройки → Клавиатура → Диктовка.</li>
              <li>Brave, Arc, Opera и другие «хромоподобные» браузеры часто не дают распознавание — откройте в Google Chrome.</li>
              <li>Проверьте, что выбран правильный микрофон: Системные настройки → Звук → Вход.</li>
            </ul>
          </div>
        )}
        {diff && s && (
          <>
            <p className="muted small">Распознано: «{heard}»</p>
            <p className={s.ok === s.total ? 'ok-text' : 'warn-text'}>Понятно слов: {s.ok} из {s.total}{s.ok === s.total ? ' — отлично!' : ''}</p>
            <DiffView diff={diff} />
            <p className="muted small">Красным — слова, которые распознаватель не понял или услышал иначе (снизу — что он услышал).</p>
          </>
        )}
      </div>
      {!supported && (
        <p className="warning">
          Ваш браузер (например, Firefox) не умеет распознавать речь. Для проверки откройте тренажёр в Chrome или Safari. А пока — запишите себя и сравните с эталоном на слух.
        </p>
      )}
      <Recorder text={p.text} />
    </div>
  );
}
