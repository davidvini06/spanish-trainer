/**
 * Генератор пробного варианта: 10 блоков по 7 пропусков (как в Repaso), плюс свободное письмо.
 */
import { buildBoxTask, GENERATORS, tasksFor } from './index';
import { revealBlank } from '../lib/dsl';
import { Rng } from '../lib/random';
import type { Item, TaskType, UnitId } from '../lib/types';
import { genVerbTask } from '../gen/grammar';
import { genTimeTask } from '../gen/timeTasks';
import { writingFor, type WritingPrompt } from './writing';
import { gapTask, listeningFor, questionsTask, tfTask, type Listening } from './listening';

export interface ExamSection {
  instruction: string;
  box?: string[];
  context?: string;
  type: TaskType;
  unit: UnitId;
  items: Item[];
}

export interface ExamBlock {
  id: string;
  title: string;
  sections: ExamSection[];
  /** id текста из LISTENING: в блоке показывается плеер. */
  listening?: string;
}

export interface Exam {
  id: string;
  title: string;
  createdAt: number;
  blocks: ExamBlock[];
  writing: WritingPrompt[];
  units: UnitId[];
}

export const BLANKS_PER_BLOCK = 7;

export const blanksOf = (items: Item[]) => items.reduce((s, it) => s + it.blanks.length, 0);
export const examMax = (e: Exam) => e.blocks.reduce((s, b) => s + b.sections.reduce((a, x) => a + blanksOf(x.items), 0), 0);

/** Берёт пункты из списка, пока не наберётся ровно n пропусков (пункты с лишними пропусками пропускает). */
export function takeBlanks(items: Item[], n: number, used: Set<string>): Item[] {
  const out: Item[] = [];
  let total = 0;
  for (const it of items) {
    if (total >= n) break;
    if (used.has(it.text)) continue;
    if (total + it.blanks.length > n) continue;
    out.push(it);
    used.add(it.text);
    total += it.blanks.length;
  }
  return out;
}

function items(type: TaskType, units: readonly UnitId[], rng: Rng, filter: (it: Item) => boolean = () => true): Item[] {
  return rng.shuffle(tasksFor(type, units).flatMap((t) => t.items).filter(filter));
}

function generated(type: TaskType, rng: Rng, n: number, units: readonly UnitId[]): Item[] {
  const g = GENERATORS[type];
  if (!g) return [];
  return Array.from({ length: n }, () => g.gen(rng, units).items).flat();
}

