import { useMemo, useState } from 'react';
import { KR_LISTENING_TOPICS, LISTENING, topicTexts } from '../content/listening';
import { blanksOf, listeningBlockFrom } from '../content/exam';
import { AccentBar } from '../components/Accents';
import { TaskView } from '../components/TaskView';
import { VoiceSettings } from '../components/Speak';
import { gradeTask, joinValues, type ItemResult, type Values } from '../lib/grade';
import { Rng } from '../lib/random';
import { speechSupported } from '../lib/speech';
import type { SectionId, Task } from '../lib/types';
import { useAppState } from '../state/AppState';
import { recordItem } from '../state/store';
import { Player } from './ListeningMode';

const ALL = 'all';

/** Аудирование по темам КР: блок как в пробном варианте (вопросы, верно/неверно, пропуски — 7 баллов). */
export function KrListeningMode({ section }: { section: SectionId }) {
  const { update } = useAppState();
  const [topicId, setTopicId] = useState(KR_LISTENING_TOPICS[0].id);
  const [textId, setTextId] = useState<string | null>(null); // null — случайный текст темы
  const [seed, setSeed] = useState(() => Date.now());
  const topic = KR_LISTENING_TOPICS.find((t) => t.id === topicId);
  const pool = useMemo(() => {
    const list = topic ? topicTexts(topic) : [...new Set(KR_LISTENING_TOPICS.flatMap((t) => t.texts))].map((id) => LISTENING.find((l) => l.id === id)!);
    return textId ? list.filter((l) => l.id === textId) : list;
  }, [topic, textId]);

  const block = useMemo(() => listeningBlockFrom(pool, new Rng(seed)), [pool, seed]);
  const l = LISTENING.find((x) => x.id === block?.listening);
  const tasks: Task[] = useMemo(
    () => (block ? block.sections.map((s, i) => ({ id: `${block.listening}-${i}`, type: s.type, unit: s.unit, instruction: s.instruction, items: s.items })) : []),
    [block],
  );

  const [state, setState] = useState<{ key: unknown; values: Values[]; results?: ItemResult[][]; showText: boolean }>({ key: null, values: [], showText: false });
  const cur = state.key === tasks ? state : { key: tasks, values: tasks.map((t) => t.items.map((it) => it.blanks.map(() => ''))), results: undefined, showText: false };

  const next = (keepText = false) => {
    setSeed(Date.now());
    setTextId(keepText && l ? l.id : null);
  };
  const choose = (id: string) => {
    setTopicId(id);
    setTextId(null);
    setSeed(Date.now());
  };

  const check = () => {
    const results = tasks.map((t, i) => gradeTask(t, cur.values[i]));
    setState({ ...cur, results, showText: true });
    update((d) => tasks.reduce((nd, t, i) => t.items.reduce((n2, it, k) => recordItem(n2, section, t.type, t.unit, it, results[i][k].ok, joinValues(cur.values[i][k])), nd), d));
  };

  const score = cur.results?.flat().reduce((a, r) => a + r.points, 0);
  const max = block ? block.sections.reduce((a, s) => a + blanksOf(s.items), 0) : 0;
  const onChange = (si: number) => (i: number, j: number, v: string) =>
    setState({ ...cur, values: cur.values.map((sv, a) => (a === si ? sv.map((row, b) => (b === i ? row.map((x, c) => (c === j ? v : x)) : row)) : sv)) });

  return (
    <div className="listening">
      {!speechSupported() && <p className="warning">Браузер не поддерживает озвучку (speechSynthesis). Откройте сайт в Safari или Chrome.</p>}
      <VoiceSettings />
      <p className="muted small">Тренировка блока «Аудирование» из пробной КР: выберите тему — получите текст и задания в формате контрольной (7 баллов).</p>
      <div className="practice-layout">
        <aside className="type-list">
          {KR_LISTENING_TOPICS.map((t, i) => (
            <button key={t.id} className={`type-btn ${t.id === topicId ? 'active' : ''}`} onClick={() => choose(t.id)}>
              <span className="type-num">{i + 1}</span><span className="type-title">{t.title}</span>
            </button>
          ))}
          <button className={`type-btn ${topicId === ALL ? 'active' : ''}`} onClick={() => choose(ALL)}>
            <span className="type-num">★</span><span className="type-title">Все темы вперемешку</span>
          </button>
        </aside>
        <section className="practice-main">
          <h2>{topic?.title ?? 'Все темы КР'}</h2>
          {topic && <p className="muted small">Слушайте: <span lang="es">{topic.focus}</span></p>}
          {topic && (
            <div className="chips">
              <button className={`chip ${!textId ? 'active' : ''}`} onClick={() => { setTextId(null); setSeed(Date.now()); }}>Случайный текст</button>
              {topicTexts(topic).map((x) => (
                <button key={x.id} className={`chip ${textId === x.id ? 'active' : ''}`} onClick={() => { setTextId(x.id); setSeed(Date.now()); }}>{x.title}</button>
              ))}
            </div>
          )}
          {!block || !l ? (
            <p className="card muted">Не удалось собрать задание — попробуйте другой текст.</p>
          ) : (
            <>
              <h3>{l.title}</h3>
              <Player key={l.id} l={l} showText={cur.showText} />
              <label className="row small muted">
                <input type="checkbox" checked={cur.showText} onChange={(e) => setState({ ...cur, showText: e.target.checked })} /> показать текст (лучше — после ответа)
              </label>
              <div className="card" onKeyDown={(e) => { if (e.key === 'Enter' && !cur.results) { e.preventDefault(); check(); } }}>
                {tasks.map((t, i) => (
                  <TaskView key={t.id} task={t} values={cur.values[i]} onChange={onChange(i)} results={cur.results?.[i]} autoFocus={false} />
                ))}
                <div className="row">
                  {!cur.results ? (
                    <button className="btn primary" onClick={check}>Проверить <kbd>Enter</kbd></button>
                  ) : (
                    <>
                      <b className={score === max ? 'ok-text' : score! >= max - 2 ? 'warn-text' : 'bad-text'}>{score} / {max}</b>
                      <button className="btn primary" onClick={() => next()}>Следующий текст</button>
                      <button className="btn" onClick={() => next(true)}>Этот же текст, другие пропуски</button>
                    </>
                  )}
                </div>
              </div>
              <AccentBar />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
