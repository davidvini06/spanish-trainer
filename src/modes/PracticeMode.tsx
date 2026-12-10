import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildBoxTask, GENERATORS, tasksFor, typeInfo, typesAvailable, type BoxMode } from '../content';
import { TaskView } from '../components/TaskView';
import { AccentBar } from '../components/Accents';
import { UnitPicker, useSectionUnits } from '../components/UnitPicker';
import { emptyValues, gradeTask, joinValues, type ItemResult, type Values } from '../lib/grade';
import { Rng } from '../lib/random';
import { navigate } from '../lib/router';
import type { SectionId, Task, TaskType, UnitId } from '../lib/types';
import { useAppState } from '../state/AppState';
import { recordItem } from '../state/store';

const MISTAKES = 'mistakes';

function nextTask(type: TaskType, units: UnitId[], rng: Rng, boxMode: BoxMode, cursor: { order: string[]; i: number }): Task | undefined {
  if (type === 't1') return buildBoxTask(tasksFor('t1', units), rng, 6, boxMode);
  const manual = tasksFor(type, units);
  const g = GENERATORS[type];
  const genOk = g && g.units.some((u) => units.includes(u));
  if (genOk && (manual.length === 0 || rng.next() < 0.35)) return g!.gen(rng, units);
  if (manual.length === 0) return undefined;
  if (cursor.order.length !== manual.length || cursor.i >= cursor.order.length) {
    cursor.order = rng.shuffle(manual.map((t) => t.id));
    cursor.i = 0;
  }
  const id = cursor.order[cursor.i++];
  return manual.find((t) => t.id === id);
}

export function PracticeMode({ section, arg }: { section: SectionId; arg: string | null }) {
  const { data, update } = useAppState();
  const units = useSectionUnits(section);
  const types: TaskType[] = useMemo(() => typesAvailable(section, units).filter((t) => t !== 't13'), [section, units]);
  const sp = data.sections[section];
  const mistakeList = Object.values(sp.mistakes).filter((m) => units.includes(m.unit) && m.item.blanks.length > 0).sort((a, b) => b.count - a.count || b.last - a.last);
  const current: TaskType | typeof MISTAKES = arg === MISTAKES ? MISTAKES : types.includes(arg as TaskType) ? (arg as TaskType) : types[0];
  const rng = useRef(new Rng());
  const cursor = useRef({ order: [] as string[], i: 0 });
  const mistakeIdx = useRef(0);
  const [task, setTask] = useState<Task | undefined>();
  const [values, setValues] = useState<Values>([]);
  const [results, setResults] = useState<ItemResult[] | undefined>();
  const [session, setSession] = useState({ ok: 0, total: 0 });
  const boxMode = data.settings.boxMode;
  const dataRef = useRef(data);
  dataRef.current = data;

  const load = useCallback(() => {
    let t: Task | undefined;
    if (current === MISTAKES) {
      const list = Object.values(dataRef.current.sections[section].mistakes).filter((m) => units.includes(m.unit) && m.item.blanks.length > 0);
      if (list.length) {
        const m = list[mistakeIdx.current++ % list.length];
        t = { id: `mistake-${m.key}`, type: m.type, unit: m.unit, context: m.context, items: [m.item] };
      }
    } else t = nextTask(current, units, rng.current, boxMode, cursor.current);
    setTask(t);
    setValues(t ? emptyValues(t) : []);
    setResults(undefined);
  }, [current, units.join(), boxMode, section]);

  useEffect(() => {
    cursor.current = { order: [], i: 0 };
    load();
  }, [load]);

  const check = useCallback(() => {
    if (!task || results) return;
    const r = gradeTask(task, values);
    setResults(r);
    setSession((s) => ({ ok: s.ok + r.reduce((a, x) => a + x.points, 0), total: s.total + r.reduce((a, x) => a + x.results.length, 0) }));
    update((d) => {
      let nd = d;
      task.items.forEach((it, i) => {
        nd = recordItem(nd, section, task.type, task.unit, it, r[i].ok, joinValues(values[i]), task.context);
      });
      return nd;
    });
  }, [task, values, results, update, section]);

  // Enter — проверить / дальше
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.shiftKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).tagName === 'TEXTAREA' || (e.target as HTMLElement).tagName === 'SELECT') return;
      e.preventDefault();
      if (results) load();
      else check();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [results, load, check]);

  const onChange = (i: number, j: number, v: string) =>
    setValues((vs) => vs.map((row, a) => (a === i ? row.map((x, b) => (b === j ? v : x)) : row)));

  const pct = (t: string) => {
    const s = sp.byType[t];
    return s && s.total ? Math.round((100 * s.ok) / s.total) : null;
  };

  return (
    <div className="practice">
      {section === 'zachet' && <UnitPicker />}
      <div className="practice-layout">
        <aside className="type-list" aria-label="Типы заданий">
          {types.map((t, i) => {
            const p = pct(t);
            return (
              <button key={t} type="button" className={`type-btn ${current === t ? 'active' : ''}`} onClick={() => navigate(section, `practice/${t}`)}>
                <span className="type-num">{i + 1}</span>
                <span className="type-title">{typeInfo(t).title}</span>
                {p !== null && <span className={`type-pct ${p >= 80 ? 'ok-text' : p >= 50 ? 'warn-text' : 'bad-text'}`}>{p}%</span>}
              </button>
            );
          })}
          <button type="button" className={`type-btn mistakes ${current === MISTAKES ? 'active' : ''}`} onClick={() => navigate(section, `practice/${MISTAKES}`)}>
            <span className="type-num">✗</span>
            <span className="type-title">Мои ошибки</span>
            <span className="type-pct">{mistakeList.length}</span>
          </button>
        </aside>
        <section className="practice-main">
          <div className="row practice-head">
            <h2>{current === MISTAKES ? 'Прорешать мои ошибки' : typeInfo(current).title}</h2>
            <span className="push-right muted small">сессия: {session.ok} / {session.total}</span>
          </div>
          {current === 't1' && (
            <div className="chips">
              {(['exact', 'extra', 'none'] as BoxMode[]).map((m) => (
                <button key={m} type="button" className={`chip ${boxMode === m ? 'active' : ''}`} onClick={() => update((d) => ({ ...d, settings: { ...d.settings, boxMode: m } }))}>
                  {m === 'exact' ? 'Лёгкий: слова один раз' : m === 'extra' ? 'Средний: лишние слова' : 'Сложный: без рамки'}
                </button>
              ))}
            </div>
          )}
          {current !== MISTAKES && !task?.instruction && <p className="muted">{typeInfo(current).instruction}</p>}
          {task ? (
            <div className={`card ${results ? (results.every((r) => r.ok) ? 'border-ok' : 'border-bad') : ''}`} key={task.id + session.total}>
              {current === MISTAKES && <p className="muted small">{typeInfo(task.type).title} · юнит {task.unit}</p>}
              <TaskView task={task} values={values} onChange={onChange} results={results} />
              <div className="row actions">
                {!results ? (
                  <button type="button" className="btn primary" onClick={check}>Проверить <kbd>Enter</kbd></button>
                ) : (
                  <button type="button" className="btn primary" onClick={load}>Дальше <kbd>Enter</kbd></button>
                )}
                {!results && <button type="button" className="btn" onClick={load}>Пропустить</button>}
                {task.generated && <span className="tag push-right">генератор</span>}
              </div>
            </div>
          ) : (
            <p className="card muted">{current === MISTAKES ? 'Ошибок нет — отлично!' : 'Для выбранных юнитов заданий этого типа нет.'}</p>
          )}
          <AccentBar />
        </section>
      </div>
    </div>
  );
}