/** Вариант КР по юнитам 5–6. */
export function buildKrExam(seed = Date.now()): Exam {
  const rng = new Rng(seed);
  const U: UnitId[] = [5, 6];
  const used = new Set<string>();
  const blocks: ExamBlock[] = [];
  const add = (id: string, title: string, sections: (ExamSection | undefined)[]) => {
    const ss = sections.filter((s): s is ExamSection => !!s && s.items.length > 0);
    blocks.push({ id, title, sections: ss });
  };

  // 1. Внешность и характер
  const lookPool = [...tasksFor('t1', U)];
  const b1 = buildBoxTask(lookPool, rng, 7, 'extra', ['look', 'character']);
  add('look', 'Внешность и характер', [b1 && { instruction: 'Completa las frases con las palabras del recuadro. Hay palabras de más.', box: b1.box, type: 't1', unit: 5, items: b1.items }]);

  // 2. Семья и музыка: определения + музыка
  const defs = [...tasksFor('t2', U), ...tasksFor('t1', U)];
  const b2 = buildBoxTask(defs, rng, 7, 'extra', ['def', 'family', 'music']);
  add('family', 'Семья и музыка', [b2 && { instruction: 'Completa las frases con las palabras del recuadro. Hay palabras de más.', box: b2.box, type: 't2', unit: 5, items: b2.items }]);

  // 3–4. gustar / encantar: форма и местоимение (из одного банка, разные пункты)
  const gus = [...items('t5', U, rng), ...generated('t5', rng, 20, U)];
  const forms = takeBlanks(gus.map((it) => ({ ...revealBlank(it, 0), _src: it.text }) as Item), BLANKS_PER_BLOCK, used);
  add('gustar', 'gustar / encantar', [{ instruction: 'Completa con gusta / gustan o encanta / encantan (el verbo está entre paréntesis).', type: 't5', unit: 5, items: forms }]);
  const usedSrc = new Set(forms.map((f) => (f as Item & { _src?: string })._src!));
  const prons = takeBlanks(gus.filter((it) => !usedSrc.has(it.text)).map((it) => revealBlank(it, 1)), BLANKS_PER_BLOCK, used);
  add('pron', 'Местоимения с gustar', [{ instruction: 'Completa con me, te, le, nos, os o les.', type: 't5', unit: 5, items: prons }]);

  // 5. Притяжательные
  const poss = [...items('t6', U, rng), ...generated('t6', rng, 10, U)];
  add('poss', 'Притяжательные', [{ instruction: 'Completa con el posesivo correspondiente. Atención al género y al número.', type: 't6', unit: 5, items: takeBlanks(rng.shuffle(poss), BLANKS_PER_BLOCK, used) }]);

  // 6. Ударения
  add('acc', 'Ударения (tildes diacríticas)', [{ instruction: 'Elige la opción correcta.', type: 't7', unit: 5, items: takeBlanks(items('t7', U, rng), BLANKS_PER_BLOCK, used) }]);

  // 7. Дни, части суток, частотность: 4 пропуска el/los/Ø + 3 из рамки
  const days = takeBlanks(items('t8', U, rng), 4, used);
  const b7 = buildBoxTask(tasksFor('t1', U), rng, 3, 'extra', 'days');
  add('days', 'Дни, части суток, частотность', [
    { instruction: 'Escribe el, los o Ø (sin artículo).', type: 't8', unit: 6, items: days },
    b7 && { instruction: 'Completa con las palabras del recuadro. Hay palabras de más.', box: b7.box, type: 't1', unit: 6, items: b7.items },
  ]);

  // 8. Время: 3 «дописать часть», 2 «¿Qué hora es?», 2 «¿A qué hora…?»
  const part = takeBlanks(items('t9', U, rng, (it) => it.topic === 'part'), 3, used);
  const genT: Item[] = [];
  while (genT.length < 4) {
    const t = genTimeTask(rng);
    const it = t.items[0];
    const isQ = it.text.startsWith('¿Qué hora es?') && !it.text.includes('без части');
    const isA = it.text.startsWith('¿A qué hora');
    const needQ = genT.filter((x) => x.text.startsWith('¿Qué')).length < 2;
    const needA = genT.filter((x) => x.text.startsWith('¿A qué')).length < 2;
    if ((isQ && needQ) || (isA && needA)) genT.push({ ...it, explain: it.explain });
  }
  add('time', 'Время', [
    { instruction: 'Escribe la parte de la hora que falta.', type: 't9', unit: 6, items: part },
    { instruction: 'Escribe la hora en palabras con la parte del día (de la mañana / de la tarde / de la noche).', type: 't9', unit: 6, items: genT },
  ]);

  // 9. Распорядок и коннекторы: 4 возвратных + 3 коннектора
  const refl = takeBlanks(
    [...items('t4', U, rng, (it) => /\b(me|te|se|nos|os) /.test(it.blanks[0].accept[0])), ...Array.from({ length: 10 }, () => genVerbTask(rng, { units: [6], reflexiveOnly: true }).items[0])],
    4,
    used,
  );
  const conn = takeBlanks(items('t10', U, rng), 3, used);
  add('routine', 'Распорядок и коннекторы', [
    { instruction: 'Escribe el verbo en presente. Incluye el pronombre.', type: 't4', unit: 6, items: refl },
    { instruction: 'Completa con primero, después, luego, antes de o después de (o con el infinitivo con pronombre).', type: 't10', unit: 6, items: conn },
  ]);

  // 10. Неправильные глаголы
  const irr = takeBlanks(
    [
      ...items('t4', U, rng, (it) => !/\b(me|te|se|nos|os) /.test(it.blanks[0].accept[0])),
      ...Array.from({ length: 10 }, () => genVerbTask(rng, { units: [6], irregularOnly: true }).items[0]).filter((it) => !it.blanks[0].accept[0].includes(' ')),
    ],
    BLANKS_PER_BLOCK,
    used,
  );
  add('irr', 'Неправильные глаголы', [{ instruction: 'Escribe el verbo en presente.', type: 't4', unit: 6, items: irr }]);

  // 11. Аудирование: вопросы + верно/неверно, добираем до 7 пропусками в тексте
  const lb = listeningBlock(U, rng, used);
  if (lb) blocks.push(lb);

  const writing = rng.shuffle(writingFor(U)).slice(0, 2);
  return { id: `kr-${seed}`, title: 'Пробная КР · юниты 5–6', createdAt: Date.now(), blocks, writing, units: U };
}

