/** Пословное сравнение эталона с вводом (диктант, произношение). */
import { stripAccents } from './normalize';

export type WordStatus = 'ok' | 'accent' | 'missing' | 'wrong' | 'extra';
export interface DiffToken {
  word: string; // слово эталона (или лишнее слово ввода для extra)
  got?: string; // что написано / распознано
  status: WordStatus;
}

export const tokenize = (s: string) =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[¿¡?!.,;:«»"“”()…—–-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

/**
 * Выравнивание по LCS без учёта ударений; совпавшие пары проверяются на ударения.
 * Подряд идущие «пропущено» + «лишнее» склеиваются в «ошибка» (wrong).
 */
export function diffWords(reference: string, input: string): DiffToken[] {
  const a = tokenize(reference);
  const b = tokenize(input);
  const ka = a.map(stripAccents);
  const kb = b.map(stripAccents);
  const n = a.length;
  const m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = ka[i] === kb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const raw: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && ka[i] === kb[j]) {
      raw.push({ word: a[i], got: b[j], status: a[i] === b[j] ? 'ok' : 'accent' });
      i++;
      j++;
    } else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) {
      raw.push({ word: b[j], got: b[j], status: 'extra' });
      j++;
    } else {
      raw.push({ word: a[i], status: 'missing' });
      i++;
    }
  }
  // склейка missing+extra → wrong
  const out: DiffToken[] = [];
  for (let k = 0; k < raw.length; k++) {
    const t = raw[k];
    const nx = raw[k + 1];
    if (t.status === 'missing' && nx?.status === 'extra') {
      out.push({ word: t.word, got: nx.got, status: 'wrong' });
      k++;
    } else if (t.status === 'extra' && nx?.status === 'missing') {
      out.push({ word: nx.word, got: t.got, status: 'wrong' });
      k++;
    } else out.push(t);
  }
  return out;
}

/** Доля верных слов эталона (ударение — ошибка, если strictAccents). */
export function diffScore(d: DiffToken[], strictAccents = true): { ok: number; total: number } {
  const total = d.filter((t) => t.status !== 'extra').length;
  const ok = d.filter((t) => t.status === 'ok' || (!strictAccents && t.status === 'accent')).length;
  return { ok, total };
}
