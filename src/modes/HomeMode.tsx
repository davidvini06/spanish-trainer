import { navigate } from '../lib/router';
import { useAppState } from '../state/AppState';
import type { SectionId } from '../lib/types';
import { UNITS } from '../content';

function summary(s: { byType: Record<string, { ok: number; total: number }> }) {
  const all = Object.values(s.byType).reduce((a, x) => ({ ok: a.ok + x.ok, total: a.total + x.total }), { ok: 0, total: 0 });
  return all.total ? `${Math.round((100 * all.ok) / all.total)}% верно из ${all.total}` : 'ещё не начато';
}

export function HomeMode() {
  const { data } = useAppState();
  const card = (id: SectionId, title: string, sub: string, items: string[]) => {
    const sp = data.sections[id];
    const lastExam = sp.exams[sp.exams.length - 1];
    return (
      <button type="button" className="home-card" onClick={() => navigate(id, 'practice')}>
        <div className="home-title">{title}</div>
        <div className="muted">{sub}</div>
        <ul>
          {items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <div className="home-stat">
          <span>{summary(sp)}</span>
          {lastExam && <span> · последний вариант: {lastExam.score}/{lastExam.max}</span>}
        </div>
      </button>
    );
  };
  const counts = (units: number[]) => {
    const u = UNITS.filter((x) => units.includes(x.unit));
    return `${u.reduce((a, x) => a + x.words.length, 0)} слов · ${u.reduce((a, x) => a + x.tasks.reduce((b, t) => b + t.items.length, 0), 0)} ручных заданий`;
  };
  return (
    <div className="home">
      <h1>Испанский: КР и зачёт</h1>
      <p className="muted">Aula internacional Plus 1 · юниты 1–6. Цифры 1–8 переключают режимы, Esc — на главную, ⌥+буква — á é í ó ú ñ.</p>
      <div className="home-grid">
        {card('kr', 'КР', `Юниты 5–6 · письменно · ${counts([5, 6])}`, [
          'Внешность, характер, семья, музыка',
          'gustar / encantar, притяжательные, ударения',
          'Дни, частотность, время, распорядок',
          'Неправильные глаголы, пробная КР на 77 баллов (с аудированием)',
        ])}
        {card('zachet', 'Зачёт', `Юниты 1–6 · письменно + аудирование + произношение · ${counts([1, 2, 3, 4, 5, 6])}`, [
          'Всё из КР плюс юниты 1–4',
          'Выбор юнитов галочками',
          'Аудирование: диктант, пропуски, вопросы',
          'Произношение: проверка понятности фразы',
        ])}
      </div>
    </div>
  );
}
