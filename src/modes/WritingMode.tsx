import { useState } from 'react';
import { analyzeWriting, writingFor, type WritingPrompt, type WritingReport } from '../content/writing';
import { AccentBar } from '../components/Accents';
import { useSectionUnits } from '../components/UnitPicker';
import type { SectionId } from '../lib/types';
import { useAppState } from '../state/AppState';
import { recordItem } from '../state/store';

export function WritingReportView({ report, prompt, showSample = true }: { report: WritingReport; prompt: WritingPrompt; showSample?: boolean }) {
  return (
    <div className="writing-report">
      <div className={report.enough ? 'ok-text' : 'bad-text'}>
        Предложений: {report.sentences} (нужно не меньше {prompt.minSentences})
      </div>
      <ul className="checklist">
        {report.checks.map((c) => (
          <li key={c.id} className={c.ok ? 'ok-text' : 'bad-text'}>
            {c.ok ? '✓' : '✗'} {c.label}
            {c.ok && c.found && <span className="muted small"> — «{c.found}»</span>}
          </li>
        ))}
      </ul>
      {report.errors.length > 0 ? (
        <div className="warning">
          <b>Похоже на типичные ошибки:</b>
          <ul>
            {report.errors.map((e, i) => (
              <li key={i}>
                «<span className="bad-text">{e.match}</span>» — {e.msg}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="muted small">Типичных ошибок из базы не найдено.</div>
      )}
      <p className="muted small">
        Автоматически проверены только наличие обязательных конструкций и ошибки из базы. Согласование, порядок слов и остальную грамматику
        проверьте сами по образцу.
      </p>
      {showSample && (
        <div className="panel solution">
          <div className="panel-title">Образец</div>
          <div lang="es">{prompt.sample}</div>
        </div>
      )}
    </div>
  );
}

export function WritingMode({ section }: { section: SectionId }) {
  const units = useSectionUnits(section);
  const prompts = writingFor(units);
  const { update } = useAppState();
  const [id, setId] = useState(prompts[0]?.id);
  const p = prompts.find((x) => x.id === id) ?? prompts[0];
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [self, setSelf] = useState<Record<string, boolean>>({});
  if (!p) return <p className="card muted">Для выбранных юнитов нет заданий на письмо.</p>;
  const text = texts[p.id] ?? '';
  const report = analyzeWriting(p, text);
  const credit = (v: boolean) => {
    setSelf((s) => ({ ...s, [p.id]: v }));
    if (v) update((d) => recordItem(d, section, 't13', p.unit, { text: p.title, blanks: [{ accept: [p.sample] }] }, true, ''));
  };
  return (
    <div className="writing">
      <h2>Свободное письмо</h2>
      <div className="chips">
        {prompts.map((w) => (
          <button key={w.id} type="button" className={`chip ${w.id === p.id ? 'active' : ''}`} onClick={() => setId(w.id)}>
            {w.title}
          </button>
        ))}
      </div>
      <div className="card">
        <p>{p.task}</p>
        <textarea
          className="writing-area"
          value={text}
          lang="es"
          spellCheck={false}
          placeholder="Escribe aquí…"
          onChange={(e) => {
            setTexts((t) => ({ ...t, [p.id]: e.target.value }));
            setChecked((c) => ({ ...c, [p.id]: false }));
          }}
        />
        <div className="row">
          <button type="button" className="btn primary" onClick={() => setChecked((c) => ({ ...c, [p.id]: true }))} disabled={!text.trim()}>
            Проверить по чек-листу
          </button>
          <span className="muted small">предложений: {report.sentences}</span>
        </div>
        {checked[p.id] && (
          <>
            <WritingReportView report={report} prompt={p} />
            <label className="row">
              <input type="checkbox" checked={!!self[p.id]} onChange={(e) => credit(e.target.checked)} /> Сверил с образцом, ошибок нет — засчитать себе
            </label>
          </>
        )}
      </div>
      <AccentBar />
    </div>
  );
}
