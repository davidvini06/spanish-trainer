import type { ComponentType } from 'react';
import { tasksFor, UNIT_TITLES } from '../content';
import { Unit5Notes } from '../content/notes/Unit5Notes';
import { Unit6Notes } from '../content/notes/Unit6Notes';
import { NOTES_1_4 } from '../content/notes/units1to4';
import { UnitPicker, useSectionUnits } from '../components/UnitPicker';
import type { SectionId, UnitId } from '../lib/types';

const NOTES: Partial<Record<UnitId, ComponentType>> = { ...NOTES_1_4, 5: Unit5Notes, 6: Unit6Notes };

const CHEAT: Partial<Record<UnitId, string[]>> = {
  1: ['soy / eres / es / somos / sois / son · tengo… años · me llamo', 'род: -o→-a, согласная→+a (alemán→alemana), -ista/-ante/-ense — одна форма', '16–29 одним словом с ударением (dieciséis, veintidós); 31+ через y'],
  2: ['el/la/los/las, un/una/unos/unas; la mano, la foto, el idioma, el sofá, el clima', 'a+el=al, de+el=del', 'hago, quiero; por + сущ., porque + глагол, para + инфинитив'],
  3: ['ser — описать; hay — есть (без el/la); estar — где находится', 'mucho/a/os/as + сущ.; muy + прил.; глагол + mucho', 'el … más … de; ¿qué? (определить) / ¿cuál? (выбрать)'],
  4: ['este/esta/estos/estas, esto; la azul, la de tirantes', 'rojo/a/os/as; verde(s), azul(es); naranja, rosa — неизменяемые', 'cuesta/cuestan; tengo que + инф.; prefiero, voy', 'quinientos, setecientos, novecientos; mil; un millón'],
  5: [
    'Es + (muy/bastante/un poco*) + прил.; tiene el pelo… / los ojos…; *un poco — только «негативные»',
    'me/te/le/nos/os/les + gusta (ед. ч., инфинитив) / gustan (мн. ч.); encantar без mucho; артикль: me gusta el cine',
    'y + no = ni; también ↔ tampoco; a mí sí / a mí no',
    'mi/mis, tu/tus, su/sus, nuestro/a/os/as, vuestro/a/os/as — по предмету; без артикля',
    'mí, tú, té, él, qué, cómo, por qué, sí — с ударением; ti — никогда',
  ],
  6: [
    'el lunes (один раз), los lunes (каждый), hoy es Ø lunes',
    'es la una / son las dos; :35–:55 — menos + следующий час; 12:45 = la una menos cuarto',
    'a las… de la mañana / del mediodía / de la tarde / de la noche',
    'primero → después → luego; antes de / después de + инфинитив (acostarme)',
    'o>ue: vuelvo, duermo, puedo, me acuesto · e>ie: empiezo, quiero, prefiero, me despierto · e>i: me visto, pido, sirvo · -go: salgo, hago, pongo, tengo',
  ],
};

export function NotesMode({ section }: { section: SectionId }) {
  const units = useSectionUnits(section);
  const errors = units.flatMap((u) => tasksFor('t11', [u]).flatMap((t) => t.items));
  return (
    <div className="notes">
      {section === 'zachet' && <UnitPicker />}
      <nav className="notes-toc">
        {units.map((u) => (
          <a key={u} href={`#u${u}`} onClick={(e) => { e.preventDefault(); document.getElementById(`notes-u${u}`)?.scrollIntoView({ behavior: 'smooth' }); }}>
            Юнит {u}
          </a>
        ))}
        <a href="#errors" onClick={(e) => { e.preventDefault(); document.getElementById('notes-errors')?.scrollIntoView({ behavior: 'smooth' }); }}>Типичные ошибки</a>
        <a href="#cheat" onClick={(e) => { e.preventDefault(); document.getElementById('notes-cheat')?.scrollIntoView({ behavior: 'smooth' }); }}>Шпаргалка</a>
      </nav>
      {units.map((u) => {
        const N = NOTES[u];
        return (
          <section key={u} id={`notes-u${u}`} className="notes-unit">
            <h2>Юнит {u}. {UNIT_TITLES[u]}</h2>
            {N ? <N /> : <p className="muted">Конспект пока пуст.</p>}
          </section>
        );
      })}
      <section id="notes-errors" className="notes-unit">
        <h2>Типичные ошибки</h2>
        <table className="note-table">
          <thead>
            <tr><th>✗ так нельзя</th><th>✓ правильно</th><th>почему</th></tr>
          </thead>
          <tbody>
            {errors.map((it, i) => (
              <tr key={i}>
                <td className="bad-text">{it.text}</td>
                <td className="ok-text">{it.blanks[0].accept[0]}</td>
                <td className="muted small">{it.explain}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section id="notes-cheat" className="notes-unit cheat">
        <h2>Шпаргалка</h2>
        {units.map((u) =>
          CHEAT[u] ? (
            <div key={u}>
              <h3>Юнит {u}</h3>
              <ul>{CHEAT[u]!.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          ) : null,
        )}
      </section>
    </div>
  );
}

export { CHEAT };
