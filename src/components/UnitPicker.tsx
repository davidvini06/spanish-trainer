import { UNITS } from '../content';
import type { UnitId } from '../lib/types';
import { useAppState } from '../state/AppState';

/** Галочки юнитов для раздела «Зачёт». */
export function UnitPicker() {
  const { data, update } = useAppState();
  const sel = data.settings.zachetUnits;
  const toggle = (u: UnitId) =>
    update((d) => {
      const cur = d.settings.zachetUnits;
      const next = cur.includes(u) ? cur.filter((x) => x !== u) : [...cur, u].sort();
      return { ...d, settings: { ...d.settings, zachetUnits: next.length ? next : cur } };
    });
  return (
    <div className="unit-picker" aria-label="Юниты">
      {UNITS.map((u) => {
        const empty = u.words.length === 0 && u.tasks.length === 0;
        return (
          <label key={u.unit} className={`unit-check ${sel.includes(u.unit) ? 'on' : ''}`} title={u.title}>
            <input type="checkbox" checked={sel.includes(u.unit)} onChange={() => toggle(u.unit)} />
            <span>Юнит {u.unit}</span>
            {empty && <span className="muted small"> (пусто)</span>}
          </label>
        );
      })}
    </div>
  );
}

export function useSectionUnits(section: 'kr' | 'zachet'): UnitId[] {
  const { data } = useAppState();
  return section === 'kr' ? [5, 6] : data.settings.zachetUnits;
}
