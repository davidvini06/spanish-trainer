import type { Item, SectionId, Task, TaskType, TaskTypeInfo, UnitId } from '../lib/types';
import { Rng } from '../lib/random';
import type { Word } from './words';
import { WORDS_U5 } from './unit5/words';
import { WORDS_U6 } from './unit6/words';
import { T11_U5, T12_U5, T1_U5, T2_U5, T3_U5, T5_U5, T6_U5, T7_U5 } from './unit5/tasks';
import { T10_U6, T11_U6, T12_U6, T1_U6, T4_U6, T8_U6, T9_U6 } from './unit6/tasks';
import { genFamilyTask } from '../gen/family';
import { genGustar, genPossessive, genVerbTask } from '../gen/grammar';
import { genTimeTask } from '../gen/timeTasks';
import { UNIT_PACKS_1_4 } from './units1to4/index';
import { genBigNumberTask, genNumberTask } from '../gen/numberTasks';

export interface UnitPack {
  unit: UnitId;
  title: string;
  words: Word[];
  tasks: Task[];
}

export const UNIT_TITLES: Record<UnitId, string> = {
  1: 'Знакомство: приветствия, числа, профессии',
  2: 'Досуг, языки, presente',
  3: 'Страны, география, hay / estar',
  4: 'Одежда, цвета, покупки',
  5: 'Внешность, характер, семья, вкусы',
  6: 'Распорядок дня и время',
};

export const UNITS: UnitPack[] = [
  ...UNIT_PACKS_1_4,
  { unit: 5, title: UNIT_TITLES[5], words: WORDS_U5, tasks: [...T1_U5, ...T2_U5, ...T3_U5, ...T5_U5, ...T6_U5, ...T7_U5, ...T11_U5, ...T12_U5] },
  { unit: 6, title: UNIT_TITLES[6], words: WORDS_U6, tasks: [...T1_U6, ...T4_U6, ...T8_U6, ...T9_U6, ...T10_U6, ...T11_U6, ...T12_U6] },
];

export const TASK_TYPES: TaskTypeInfo[] = [
  { id: 't1', title: 'Слово из рамки', instruction: 'Вставьте слово из рамки (каждое — один раз).', units: [5, 6] },
  { id: 't2', title: 'Слово по определению', instruction: 'Впишите слово по определению.', units: [5] },
  { id: 't3', title: 'Текст про семью', instruction: 'Прочитайте текст и впишите, кем приходятся друг другу родственники.', units: [5] },
  { id: 't4', title: 'Глагол в presente', instruction: 'Поставьте глагол в presente. У возвратных — с местоимением.', units: [1, 2, 4, 6] },
  { id: 't5', title: 'gustar / encantar', instruction: 'Вставьте местоимение и форму gustar / encantar.', units: [5] },
  { id: 't6', title: 'Притяжательные', instruction: 'Вставьте mi/mis, tu/tus, su/sus, nuestro…, vuestro…', units: [5] },
  { id: 't7', title: 'Ударение: mi / mí…', instruction: 'Выберите правильное написание.', units: [5] },
  { id: 't8', title: 'el / los / Ø + день', instruction: 'Выберите el, los или Ø (без артикля).', units: [6] },
  { id: 't9', title: 'Время', instruction: 'Напишите время словами (или цифрами).', units: [6] },
  { id: 't10', title: 'Коннекторы', instruction: 'primero / después / luego, antes de / después de + инфинитив.', units: [6] },
  { id: 't11', title: 'Найди и исправь', instruction: 'Перепишите фразу без ошибки.', units: [5, 6] },
  { id: 't12', title: 'Перевод', instruction: 'Переведите на испанский.', units: [5, 6] },
  { id: 't13', title: 'Свободное письмо', instruction: 'Напишите 3–4 предложения.', units: [5, 6] },
  { id: 't14', title: 'Приветствия', instruction: 'Переведите выражение на испанский.', units: [1] },
  { id: 't15', title: 'Артикли и род', instruction: 'Вставьте указанный артикль.', units: [1, 2] },
  { id: 't16', title: 'Мужская / женская форма', instruction: 'Напишите нужную форму слова.', units: [1] },
  { id: 't17', title: 'ser / tener / llamarse', instruction: 'Вставьте форму глагола.', units: [1] },
  { id: 't18', title: 'Числа 0–100', instruction: 'Напишите число словами (или цифрами).', units: [1] },
  { id: 't19', title: 'Профессии, национальности, языки', instruction: 'Впишите испанское слово без артикля.', units: [1, 2] },
  { id: 't20', title: 'Места и досуг (al, del)', instruction: 'Дополните перевод.', units: [1, 2] },
  { id: 't21', title: 'Presente: правильные, hacer, querer', instruction: 'Вставьте форму глагола.', units: [2] },
  { id: 't22', title: 'por / porque / para', instruction: 'Выберите por, porque или para.', units: [2] },
  { id: 't23', title: 'hay / estar / ser', instruction: 'Вставьте hay, está/están или es/son.', units: [3] },
  { id: 't24', title: 'muy / mucho, qué / cuál', instruction: 'Вставьте пропущенное слово.', units: [3, 4] },
  { id: 't25', title: 'Демонстративы и цвета', instruction: 'Вставьте este/esta/estos/estas/esto или цвет в нужной форме.', units: [4] },
  { id: 't26', title: 'Числа 100–1 000 000', instruction: 'Напишите число словами.', units: [4] },
  { id: 'au1', title: 'Аудирование: диктант', instruction: 'Запишите фразу на слух.', units: [1, 2, 3, 4, 5, 6] },
  { id: 'au2', title: 'Аудирование: пропуски в тексте', instruction: 'Впишите пропущенные слова.', units: [1, 2, 3, 4, 5, 6] },
  { id: 'au3', title: 'Аудирование: вопросы по содержанию', instruction: 'Ответьте по-испански.', units: [1, 2, 3, 4, 5, 6] },
  { id: 'au4', title: 'Аудирование: верно / неверно', instruction: 'Выберите верно или неверно.', units: [1, 2, 3, 4, 5, 6] },
  { id: 'pr', title: 'Произношение', instruction: 'Прочитайте фразу вслух.', units: [1, 2, 3, 4, 5, 6] },
];

