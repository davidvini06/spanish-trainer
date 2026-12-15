import { useEffect, useMemo, useState } from 'react';
import { buildExam, examMax, type Exam } from '../content/exam';
import { typeInfo } from '../content';
import { TaskView } from '../components/TaskView';
import { AccentBar } from '../components/Accents';
import { UnitPicker, useSectionUnits } from '../components/UnitPicker';
import { WritingReportView } from './WritingMode';
import { Player } from './ListeningMode';
import { LISTENING } from '../content/listening';
import { analyzeWriting, WRITING } from '../content/writing';
import { gradeTask, joinValues, type ItemResult, type Values } from '../lib/grade';
import { navigate } from '../lib/router';
import { readJson, removeKey, writeJson } from '../lib/storage';
import type { SectionId, Task } from '../lib/types';
import { useAppState } from '../state/AppState';
import { recordItem, type ExamRecord, type Stat } from '../state/store';

interface Run {
  exam: Exam;
  values: Values[]; // по секциям
  writing: string[];
  startedAt: number;
  minutes: number;
  done?: { results: ItemResult[][]; self: boolean[]; finishedAt: number };
}

const runKey = (s: SectionId) => `spanish-trainer:exam:${s}`;

/** В JSON регулярки чек-листа теряются — подставляем задания на письмо по id. */
function rehydrate(run: Run | null): Run | null {
  if (!run?.exam) return null;
  const writing = run.exam.writing.map((w) => WRITING.find((x) => x.id === w.id)).filter((w): w is NonNullable<typeof w> => !!w);
  return { ...run, exam: { ...run.exam, writing }, writing: writing.map((_, i) => run.writing[i] ?? '') };
}

/** Секции варианта в виде заданий для TaskView. */
export function sectionTasks(exam: Exam): { task: Task; block: number; start: number }[] {
  const out: { task: Task; block: number; start: number }[] = [];
  let n = 1;
  exam.blocks.forEach((b, bi) =>
    b.sections.forEach((s, si) => {
      out.push({ task: { id: `${b.id}-${si}`, type: s.type, unit: s.unit, box: s.box, context: s.context, instruction: s.instruction, items: s.items }, block: bi, start: n });
      n += s.items.length;
    }),
  );
  return out;
}