/** Блок аудирования по одному тексту: вопросы, верно/неверно и пропуски — ровно 7 баллов. */
export function listeningBlock(units: readonly UnitId[], rng: Rng, used: Set<string>): ExamBlock | undefined {
  return listeningBlockFrom(listeningFor(units), rng, used);
}

/** То же, но из заданного списка текстов (тренировка по темам КР). */
export function listeningBlockFrom(list: readonly Listening[], rng: Rng, used: Set<string> = new Set()): ExamBlock | undefined {
  for (const l of rng.shuffle(list)) {
    const q = questionsTask(l).items;
    const tf = tfTask(l).items;
    if (q.length + tf.length > BLANKS_PER_BLOCK) continue;
    // лишние пропуски в реплике (монолог — одна реплика) открываем, чтобы набрать ровно нужное число
    let need = BLANKS_PER_BLOCK - q.length - tf.length;
    const gaps: Item[] = [];
    for (let it of gapTask(l, rng.int(1, 1e6)).items) {
      if (need <= 0) break;
      while (it.blanks.length > need) it = revealBlank(it, rng.int(0, it.blanks.length - 1));
      gaps.push(it);
      need -= it.blanks.length;
    }
    if (q.length + tf.length + blanksOf(gaps) !== BLANKS_PER_BLOCK) continue;
    [...q, ...tf, ...gaps].forEach((it) => used.add(it.text));
    const all: ExamSection[] = [
      { instruction: 'Escucha el texto y responde a las preguntas.', type: 'au3', unit: l.unit, items: q },
      { instruction: '¿Verdadero o falso?', type: 'au4', unit: l.unit, items: tf },
      { instruction: 'Escucha otra vez y completa las palabras que faltan.', type: 'au2', unit: l.unit, items: gaps },
    ];
    const sections = all.filter((x) => x.items.length > 0);
    return { id: 'listen', title: `Аудирование: ${l.title}`, sections, listening: l.id };
  }
  return undefined;
}

/** Вариант для раздела: КР — юниты 5–6; зачёт — по выбранным юнитам. */
export function buildExam(section: 'kr' | 'zachet', units: readonly UnitId[], seed = Date.now()): Exam {
  if (section === 'kr') return buildKrExam(seed);
  return buildZachetExam(units, seed);
}

const KR_BLOCK_UNIT: Record<string, UnitId> = { look: 5, family: 5, gustar: 5, pron: 5, poss: 5, acc: 5, days: 6, time: 6, routine: 6, irr: 6 };

/** Блок из одного типа: ручные пункты + генератор, ровно 7 пропусков (или undefined, если не набирается). */
function simpleBlock(id: string, title: string, instruction: string, types: TaskType[], unit: UnitId, rng: Rng, used: Set<string>, filter?: (it: Item) => boolean): ExamBlock | undefined {
  const pool = rng.shuffle([...types.flatMap((t) => items(t, [unit], rng, filter)), ...types.flatMap((t) => generated(t, rng, 12, [unit]))]);
  const its = takeBlanks(pool, BLANKS_PER_BLOCK, used);
  if (blanksOf(its) !== BLANKS_PER_BLOCK) return undefined;
  return { id, title, sections: [{ instruction, type: types[0], unit, items: its }] };
}