export const typeInfo = (t: TaskType) => TASK_TYPES.find((x) => x.id === t)!;

export const SECTIONS: Record<SectionId, { title: string; units: UnitId[]; types: TaskType[] }> = {
  kr: { title: 'КР: юниты 5–6', units: [5, 6], types: ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't11', 't12'] },
  zachet: {
    title: 'Зачёт: юниты 1–6',
    units: [1, 2, 3, 4, 5, 6],
    types: ['t14', 't15', 't16', 't17', 't18', 't19', 't20', 't21', 't22', 't23', 't24', 't25', 't26', 't1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't11', 't12'],
  },
};

export function allTasks(): Task[] {
  return UNITS.flatMap((u) => u.tasks);
}

export function tasksFor(type: TaskType, units: readonly UnitId[]): Task[] {
  return UNITS.filter((u) => units.includes(u.unit)).flatMap((u) => u.tasks.filter((t) => t.type === type));
}

export function wordsFor(units: readonly UnitId[]): Word[] {
  return UNITS.filter((u) => units.includes(u.unit)).flatMap((u) => u.words);
}

/** Типы, у которых в выбранных юнитах есть задания (или генератор). */
export function typesAvailable(section: SectionId, units: readonly UnitId[]): TaskType[] {
  return SECTIONS[section].types.filter((t) => tasksFor(t, units).length > 0 || (GENERATORS[t] && GENERATORS[t]!.units.some((u) => units.includes(u))));
}

// ---------- генераторы ----------
export const GENERATORS: Partial<Record<TaskType, { units: UnitId[]; gen: (rng: Rng, units: readonly UnitId[]) => Task }>> = {
  t3: { units: [5], gen: (rng) => genFamilyTask(rng) },
  t4: { units: [1, 2, 4, 6], gen: (rng, units) => genVerbTask(rng, { units: [...units] }) },
  t5: { units: [5], gen: (rng) => genGustar(rng) },
  t6: { units: [5], gen: (rng) => genPossessive(rng) },
  t9: { units: [6], gen: (rng) => genTimeTask(rng) },
  t18: { units: [1], gen: (rng) => genNumberTask(rng) },
  t26: { units: [4], gen: (rng) => genBigNumberTask(rng) },
};

// ---------- рамка для типа 1 ----------
export type BoxMode = 'exact' | 'extra' | 'none';

const overlap = (a: Item, b: Item) => a.blanks[0].accept.some((x) => b.blanks[0].accept.includes(x));

/** Собирает задание с рамкой: n пунктов одной темы, ответы не пересекаются; extra — лишние слова из той же темы. */
export function buildBoxTask(pool: Task[], rng: Rng, n = 6, mode: BoxMode = 'extra', topic?: string | string[]): Task | undefined {
  const items = pool.flatMap((t) => t.items.map((it) => ({ it, unit: t.unit })));
  const topics = [...new Set(items.map((x) => x.it.topic ?? ''))];
  const tps = topic === undefined ? [rng.pick(topics)] : Array.isArray(topic) ? topic : [topic];
  const tp = tps.join('+');
  const same = rng.shuffle(items.filter((x) => tps.includes(x.it.topic ?? '')));
  const chosen: typeof same = [];
  for (const x of same) {
    if (chosen.length >= n) break;
    if (chosen.some((c) => overlap(c.it, x.it))) continue;
    chosen.push(x);
  }
  if (chosen.length === 0) return undefined;
  let box: string[] | undefined;
  if (mode !== 'none') {
    box = chosen.map((c) => c.it.blanks[0].accept[0]);
    if (mode === 'extra') {
      const extra = same
        .filter((x) => !chosen.includes(x) && !chosen.some((c) => overlap(c.it, x.it)))
        .map((x) => x.it.blanks[0].accept[0])
        .filter((w) => !box!.includes(w) && !chosen.some((c) => c.it.blanks[0].accept.includes(w)));
      box.push(...[...new Set(extra)].slice(0, 3));
    }
    box = rng.shuffle(box);
  }
  return {
    id: `box-${tp}-${chosen.map((c) => c.it.text.length).join('.')}`,
    type: 't1',
    unit: chosen[0].unit,
    box,
    instruction: mode === 'none' ? 'Впишите подходящее слово (рамки нет).' : mode === 'extra' ? 'Вставьте слова из рамки. В рамке есть лишние слова.' : 'Вставьте слова из рамки, каждое — один раз.',
    items: chosen.map((c) => c.it),
  };
}
