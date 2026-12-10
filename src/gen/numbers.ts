/** Числа 0–100 словами (юнит 1) и обратно. */
const UNITS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const TENS: Record<number, string> = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };

export function numberToWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 100) throw new Error(`Число вне 0–100: ${n}`);
  if (n === 100) return 'cien';
  if (n < 30) return UNITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  return u === 0 ? TENS[t] : `${TENS[t]} y ${UNITS[u]}`;
}

/** Допустимые варианты: 21 = veintiuno, а в 16, 22, 23, 26 ударение обязательно. */
export function numberAccepts(n: number): string[] {
  const main = numberToWords(n);
  const out = [main];
  return [...new Set(out)];
}

export function wordsToNumber(s: string): number | undefined {
  const t = s.trim().toLowerCase().replace(/\s+/g, ' ');
  for (let n = 0; n <= 100; n++) if (numberToWords(n) === t) return n;
  return undefined;
}

const HUNDREDS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

/** 0–999: «cien» ровно для 100, «ciento uno»…; fem — doscientas, …, una (перед сущ. ж. р.). */
function below1000(n: number, fem: boolean, apocope: boolean): string {
  if (n === 100) return 'cien';
  const h = Math.floor(n / 100);
  const r = n % 100;
  const hw = h ? (fem && h > 1 ? HUNDREDS[h].replace(/os$/, 'as') : HUNDREDS[h]) : '';
  let rw = '';
  if (r) {
    rw = numberToWords(r);
    if (fem) rw = rw.replace(/uno$/, 'una').replace(/veintiuno$/, 'veintiuna');
    else if (apocope) rw = rw.replace(/veintiuno$/, 'veintiún').replace(/(^| )uno$/, '$1un');
  }
  return [hw, rw].filter(Boolean).join(' ');
}

/**
 * Числа 0–999 999 999 словами (юнит 4). fem — для существительных ж. р. (doscientas personas).
 * 1 000 = mil, 2 000 = dos mil, 1 000 000 = un millón, 2 000 000 = dos millones.
 */
export function bigNumberToWords(n: number, fem = false): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999_999) throw new Error(`Число вне диапазона: ${n}`);
  if (n <= 100) return fem && n % 10 === 1 && n !== 11 ? numberToWords(n).replace(/uno$/, 'una') : numberToWords(n);
  const millions = Math.floor(n / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1000);
  const rest = n % 1000;
  const parts: string[] = [];
  if (millions) parts.push(millions === 1 ? 'un millón' : `${below1000(millions, false, true)} millones`);
  if (thousands) parts.push(thousands === 1 ? 'mil' : `${below1000(thousands, fem, true)} mil`);
  if (rest) parts.push(below1000(rest, fem, false));
  return parts.join(' ');
}
