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
