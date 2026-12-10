import type { ReactNode } from 'react';
import { changedSpan, conjugate, findVerb, PERSON_LABEL, REFLEXIVE, type Person } from '../../gen/verbs';
import { SpeakButton } from '../../components/Speak';

/** Таблица спряжения с подсветкой изменившейся гласной / -g-. */
export function ConjTable({ verbs, title }: { verbs: string[]; title?: string }) {
  const vs = verbs.map((v) => findVerb(v)!).filter(Boolean);
  return (
    <div className="conj-wrap">
      {title && <div className="panel-title">{title}</div>}
      <table className="conj">
        <thead>
          <tr>
            <th />
            {vs.map((v) => (
              <th key={v.inf}>
                {v.reflexive ? `${v.inf}se` : v.inf}
                <div className="muted small">{v.ru}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {([0, 1, 2, 3, 4, 5] as Person[]).map((p) => (
            <tr key={p}>
              <td className="muted">{PERSON_LABEL[p]}</td>
              {vs.map((v) => {
                const f = v.forms[p];
                const span = changedSpan(v, p);
                return (
                  <td key={v.inf}>
                    {v.reflexive && <span className="refl">{REFLEXIVE[p]} </span>}
                    {span ? (
                      <>
                        {f.slice(0, span[0])}
                        <span className="hl">{f.slice(span[0], span[1])}</span>
                        {f.slice(span[1])}
                      </>
                    ) : (
                      f
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Rule({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rule">
      <div className="rule-title">{title}</div>
      {children}
    </div>
  );
}

/** Пример на испанском с озвучкой. */
export function Ex({ children, ru }: { children: string; ru?: string }) {
  return (
    <div className="ex">
      <span lang="es">{children}</span>
      <SpeakButton text={children.replace(/[—–]/g, ' ')} small />
      {ru && <span className="muted small"> — {ru}</span>}
    </div>
  );
}

export function Warn({ children }: { children: ReactNode }) {
  return <div className="warn-line">❗ {children}</div>;
}

export function T({ rows, head }: { rows: ReactNode[][]; head?: ReactNode[] }) {
  return (
    <table className="note-table">
      {head && (
        <thead>
          <tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
      )}
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );
}

export const conj = (inf: string, p: Person) => conjugate(findVerb(inf)!, p);
