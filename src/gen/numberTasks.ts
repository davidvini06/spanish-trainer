import type { Task } from '../lib/types';
import { Rng } from '../lib/random';
import { bigNumberToWords, numberToWords } from './numbers';

/** Числа 0–100: цифры → слова или слова → цифры. */
export function genNumberTask(rng: Rng): Task {
  const n = rng.next() < 0.3 ? rng.pick([16, 21, 22, 23, 26, 15, 14, 13, 12, 11, 100]) : rng.int(0, 100);
  const words = numberToWords(n);
  if (rng.next() < 0.75)
    return { id: `gen-num-${n}`, type: 't18', unit: 1, generated: true, items: [{ text: `${n} — ___`, blanks: [{ accept: [words] }], explain: n >= 31 && n % 10 ? 'с 31: десятки + y + единицы (treinta y uno)' : n >= 16 && n <= 29 ? 'с 16 по 29 — одним словом (dieciséis, veintidós)' : undefined }] };
  return { id: `gen-numw-${n}`, type: 't18', unit: 1, generated: true, instruction: 'Напишите число цифрами.', items: [{ text: `${words} — ___`, blanks: [{ accept: [String(n)] }] }] };
}

const FEM_NOUNS = ['personas', 'casas', 'camisetas', 'páginas'];
const MASC_NOUNS = ['euros', 'habitantes', 'kilómetros', 'libros'];

/** Числа 100–1 000 000 (юнит 4), иногда с существительным ж. р. */
export function genBigNumberTask(rng: Rng): Task {
  const kind = rng.int(0, 3);
  const n = kind === 0 ? rng.int(101, 999) : kind === 1 ? rng.int(1, 99) * 1000 + rng.pick([0, 0, rng.int(1, 999)]) : kind === 2 ? rng.pick([100, 200, 500, 700, 900, 1000, 2000, 1_000_000, 2_000_000, 3_453_276]) : rng.int(1000, 999_999);
  const fem = rng.next() < 0.3 && n % 1_000_000 !== 0;
  const noun = fem ? rng.pick(FEM_NOUNS) : rng.pick(MASC_NOUNS);
  const words = bigNumberToWords(n, fem);
  const show = n.toLocaleString('ru-RU');
  return {
    id: `gen-big-${n}-${fem}`,
    type: 't26',
    unit: 4,
    generated: true,
    items: [{ text: `${show} ${noun} — ___ ${noun}`, blanks: [{ accept: [words], full: true }], explain: fem ? 'перед существительным ж. р.: -cientas, una' : n >= 1_000_000 ? 'un millón, dos millones (+ de перед существительным в круглых числах)' : '100 = cien, 101–199 = ciento…, 500 = quinientos, 700 = setecientos, 900 = novecientos' }],
  };
}
