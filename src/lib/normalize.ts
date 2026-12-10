/**
 * Нормализация и проверка ответов.
 * Пробелы и регистр не важны, финальная пунктуация не важна. Ударения — строго:
 * совпадение только без учёта ударений даёт 0 баллов и вердикт «почти».
 */

const ACCENT_MAP: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u', ñ: 'n' };

export function stripAccents(s: string): string {
  return s.replace(/[áéíóúüñ]/g, (c) => ACCENT_MAP[c]);
}

/** Базовая нормализация: NFC, нижний регистр, апострофы/тире, пробелы, пунктуация по краям. */
export function normalize(raw: string, full = false): string {
  let s = raw.normalize('NFC').toLowerCase();
  s = s.replace(/[’`´]/g, "'").replace(/[–—]/g, '-').replace(/ /g, ' ');
  if (full) {
    // целая фраза: внутренняя пунктуация не влияет (запятые, ¿ ¡, точки, кавычки, тире)
    s = s.replace(/[.,;:!?¡¿"«»()\-]/g, ' ');
  } else {
    s = s.replace(/^[\s.,;:!?¡¿"«»]+|[\s.,;:!?¡¿"«»]+$/g, '');
  }
  return s.replace(/\s+/g, ' ').trim();
}

export type Verdict = 'ok' | 'accent' | 'bad' | 'empty';

export interface CheckResult {
  verdict: Verdict;
  /** С каким вариантом сравнивали (для «почти» — тот, что совпал без ударений). */
  matched?: string;
  /** Индексы символов нормализованного ввода, где не хватает/лишнее ударение. */
  marks?: number[];
  /** Нормализованный ввод (для подсветки). */
  input?: string;
}

/** «Ø» можно ввести как Ø, 0, -, «—», «нет», «без артикля». */
function normalizeZero(s: string): string {
  return /^(ø|0|-|нет|без артикля|x)$/.test(s) ? 'ø' : s;
}

export function checkBlank(input: string, accept: readonly string[], full = false): CheckResult {
  const n = normalizeZero(normalize(input, full));
  if (!n) return { verdict: 'empty' };
  const norm = accept.map((a) => normalizeZero(normalize(a, full)));
  const i = norm.indexOf(n);
  if (i >= 0) return { verdict: 'ok', matched: accept[i], input: n };
  const bare = stripAccents(n);
  for (let k = 0; k < norm.length; k++) {
    if (stripAccents(norm[k]) === bare && norm[k].length === n.length) {
      const marks: number[] = [];
      for (let c = 0; c < n.length; c++) if (n[c] !== norm[k][c]) marks.push(c);
      return { verdict: 'accent', matched: accept[k], marks, input: n };
    }
  }
  return { verdict: 'bad', input: n };
}

/** Мягкая проверка русского ответа в карточках: ё=е, скобки не обязательны, любой из вариантов через , ; /. */
export function normalizeRu(s: string): string {
  return s
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[.!?¡¿«»"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function ruVariants(ru: string): string[] {
  const base = ru.replace(/\([^)]*\)/g, ' ');
  return base
    .split(/[,;/]| или /)
    .map((v) => normalizeRu(v))
    .filter(Boolean);
}

export function checkRu(input: string, ru: string): boolean {
  const n = normalizeRu(input);
  if (!n) return false;
  const vs = ruVariants(ru);
  if (vs.includes(n)) return true;
  // ввод может перечислять несколько вариантов
  return n.split(/[,;/]/).map((x) => x.trim()).some((x) => vs.includes(x));
}
