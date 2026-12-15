import { useEffect, useMemo, useRef, useState } from 'react';
import { LIVE_RECORDINGS, gapTask, listeningFor, questionsTask, tfTask, type Listening } from '../content/listening';
import { UNIT_TITLES } from '../content/index';
import { AccentBar } from '../components/Accents';
import { TaskView } from '../components/TaskView';
import { VoiceSettings, useSpeak } from '../components/Speak';
import { useSectionUnits } from '../components/UnitPicker';
import { emptyValues, gradeTask, joinValues, type ItemResult, type Values } from '../lib/grade';
import { speechSupported, stopSpeaking } from '../lib/speech';
import type { SectionId, Task } from '../lib/types';
import { diffScore, diffWords, type DiffToken } from '../lib/wordDiff';
import { useAppState } from '../state/AppState';
import { recordItem } from '../state/store';

type Kind = 'dict' | 'gaps' | 'q' | 'tf' | 'live';
const KINDS: [Kind, string][] = [
  ['dict', 'Диктант'],
  ['gaps', 'Пропуски'],
  ['q', 'Вопросы'],
  ['tf', 'Верно / неверно'],
  ['live', 'Живые записи'],
];

export function DiffView({ diff }: { diff: DiffToken[] }) {
  return (
    <div className="diff" lang="es">
      {diff.map((t, i) => (
        <span key={i} className={`dw dw-${t.status}`} title={t.status === 'ok' ? '' : t.got ? `у вас: ${t.got}` : 'пропущено'}>
          {t.status === 'extra' ? <s>{t.word}</s> : t.word}
          {(t.status === 'wrong' || t.status === 'accent') && <sub>{t.got}</sub>}
        </span>
      ))}
    </div>
  );
}

export function Player({ l, showText }: { l: Listening; showText: boolean }) {
  const say = useSpeak();
  const [cur, setCur] = useState(-1);
  const stop = useRef(false);
  useEffect(() => () => stopSpeaking(), []);
  const playAll = async () => {
    stop.current = false;
    for (let i = 0; i < l.lines.length && !stop.current; i++) {
      setCur(i);
      await say(l.lines[i].text);
      await new Promise((r) => setTimeout(r, 350));
    }
    setCur(-1);
  };
  return (
    <div className="panel player">
      <div className="row">
        <button className="btn primary" onClick={() => void playAll()}>▶ Слушать всё</button>
        <button className="btn" onClick={() => { stop.current = true; stopSpeaking(); setCur(-1); }}>■ Стоп</button>
        <span className="muted small">Реплики можно переслушать по одной:</span>
        {l.lines.map((x, i) => (
          <button key={i} className={`chip ${cur === i ? 'active' : ''}`} onClick={() => { setCur(i); void say(x.text).then(() => setCur(-1)); }}>
            {x.sp ?? '▶'}{i + 1}
          </button>
        ))}
      </div>
      {showText && (
        <div className="transcript" lang="es">
          {l.lines.map((x, i) => (
            <p key={i} className={cur === i ? 'speaking' : ''}>{x.sp && <b>{x.sp}: </b>}{x.text}</p>
          ))}
        </div>
      )}
    </div>
  );
}

function Dictation({ l, section }: { l: Listening; section: SectionId }) {
  const say = useSpeak();
  const { update } = useAppState();
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [diff, setDiff] = useState<DiffToken[] | null>(null);
  const line = l.lines[i];
  const check = () => {
    const d = diffWords(line.text, text);
    setDiff(d);
    const s = diffScore(d);
    update((dd) => recordItem(dd, section, 'au1', l.unit, { text: line.text, blanks: [] }, s.ok === s.total && !d.some((t) => t.status === 'extra'), text));
  };
  const next = () => { setI((i + 1) % l.lines.length); setText(''); setDiff(null); };
  const s = diff && diffScore(diff);
  return (
    <div className="card">
      <div className="row">
        <b>Фраза {i + 1} из {l.lines.length}</b>
        <button className="btn" onClick={() => void say(line.text)}>▶ Прослушать</button>
        <button className="btn" onClick={() => void say(line.text, 0.7)}>🐢 Медленно</button>
      </div>
      <textarea
        className="writing-area"
        lang="es"
        rows={2}
        value={text}
        autoFocus
        placeholder="Запишите, что услышали…"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (diff) next(); else check(); }
        }}
      />
      <div className="row">
        {!diff ? <button className="btn primary" onClick={check}>Проверить <kbd>Enter</kbd></button> : <button className="btn primary" onClick={next}>Дальше <kbd>Enter</kbd></button>}
      </div>
      {diff && s && (
        <>
          <p className={s.ok === s.total ? 'ok-text' : 'bad-text'}>Верно слов: {s.ok} из {s.total}</p>
          <DiffView diff={diff} />
          <p className="muted small">Зелёный — верно, жёлтый — ошибка в ударении (снизу — как написано у вас), красный — ошибка или пропуск, зачёркнуто — лишнее слово.</p>
        </>
      )}
    </div>
  );
}