const fmt = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export function ExamMode({ section }: { section: SectionId }) {
  const { data, update } = useAppState();
  const units = useSectionUnits(section);
  const [run, setRun] = useState<Run | null>(() => rehydrate(readJson<Run>(runKey(section))));
  const [printExam, setPrintExam] = useState<Exam | null>(null);
  const [now, setNow] = useState(Date.now());
  const minutes = data.settings.examMinutes;

  useEffect(() => {
    if (run) writeJson(runKey(section), run);
  }, [run, section]);

  useEffect(() => {
    if (!run || run.done) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [run]);

  const tasks = useMemo(() => (run ? sectionTasks(run.exam) : []), [run?.exam]); // eslint-disable-line react-hooks/exhaustive-deps
  const left = run ? run.startedAt + run.minutes * 60_000 - Math.max(now, run.startedAt) : 0;

  const start = () => {
    const exam = buildExam(section, units);
    setRun({ exam, values: sectionTasks(exam).map((t) => t.task.items.map((it) => it.blanks.map(() => ''))), writing: exam.writing.map(() => ''), startedAt: Date.now(), minutes });
  };

  const submit = () => {
    if (!run || run.done) return;
    const results = tasks.map((t, i) => gradeTask(t.task, run.values[i]));
    const byBlock: Record<string, Stat> = {};
    tasks.forEach((t, i) => {
      const b = run.exam.blocks[t.block];
      const s = byBlock[b.title] ?? { ok: 0, total: 0 };
      results[i].forEach((r) => {
        s.ok += r.points;
        s.total += r.results.length;
      });
      byBlock[b.title] = s;
    });
    const score = Object.values(byBlock).reduce((a, s) => a + s.ok, 0);
    const rec: ExamRecord = { at: Date.now(), score, max: examMax(run.exam), minutes: Math.round((Date.now() - run.startedAt) / 60000), byBlock, units: run.exam.units };
    update((d) => {
      let nd = d;
      tasks.forEach((t, i) => t.task.items.forEach((it, k) => (nd = recordItem(nd, section, t.task.type, t.task.unit, it, results[i][k].ok, joinValues(run.values[i][k])))));
      const sp = nd.sections[section];
      return { ...nd, sections: { ...nd.sections, [section]: { ...sp, exams: [...sp.exams, rec].slice(-50) } } };
    });
    setRun({ ...run, done: { results, self: run.exam.writing.map(() => false), finishedAt: Date.now() } });
  };

  useEffect(() => {
    if (run && !run.done && left <= 0) submit();
  });

  const setSelf = (i: number, v: boolean) => {
    if (!run?.done) return;
    const self = run.done.self.map((x, k) => (k === i ? v : x));
    setRun({ ...run, done: { ...run.done, self } });
    update((d) => {
      const sp = d.sections[section];
      const exams = [...sp.exams];
      const last = exams[exams.length - 1];
      if (last) exams[exams.length - 1] = { ...last, writing: { done: self.filter(Boolean).length, total: self.length } };
      return { ...d, sections: { ...d.sections, [section]: { ...sp, exams } } };
    });
  };

  if (printExam) return <PrintView exam={printExam} onClose={() => setPrintExam(null)} />;

  if (!run) {
    return (
      <div className="exam-setup">
        <h2>Пробный вариант</h2>
        {section === 'zachet' && <UnitPicker />}
        <p className="muted">
          {section === 'kr' ? '10 блоков по 7 пропусков + аудирование на 7 баллов (1 балл за пропуск, итог из 77)' : 'До 10 блоков по 7 пропусков из выбранных юнитов (поровну по юнитам)'}, в конце — 2 задания на свободное письмо (оцениваются отдельно по чек-листу). Ответы проверяются после сдачи. Ударения — строго.
        </p>
        <div className="row">
          <label>
            Время, мин:{' '}
            <input type="number" className="select num-input" min={5} max={180} value={minutes} onChange={(e) => update((d) => ({ ...d, settings: { ...d.settings, examMinutes: Math.max(5, Number(e.target.value) || 45) } }))} />
          </label>
          <button type="button" className="btn primary big" onClick={start}>Начать вариант</button>
          <button type="button" className="btn" onClick={() => setPrintExam(buildExam(section, units))}>Печать / PDF: лист + ключ</button>
        </div>
        <ExamHistory section={section} />
      </div>
    );
  }

  const done = run.done;
  const score = done ? done.results.flat().reduce((a, r) => a + r.points, 0) : 0;
  const onChange = (si: number) => (i: number, j: number, v: string) =>
    setRun((r) => (r ? { ...r, values: r.values.map((sv, a) => (a === si ? sv.map((row, b) => (b === i ? row.map((x, c) => (c === j ? v : x)) : row)) : sv)) } : r));

  return (
    <div className="exam">
      <div className="exam-bar">
        <b>{run.exam.title}</b>
        {!done ? (
          <>
            <span className={`timer ${left < 5 * 60_000 ? 'bad-text' : ''}`}>⏱ {fmt(left)}</span>
            <button type="button" className="btn primary push-right" onClick={submit}>Сдать</button>
          </>
        ) : (
          <>
            <span className="score">{score} / {examMax(run.exam)}</span>
            <button type="button" className="btn push-right" onClick={() => navigate(section, 'practice/mistakes')}>Прорешать мои ошибки</button>
            <button type="button" className="btn" onClick={() => setPrintExam(run.exam)}>Печать</button>
            <button type="button" className="btn primary" onClick={() => { removeKey(runKey(section)); setRun(null); }}>Новый вариант</button>
          </>
        )}
      </div>
      {done && (
        <div className="card">
          <h3>Разбор по блокам</h3>
          <table className="stat-table">
            <tbody>
              {run.exam.blocks.map((b, bi) => {
                const rs = tasks.map((t, i) => (t.block === bi ? done.results[i] : [])).flat();
                const ok = rs.reduce((a, r) => a + r.points, 0);
                const tot = rs.reduce((a, r) => a + r.results.length, 0);
                return (
                  <tr key={b.id}>
                    <td>{bi + 1}. {b.title}</td>
                    <td className={ok === tot ? 'ok-text' : ok >= tot - 2 ? 'warn-text' : 'bad-text'}>{ok} / {tot}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {run.exam.blocks.map((b, bi) => (
        <section key={b.id} className="card exam-block">
          <h3>{bi + 1}. {b.title}</h3>
          {b.listening && <ExamListening id={b.listening} showText={!!done} />}
          {tasks.map((t, i) =>
            t.block === bi ? (
              <TaskView key={t.task.id} task={t.task} values={run.values[i]} onChange={onChange(i)} results={done?.results[i]} start={t.start} reveal={!!done} autoFocus={false} />
            ) : null,
          )}
        </section>
      ))}
      {run.exam.writing.map((w, i) => (
        <section key={w.id} className="card exam-block">
          <h3>Письмо {i + 1}. {w.title}</h3>
          <p className="muted">{w.task}</p>
          <textarea className="writing-area" value={run.writing[i]} readOnly={!!done} lang="es" spellCheck={false} onChange={(e) => setRun((r) => (r ? { ...r, writing: r.writing.map((x, k) => (k === i ? e.target.value : x)) } : r))} />
          {done && (
            <>
              <WritingReportView report={analyzeWriting(w, run.writing[i])} prompt={w} />
              <label className="row">
                <input type="checkbox" checked={done.self[i]} onChange={(e) => setSelf(i, e.target.checked)} /> Сверил с образцом — засчитать себе
              </label>
            </>
          )}
        </section>
      ))}
      {!done && <AccentBar />}
    </div>
  );
}

/** Плеер текста в варианте; текст открывается только после сдачи. */
function ExamListening({ id, showText }: { id: string; showText: boolean }) {
  const l = LISTENING.find((x) => x.id === id);
  if (!l) return <p className="warning">Текст для аудирования не найден.</p>;
  return (
    <>
      <p className="muted small">Прослушайте текст (можно несколько раз), затем ответьте. Текст покажется после сдачи.</p>
      <Player l={l} showText={showText} />
    </>
  );
}

function ExamHistory({ section }: { section: SectionId }) {
  const { data } = useAppState();
  const ex = data.sections[section].exams;
  if (!ex.length) return null;
  return (
    <div className="card">
      <h3>История вариантов</h3>
      <table className="stat-table">
        <thead>
          <tr><th>Дата</th><th>Баллы</th><th>Время</th><th>Письмо</th><th>Слабые блоки</th></tr>
        </thead>
        <tbody>
          {[...ex].reverse().map((e) => (
            <tr key={e.at}>
              <td>{new Date(e.at).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}</td>
              <td>{e.score} / {e.max}</td>
              <td>{e.minutes} мин</td>
              <td>{e.writing ? `${e.writing.done}/${e.writing.total}` : '—'}</td>
              <td className="small muted">{Object.entries(e.byBlock).filter(([, s]) => s.ok < s.total - 1).map(([k]) => k).join(', ') || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Лист для печати (с линиями) и отдельно ключ ответов. */
export function PrintView({ exam, onClose }: { exam: Exam; onClose: () => void }) {
  const tasks = sectionTasks(exam);
  return (
    <div className="print-root">
      <div className="row no-print">
        <button type="button" className="btn primary" onClick={() => window.print()}>Печать / сохранить в PDF</button>
        <button type="button" className="btn" onClick={onClose}>Закрыть</button>
        <span className="muted small">В диалоге печати выберите «Сохранить как PDF». Ключ — на отдельной странице.</span>
      </div>
      <div className="sheet">
        <h1>{exam.title}</h1>
        <p>Фамилия и имя: ____________________________ Группа: ________ Дата: ________</p>
        <p className="small">Заполните все {examMax(exam)} пропусков. 1 балл за пропуск. Соблюдайте ударения.</p>
        {exam.blocks.map((b, bi) => (
          <div key={b.id} className="sheet-block">
            <h2>{bi + 1}. {b.title}</h2>
            {b.listening && <p className="sheet-instr">Текст читает преподаватель (он — в ключе) или включите его в тренажёре.</p>}
            {tasks.filter((t) => t.block === bi).map((t) => (
              <div key={t.task.id}>
                <p className="sheet-instr">{t.task.instruction}</p>
                {t.task.box && <p className="sheet-box">{t.task.box.join(' · ')}</p>}
                <ol start={t.start}>
                  {t.task.items.map((it, k) => {
                    let n = -1;
                    const text = it.text.includes('___')
                      ? it.text.replace(/___/g, () => {
                          const bl = it.blanks[++n];
                          return bl.options ? `(${bl.options.join(' / ')})` : '______________';
                        })
                      : `${it.text} ________________________________________`;
                    return <li key={k}>{text}</li>;
                  })}
                </ol>
              </div>
            ))}
          </div>
        ))}
        {exam.writing.map((w, i) => (
          <div key={w.id} className="sheet-block">
            <h2>Письмо {i + 1}. {w.title}</h2>
            <p className="sheet-instr">{w.task}</p>
            {Array.from({ length: w.minSentences + 2 }, (_, k) => <div key={k} className="ruled" />)}
          </div>
        ))}
      </div>
      <div className="sheet key-sheet">
        <h1>Ключ · {exam.title}</h1>
        <ol className="key-list">
          {tasks.flatMap((t) =>
            t.task.items.map((it, k) => (
              <li key={`${t.task.id}-${k}`} value={t.start + k}>
                {it.blanks.map((b) => b.accept[0]).join(' · ')}
                {it.blanks.some((b) => b.accept.length > 1 && !b.options) && <span className="key-alt"> ({it.blanks.flatMap((b) => b.accept.slice(1, 3)).join('; ')})</span>}
                <span className="key-type"> — {typeInfo(t.task.type).title}</span>
              </li>
            )),
          )}
        </ol>
        {exam.blocks.filter((b) => b.listening).map((b) => {
          const l = LISTENING.find((x) => x.id === b.listening);
          return l ? (
            <div key={b.id}>
              <h2>Текст для аудирования: {l.title}</h2>
              {l.lines.map((x, i) => <p key={i} lang="es">{x.sp && <b>{x.sp}: </b>}{x.text}</p>)}
            </div>
          ) : null;
        })}
        {exam.writing.map((w) => (
          <div key={w.id}>
            <h2>{w.title}: чек-лист</h2>
            <ul>{w.checks.map((c) => <li key={c.id}>{c.label}</li>)}</ul>
            <p><i>Образец:</i> {w.sample}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
