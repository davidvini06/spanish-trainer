import { checkBlank, normalize, type CheckResult } from './normalize';
import type { Task } from './types';

export interface ItemResult {
  results: CheckResult[];
  ok: boolean;
  /** Число верных пропусков (для баллов КР). */
  points: number;
}

export type Values = string[][];

export const emptyValues = (task: Task): Values => task.items.map((it) => it.blanks.map(() => ''));

export function gradeTask(task: Task, values: Values): ItemResult[] {
  return task.items.map((it, i) => {
    const results = it.blanks.map((b, j) => {
      const v = values[i]?.[j] ?? '';
      if (b.options) {
        // выбор кнопкой: сравниваем как есть (ударение — суть задания, «почти» не бывает)
        const n = normalize(v);
        if (!n) return { verdict: 'empty' as const };
        return b.accept.some((a) => normalize(a) === n) ? { verdict: 'ok' as const, matched: b.accept[0] } : { verdict: 'bad' as const, input: n };
      }
      return checkBlank(v, b.accept, b.full);
    });
    const points = results.filter((r) => r.verdict === 'ok').length;
    return { results, ok: points === results.length, points };
  });
}

/** Ответ пользователя одной строкой (для журнала ошибок). */
export const joinValues = (vals: string[]) => vals.map((v) => v.trim() || '∅').join(' · ');
