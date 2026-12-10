import { parseItem } from '../lib/dsl';
import type { Item, Task, TaskType, UnitId } from '../lib/types';
import { findVerb, type Person } from '../gen/verbs';
import { verbExplain } from '../gen/grammar';
import { digitsAccepts, timeAccepts, type PartMode, type TimeMode } from '../gen/time';

/** Каждая строка — отдельное задание из одного пункта. */
export function mk(type: TaskType, unit: UnitId, lines: string[], topic?: string, instruction?: string): Task[] {
  return lines.map((line, i) => ({
    id: `${type}-u${unit}${topic ? '-' + topic : ''}-${i + 1}`,
    type,
    unit,
    instruction,
    items: [parseItem(line, topic)],
  }));
}

export interface VerbMeta {
  verb: string;
  person: Person;
}

/** Глагол в presente: строка с [ответом], инфинитив и лицо (для тестов). */
export function vt(unit: UnitId, line: string, inf: string, person: Person, i: number, type: TaskType = 't4'): Task {
  const verb = findVerb(inf);
  if (!verb) throw new Error(`Нет глагола ${inf}`);
  const item: Item = parseItem(`${line} (${inf})`);
  item.explain ??= verbExplain(verb, person);
  item.meta = { verb: inf, person } satisfies VerbMeta;
  return { id: `${type}-u${unit}-v${i}`, type, unit, items: [item] };
}

export function vts(unit: UnitId, rows: [string, string, Person][], type: TaskType = 't4'): Task[] {
  return rows.map(([line, inf, p], i) => vt(unit, line, inf, p, i + 1, type));
}

export interface TimeMeta {
  h: number;
  m: number;
  mode: TimeMode | 'digits';
  part: PartMode;
}

/**
 * Время. manual — эталон, написанный вручную (тест проверяет, что он входит в варианты генератора).
 * kind: 'q' — ¿Qué hora es? hh:mm → слова; 'a' — ¿A qué hora…? → a las…; 'd' — слова → цифры.
 */
export function tm(kind: 'q' | 'a' | 'd', text: string, hhmm: string, manual: string, part: PartMode, i: number): Task {
  const [h, m] = hhmm.split(':').map(Number);
  let accept: string[];
  if (kind === 'd') accept = digitsAccepts(h, m, part === 'required');
  else accept = timeAccepts(h, m, kind === 'q' ? 'es' : 'a', part);
  const ordered = [manual, ...accept.filter((a) => a !== manual)];
  const item: Item = {
    text,
    blanks: [{ accept: ordered, full: kind !== 'd' }],
    meta: { h, m, mode: kind === 'q' ? 'es' : kind === 'a' ? 'a' : 'digits', part, manual } satisfies TimeMeta & { manual: string },
  };
  return { id: `t9-u6-${kind}${i}`, type: 't9', unit: 6, items: [item] };
}
