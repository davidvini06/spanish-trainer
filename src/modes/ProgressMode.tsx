import { useEffect, useState } from 'react';
import { requestPersist, type PersistState } from '../lib/persist';
import { SECTIONS, UNIT_TITLES, typeInfo, wordsFor } from '../content';
import { boxHistogram, countLearned } from '../lib/leitner';
import type { SectionId, TaskType, UnitId } from '../lib/types';
import { navigate } from '../lib/router';
import { useAppState } from '../state/AppState';
import { emptyData, type Stat } from '../state/store';

function PersistNote() {
  const [st, setSt] = useState<PersistState>();
  useEffect(() => {
    void requestPersist().then(setSt);
  }, []);
  if (!st) return null;
  if (st === 'granted') return <p className="ok-text small">✓ Браузер не удалит прогресс сам. Он пропадёт, только если очистить данные сайта вручную.</p>;
  return (
    <p className="warn-text small">
      {st === 'denied' ? 'Браузер пока не дал защиту от автоудаления.' : 'Браузер не поддерживает защиту от автоудаления.'} Прогресс хранится в этом браузере на этом устройстве.
      {st === 'denied' && ' Chrome даёт защиту, если добавить сайт в закладки или открывать его регулярно; страница попросит снова при следующем заходе.'}
      {' '}В Safari данные сайта стираются, если не заходить 7 дней.
    </p>
  );
}

const pct = (s?: Stat) => (s && s.total ? Math.round((100 * s.ok) / s.total) : null);
const cls = (p: number | null) => (p === null ? 'muted' : p >= 80 ? 'ok-text' : p >= 50 ? 'warn-text' : 'bad-text');

function Row({ title, s }: { title: string; s?: Stat }) {
  const p = pct(s);
  return (
    <tr>
      <td>{title}</td>
      <td className="muted">{s ? `${s.ok} / ${s.total}` : '—'}</td>
      <td><div className="bar"><i style={{ width: `${p ?? 0}%` }} /></div></td>
      <td className={cls(p)}>{p === null ? '—' : `${p}%`}</td>
    </tr>
  );
}

export function ProgressMode({ section }: { section: SectionId }) {
  const { data, update } = useAppState();
  const sp = data.sections[section];
  const sec = SECTIONS[section];
  const types: TaskType[] = [...sec.types, 't13', ...(section === 'zachet' ? (['au1', 'au2', 'au3', 'au4', 'pr'] as TaskType[]) : [])];
  const ids = wordsFor(sec.units).flatMap((w) => [`${w.id}>es`, `${w.id}>ru`]);
  const hist = boxHistogram(ids, data.deck[section]);
  const learned = countLearned(ids, data.deck[section]);
  const mistakes = Object.values(sp.mistakes).sort((a, b) => b.count - a.count || b.last - a.last).slice(0, 15);
  const tags = Object.entries(sp.errorTags).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const exams = [...sp.exams].reverse();
  // слабые блоки по всем пробным вариантам
  const blocks: Record<string, Stat> = {};
  for (const e of sp.exams) for (const [k, s] of Object.entries(e.byBlock)) blocks[k] = { ok: (blocks[k]?.ok ?? 0) + s.ok, total: (blocks[k]?.total ?? 0) + s.total };
  const weakBlocks = Object.entries(blocks).sort((a, b) => a[1].ok / a[1].total - b[1].ok / b[1].total).slice(0, 5);

  const reset = () => {
    if (!window.confirm(`Сбросить весь прогресс раздела «${sec.title}»? Это нельзя отменить.`)) return;
    const e = emptyData();
    update((d) => ({ ...d, deck: { ...d.deck, [section]: e.deck[section] }, sections: { ...d.sections, [section]: e.sections[section] } }));
  };

  return (
    <div>
      <h2>Прогресс · {sec.title}</h2>
      <PersistNote />
      <div className="progress-grid">
        <div className="card">
          <h3>По типам заданий</h3>
          <table className="stat-table"><tbody>{types.map((t) => <Row key={t} title={typeInfo(t).title} s={sp.byType[t]} />)}</tbody></table>
        </div>
        <div>
          <div className="card">
            <h3>По юнитам</h3>
            <table className="stat-table"><tbody>{sec.units.map((u: UnitId) => <Row key={u} title={`${u}. ${UNIT_TITLES[u]}`} s={sp.byUnit[u]} />)}</tbody></table>
          </div>
          <div className="card">
            <h3>Слова (Лейтнер)</h3>
            <p>Выучено: <b>{learned}</b> из {ids.length} карточек (оба направления).</p>
            <div className="muted small">По коробкам: {hist.map((n, i) => `${i === 0 ? 'новые' : i}: ${n}`).join(' · ')}</div>
          </div>
          <div className="card">
            <h3>Частые ошибки</h3>
            {tags.length === 0 ? <p className="muted">Ошибок пока нет.</p> : (
              <ul>{tags.map(([t, n]) => <li key={t}>{typeInfo(t as TaskType).title} — <span className="bad-text">{n}</span></li>)}</ul>
            )}
            {mistakes.length > 0 && (
              <>
                <table className="stat-table small"><tbody>
                  {mistakes.map((m) => (
                    <tr key={m.key}><td lang="es">{m.item.text.replace(/___/g, '…')}</td><td className="bad-text">{m.wrong}</td><td className="muted">×{m.count}</td></tr>
                  ))}
                </tbody></table>
                <button className="btn" onClick={() => navigate(section, 'practice/mistakes')}>Прорешать мои ошибки</button>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="card">
        <h3>История пробных вариантов</h3>
        {exams.length === 0 ? <p className="muted">Пробных вариантов пока не было.</p> : (
          <>
            <table className="stat-table"><tbody>
              {exams.map((e) => (
                <tr key={e.at}>
                  <td>{new Date(e.at).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td className={cls(Math.round((100 * e.score) / e.max))}><b>{e.score} / {e.max}</b></td>
                  <td className="muted">{e.minutes} мин</td>
                  <td className="muted">юниты {e.units.join(', ')}</td>
                  <td className="muted">{e.writing ? `письмо ${e.writing.done}/${e.writing.total}` : ''}</td>
                </tr>
              ))}
            </tbody></table>
            {weakBlocks.length > 0 && (
              <>
                <h4>Самые слабые блоки</h4>
                <table className="stat-table"><tbody>{weakBlocks.map(([k, s]) => <Row key={k} title={k} s={s} />)}</tbody></table>
              </>
            )}
          </>
        )}
      </div>
      <button className="btn danger" onClick={reset}>Сбросить прогресс раздела</button>
    </div>
  );
}
