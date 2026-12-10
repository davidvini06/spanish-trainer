import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { wordsFor } from '../content';
import type { Word } from '../content/words';
import { AccentBar } from '../components/Accents';
import { Marked } from '../components/TaskView';
import { useSpeak, SpeakButton } from '../components/Speak';
import { UnitPicker, useSectionUnits } from '../components/UnitPicker';
import { boxHistogram, countLearned, pickNext, review } from '../lib/leitner';
import { checkBlank, checkRu, type CheckResult } from '../lib/normalize';
import type { SectionId } from '../lib/types';
import { useAppState } from '../state/AppState';

type Dir = 'ru-es' | 'es-ru' | 'mix';

/** Испанские варианты: «guapo / guapa» → и пара целиком, и каждое слово; артикль у существительных обязателен. */
export function esAccepts(w: Word): string[] {
  return [w.es, ...(w.accept ?? [])];
}

export function CardsMode({ section }: { section: SectionId }) {
  const { data, update } = useAppState();
  const units = useSectionUnits(section);
  const all = useMemo(() => wordsFor(units), [units.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const topics = useMemo(() => [...new Set(all.map((w) => `${w.unit}|${w.topic}`))], [all]);
  const [topic, setTopic] = useState<string>('all');
  const [dir, setDir] = useState<Dir>('ru-es');
  const words = useMemo(() => (topic === 'all' ? all : all.filter((w) => `${w.unit}|${w.topic}` === topic)), [all, topic]);
  const deck = data.deck[section];
  const ids = useMemo(() => words.flatMap((w) => (dir === 'mix' ? [`${w.id}>es`, `${w.id}>ru`] : [`${w.id}>${dir === 'ru-es' ? 'es' : 'ru'}`])), [words, dir]);
  const [cur, setCur] = useState<string | undefined>();
  const [input, setInput] = useState('');
  const [res, setRes] = useState<{ ok: boolean; r?: CheckResult } | null>(null);
  const last = useRef<string | undefined>(undefined);
  const say = useSpeak();
  const inputRef = useRef<HTMLInputElement>(null);

  const next = useCallback(() => {
    const id = pickNext(ids, deck, Math.random, last.current);
    last.current = id;
    setCur(id);
    setInput('');
    setRes(null);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [ids, deck]);

  useEffect(() => {
    next();
    // перезапуск только при смене набора карточек
  }, [ids.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const word = cur ? words.find((w) => cur.startsWith(w.id + '>')) : undefined;
  const toEs = cur?.endsWith('>es');

  const check = () => {
    if (!word || res) return;
    let ok: boolean;
    let r: CheckResult | undefined;
    if (toEs) {
      r = checkBlank(input, esAccepts(word));
      ok = r.verdict === 'ok';
    } else ok = checkRu(input, word.ru);
    setRes({ ok, r });
    update((d) => ({ ...d, deck: { ...d.deck, [section]: review(d.deck[section], cur!, ok) } }));
    if (data.settings.autoSpeak) void say(word.es.split(' / ')[0]);
  };

  /** «Засчитать»: ответ по смыслу верный, но проверка не узнала (синоним). */
  const override = () => {
    if (!res || res.ok || !cur) return;
    update((d) => {
      const dk = { ...d.deck[section] };
      const prev = dk[cur];
      // откатываем «не знал» и ставим «знал»
      dk[cur] = { box: 2, reviews: prev?.reviews ?? 1 };
      return { ...d, deck: { ...d.deck, [section]: dk } };
    });
    setRes({ ok: true });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (res) next();
        else check();
      } else if (e.altKey && e.code === 'KeyK' && res && !res.ok) {
        e.preventDefault();
        override();
      } else if (e.altKey && e.code === 'KeyS' && word) {
        e.preventDefault();
        void say(word.es.split(' / ')[0]);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const hist = boxHistogram(ids, deck);
  const learned = countLearned(ids, deck);

  return (
    <div className="cards">
      {section === 'zachet' && <UnitPicker />}
      <div className="row">
        <select className="select" value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Тема">
          <option value="all">Все темы ({all.length})</option>
          {topics.map((t) => {
            const [u, name] = t.split('|');
            return (
              <option key={t} value={t}>
                Юнит {u}: {name} ({all.filter((w) => `${w.unit}|${w.topic}` === t).length})
              </option>
            );
          })}
        </select>
        <div className="chips" style={{ margin: 0 }}>
          {(['ru-es', 'es-ru', 'mix'] as Dir[]).map((d) => (
            <button key={d} type="button" className={`chip ${dir === d ? 'active' : ''}`} onClick={() => setDir(d)}>
              {d === 'ru-es' ? 'RU → ES' : d === 'es-ru' ? 'ES → RU' : 'вперемешку'}
            </button>
          ))}
        </div>
        <label className="push-right muted small">
          <input type="checkbox" checked={data.settings.autoSpeak} onChange={(e) => update((d) => ({ ...d, settings: { ...d.settings, autoSpeak: e.target.checked } }))} /> озвучивать ответ
        </label>
      </div>
      <div className="leitner">
        {hist.map((n, i) => (
          <div key={i} className="leitner-box" title={`Коробка ${i + 1}`}>
            <div className="leitner-bar" style={{ height: `${ids.length ? (100 * n) / ids.length : 0}%` }} />
            <span>{n}</span>
          </div>
        ))}
        <span className="muted small">выучено {learned} из {ids.length}</span>
      </div>
      {word ? (
        <div className={`card flash ${res ? (res.ok ? 'border-ok' : 'border-bad') : ''}`}>
          <div className="muted small">{toEs ? 'по-испански (существительные — с артиклем)' : 'по-русски'} · юнит {word.unit} · {word.topic}</div>
          <div className="flash-prompt">
            {toEs ? word.ru : word.es}
            {!toEs && <SpeakButton text={word.es.split(' / ')[0]} small />}
          </div>
          <input
            ref={inputRef}
            className="blank blank-full flash-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            readOnly={!!res}
            lang={toEs ? 'es' : 'ru'}
            autoComplete="off"
            spellCheck={false}
            aria-label="ответ"
          />
          {res && (
            <div className="item-feedback">
              {res.ok ? (
                <div className="fb ok-text">✓ верно</div>
              ) : res.r?.verdict === 'accent' ? (
                <div className="fb warn-text">почти: проверь ударение — <Marked s={res.r.input ?? ''} marks={res.r.marks ?? []} /></div>
              ) : (
                <div className="fb bad-text">неверно</div>
              )}
              <div className="flash-answer">
                <b>{word.es}</b> — {word.ru} <SpeakButton text={word.es.split(' / ')[0]} small />
              </div>
              {!res.ok && (
                <button type="button" className="btn small-btn" onClick={override}>
                  Я ответил верно — засчитать <kbd>⌥K</kbd>
                </button>
              )}
            </div>
          )}
          <div className="row actions">
            {!res ? <button type="button" className="btn primary" onClick={check}>Проверить <kbd>Enter</kbd></button> : <button type="button" className="btn primary" onClick={next}>Дальше <kbd>Enter</kbd></button>}
            <span className="muted small push-right"><kbd>⌥S</kbd> озвучить</span>
          </div>
        </div>
      ) : (
        <p className="card muted">В выбранных юнитах пока нет слов.</p>
      )}
      <AccentBar />
    </div>
  );
}
