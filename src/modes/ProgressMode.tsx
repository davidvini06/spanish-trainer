import type { SectionId } from '../lib/types';
import { typeInfo } from '../content';
import { useAppState } from '../state/AppState';
import type { TaskType } from '../lib/types';

export function ProgressMode({ section }: { section: SectionId }) {
  const { data } = useAppState();
  const sp = data.sections[section];
  const rows = Object.entries(sp.byType);
  return (
    <div>
      <h2>Прогресс</h2>
      {rows.length === 0 && <p className="muted">Пока нет ответов.</p>}
      <table className="stat-table">
        <tbody>
          {rows.map(([t, s]) => (
            <tr key={t}>
              <td>{typeInfo(t as TaskType).title}</td>
              <td>{s.ok}/{s.total}</td>
              <td>{Math.round((100 * s.ok) / s.total)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
