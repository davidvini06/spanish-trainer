import { Fragment, type ReactNode } from 'react';
import type { Blank, Item, Task } from '../lib/types';
import type { ItemResult, Values } from '../lib/grade';
import { normalize, type CheckResult } from '../lib/normalize';
import { SpeakButton } from './Speak';

interface Props {
  task: Task;
  values: Values;
  onChange: (i: number, j: number, v: string) => void;
  results?: ItemResult[];
  /** Номер первого пункта (в КР — сквозная нумерация). */
  start?: number;
  /** Показывать ли объяснения и эталон после проверки. */
  reveal?: boolean;
  autoFocus?: boolean;
  /** Озвучка испанского текста пунктов (кнопка ▶). */
  speakable?: boolean;
}

export function TaskView({ task, values, onChange, results, start = 1, reveal = true, autoFocus = true, speakable }: Props) {
  const used = new Set(values.flat().map((v) => normalize(v)));
  return (
    <div className="task">
      {task.instruction && <p className="task-instruction">{task.instruction}</p>}
      {task.context && <p className="task-context">{task.context}</p>}
      {task.box && (
        <div className="word-box" aria-label="Рамка со словами">
          {task.box.map((w) => (
            <span key={w} className={`box-word ${used.has(normalize(w)) ? 'used' : ''}`}>{w}</span>
          ))}
        </div>
      )}
      <ol className="items" start={start}>
        {task.items.map((it, i) => (
          <ItemView
            key={i}
            item={it}
            values={values[i] ?? []}
            onChange={(j, v) => onChange(i, j, v)}
            result={results?.[i]}
            reveal={reveal}
            autoFocus={autoFocus && i === 0}
            speakable={speakable}
          />
        ))}
      </ol>
    </div>
  );
}

function ItemView({ item, values, onChange, result, reveal, autoFocus, speakable }: {
  item: Item;
  values: string[];
  onChange: (j: number, v: string) => void;
  result?: ItemResult;
  reveal: boolean;
  autoFocus: boolean;
  speakable?: boolean;
}) {
  const parts = item.text.split('___');
  const inline = parts.length > 1;
  const checked = !!result;
  const field = (j: number) => (
    <BlankField key={j} blank={item.blanks[j]} value={values[j] ?? ''} onChange={(v) => onChange(j, v)} result={result?.results[j]} autoFocus={autoFocus && j === 0} />
  );
  let body: ReactNode;
  if (inline) {
    body = parts.map((p, k) => (
      <Fragment key={k}>
        {p}
        {k < parts.length - 1 && field(k)}
      </Fragment>
    ));
  } else {
    body = (
      <>
        <span className="item-prompt">{item.text}</span>
        <div className="full-answer">{field(0)}</div>
      </>
    );
  }
  const filled = fillText(item);
  return (
    <li className={`item ${checked ? (result!.ok ? 'item-ok' : 'item-bad') : ''}`}>
      <div className="item-line">
        {body}
        {speakable && checked && <SpeakButton text={filled} small />}
      </div>
      {checked && reveal && (
        <div className="item-feedback">
          {item.blanks.map((b, j) => (
            <Feedback key={j} blank={b} r={result!.results[j]} many={item.blanks.length > 1} n={j + 1} />
          ))}
          {item.explain && <div className="explain">{item.explain}</div>}
        </div>
      )}
    </li>
  );
}

/** Текст с подставленными эталонами (для озвучки и ключа). */
export function fillText(item: Item): string {
  let n = -1;
  if (!item.text.includes('___')) return item.blanks[0].accept[0];
  return item.text.replace(/___/g, () => item.blanks[++n]?.accept[0] ?? '');
}

function Feedback({ blank, r, many, n }: { blank: Blank; r: CheckResult; many: boolean; n: number }) {
  const label = many ? `${n}) ` : '';
  if (r.verdict === 'ok') {
    const alt = blank.accept.length > 1 && r.matched !== blank.accept[0] ? ` (эталон: ${blank.accept[0]})` : '';
    return <div className="fb ok-text">{label}✓ верно{alt}</div>;
  }
  if (r.verdict === 'accent') {
    return (
      <div className="fb warn-text">
        {label}почти: проверь ударение — <Marked s={r.input ?? ''} marks={r.marks ?? []} /> → <b>{r.matched}</b> (0 баллов)
      </div>
    );
  }
  return (
    <div className="fb bad-text">
      {label}
      {r.verdict === 'empty' ? 'нет ответа' : 'неверно'} · правильно: <b>{blank.accept[0]}</b>
      {blank.accept.length > 1 && !blank.options && <span className="muted small"> (также: {blank.accept.slice(1, 4).join(' / ')}{blank.accept.length > 4 ? '…' : ''})</span>}
    </div>
  );
}

export function Marked({ s, marks }: { s: string; marks: number[] }) {
  return (
    <span className="marked">
      {[...s].map((c, i) => (marks.includes(i) ? <mark key={i}>{c}</mark> : <Fragment key={i}>{c}</Fragment>))}
    </span>
  );
}

function BlankField({ blank, value, onChange, result, autoFocus }: { blank: Blank; value: string; onChange: (v: string) => void; result?: CheckResult; autoFocus: boolean }) {
  const cls = result ? `v-${result.verdict}` : '';
  if (blank.options) {
    return (
      <span className={`options ${cls}`} role="radiogroup">
        {blank.options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            className={`opt ${value === o ? 'sel' : ''}`}
            disabled={!!result}
            onClick={() => onChange(value === o ? '' : o)}
          >
            {o}
          </button>
        ))}
      </span>
    );
  }
  const len = Math.max(...blank.accept.slice(0, 3).map((a) => a.length), 6);
  return (
    <input
      className={`blank ${blank.full ? 'blank-full' : ''} ${cls}`}
      style={blank.full ? undefined : { width: `${Math.min(len + 3, 34)}ch` }}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      readOnly={!!result}
      autoFocus={autoFocus}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      lang="es"
      aria-label="ответ"
    />
  );
}