/** Зачёт: до 10 блоков по 7 пропусков из выбранных юнитов (поровну по юнитам). */
export function buildZachetExam(units: readonly UnitId[], seed = Date.now()): Exam {
  const rng = new Rng(seed);
  const used = new Set<string>();
  const byUnit = new Map<UnitId, (() => ExamBlock | undefined)[]>();
  const reg = (u: UnitId, f: () => ExamBlock | undefined) => {
    if (!units.includes(u)) return;
    byUnit.set(u, [...(byUnit.get(u) ?? []), f]);
  };
  if (units.includes(5) || units.includes(6)) {
    const kr = buildKrExam(seed);
    for (const b of kr.blocks) reg(KR_BLOCK_UNIT[b.id], () => b);
  }
  reg(1, () => simpleBlock('greet', 'Приветствия и вопросы о себе', 'Переведите / дополните по-испански.', ['t14'], 1, rng, used));
  reg(1, () => simpleBlock('art', 'Род и артикли', 'Вставьте артикль или нужную форму слова.', ['t15', 't16'], 1, rng, used));
  reg(1, () => simpleBlock('ser', 'ser, tener, llamarse', 'Вставьте форму глагола в presente.', ['t17'], 1, rng, used));
  reg(1, () => simpleBlock('num', 'Числа 0–100', 'Напишите число словами (или цифрами).', ['t18'], 1, rng, used));
  reg(1, () => simpleBlock('prof', 'Профессии, национальности, языки', 'Впишите испанское слово без артикля.', ['t19'], 1, rng, used));
  reg(2, () => simpleBlock('places', 'Места и досуг (al, del)', 'Дополните перевод.', ['t20'], 2, rng, used));
  reg(2, () => simpleBlock('pres', 'Presente: правильные, hacer, querer', 'Вставьте форму глагола в presente.', ['t21'], 2, rng, used));
  reg(2, () => simpleBlock('porpara', 'por / porque / para', 'Выберите por, porque или para.', ['t22'], 2, rng, used));
  reg(3, () => simpleBlock('hay', 'hay / estar / ser', 'Вставьте hay, está / están или es / son.', ['t23'], 3, rng, used));
  reg(3, () => simpleBlock('cuant', 'muy / mucho, вопросы, superlativo', 'Вставьте пропущенное слово.', ['t24'], 3, rng, used));
  reg(3, () => {
    const t = buildBoxTask(tasksFor('t1', [3]), rng, 7, 'extra', 'geo');
    return t && blanksOf(t.items) === 7 ? { id: 'geo', title: 'Погода и география', sections: [{ instruction: 'Completa con las palabras del recuadro. Hay palabras de más.', box: t.box, type: 't1', unit: 3, items: t.items }] } : undefined;
  });
  reg(4, () => simpleBlock('dem', 'Демонстративы, цвета, покупки', 'Вставьте слово в нужной форме.', ['t25'], 4, rng, used));
  reg(4, () => simpleBlock('big', 'Числа 100–1 000 000', 'Напишите число словами.', ['t26'], 4, rng, used));
  reg(4, () => simpleBlock('pref', 'preferir, ir, tener que', 'Вставьте форму глагола в presente.', ['t4'], 4, rng, used));

  // по кругу по юнитам, внутри юнита — случайные блоки
  const queues = new Map([...byUnit].map(([u, fs]) => [u, rng.shuffle(fs)] as const));
  const picked: { u: UnitId; b: ExamBlock }[] = [];
  const order = rng.shuffle([...queues.keys()]);
  while (picked.length < 10 && [...queues.values()].some((q) => q.length)) {
    for (const u of order) {
      if (picked.length >= 10) break;
      const q = queues.get(u)!;
      while (q.length) {
        const b = q.shift()!();
        if (b && b.sections.length) {
          picked.push({ u, b });
          break;
        }
      }
    }
  }
  picked.sort((a, b) => a.u - b.u);
  const writing = rng.shuffle(writingFor(units)).slice(0, 2);
  return { id: `zachet-${seed}`, title: `Пробный вариант · зачёт (юниты ${[...units].sort().join(', ')})`, createdAt: Date.now(), blocks: picked.map((p) => p.b), writing, units: [...units] };
}