function Quiz({ task, section }: { task: Task; section: SectionId }) {
  const { update } = useAppState();
  const [values, setValues] = useState<Values>(() => emptyValues(task));
  const [results, setResults] = useState<ItemResult[] | undefined>();
  useEffect(() => { setValues(emptyValues(task)); setResults(undefined); }, [task]);
  const check = () => {
    const r = gradeTask(task, values);
    setResults(r);
    update((d) => task.items.reduce((nd, it, i) => recordItem(nd, section, task.type, task.unit, it, r[i].ok, joinValues(values[i])), d));
  };
  const ok = results?.filter((r) => r.ok).length;
  return (
    <div className="card" onKeyDown={(e) => { if (e.key === 'Enter' && !results) { e.preventDefault(); check(); } }}>
      <TaskView task={task} values={values} results={results} autoFocus={false} onChange={(i, j, v) => setValues((vs) => vs.map((row, a) => (a === i ? row.map((x, b) => (b === j ? v : x)) : row)))} />
      <div className="row">
        {!results ? <button className="btn primary" onClick={check}>Проверить <kbd>Enter</kbd></button> : <><b>{ok} / {task.items.length}</b><button className="btn" onClick={() => { setValues(emptyValues(task)); setResults(undefined); }}>Ещё раз</button></>}
      </div>
    </div>
  );
}

export function ListeningMode({ section }: { section: SectionId }) {
  const units = useSectionUnits(section);
  const list = listeningFor(units);
  const [id, setId] = useState(list[0]?.id);
  const [kind, setKind] = useState<Kind>('q');
  const [showText, setShowText] = useState(false);
  const [seed, setSeed] = useState(1);
  const l = list.find((x) => x.id === id) ?? list[0];
  const task = useMemo(() => (l ? (kind === 'gaps' ? gapTask(l, seed) : kind === 'q' ? questionsTask(l) : kind === 'tf' ? tfTask(l) : null) : null), [l, kind, seed]);
  useEffect(() => setShowText(false), [id, kind]);

  return (
    <div className="listening">
      {!speechSupported() && <p className="warning">Браузер не поддерживает озвучку (speechSynthesis). Откройте сайт в Safari или Chrome.</p>}
      <VoiceSettings />
      <p className="muted small">Тексты написаны специально для тренажёра (уровень A1) и озвучены синтезатором речи вашего браузера. Живые голоса носителей — во вкладке «Живые записи».</p>
      <div className="chips">
        {KINDS.map(([k, t]) => (
          <button key={k} className={`chip ${kind === k ? 'active' : ''}`} onClick={() => setKind(k)}>{t}</button>
        ))}
      </div>
      {kind === 'live' ? (
        <div className="card">
          <p>Ссылки на свободно лицензированные записи носителей. Файлы не скачиваются и не хранятся в тренажёре — слушайте на сайте источника; автор и лицензия указаны на странице каждого файла.</p>
          <ul className="live-list">
            {LIVE_RECORDINGS.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a>
                <div className="muted small">Автор: {r.author} · Лицензия: {r.license}</div>
              </li>
            ))}
          </ul>
        </div>
      ) : !l ? (
        <p className="card muted">Для выбранных юнитов нет текстов.</p>
      ) : (
        <div className="practice-layout">
          <aside className="type-list">
            {list.map((x) => (
              <button key={x.id} className={`type-btn ${x.id === l.id ? 'active' : ''}`} onClick={() => setId(x.id)} title={UNIT_TITLES[x.unit]}>
                <span className="type-num">{x.unit}</span><span className="type-title">{x.title}</span>
              </button>
            ))}
          </aside>
          <section className="practice-main">
            <h2>{l.title}</h2>
            <Player l={l} showText={showText && kind !== 'dict'} />
            {kind !== 'dict' && (
              <label className="row small muted">
                <input type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} /> показать текст (лучше — после ответа)
              </label>
            )}
            {kind === 'dict' && <Dictation key={l.id} l={l} section={section} />}
            {task && <Quiz task={task} section={section} />}
            {kind === 'gaps' && <button className="btn" onClick={() => setSeed(seed + 1)}>Другие пропуски</button>}
            <AccentBar />
          </section>
        </div>
      )}
    </div>
  );
}
