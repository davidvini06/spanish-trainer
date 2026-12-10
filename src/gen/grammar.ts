/** Параметрические генераторы: притяжательные, gustar/encantar, глагол × лицо. */
import type { Item, Task } from '../lib/types';
import { Rng } from '../lib/random';
import { conjugate, infinitive, PERSON_LABEL, REFLEXIVE, SUBJECTS, VERBS, type Person, type Verb } from './verbs';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- притяжательные ----------
export type Gender = 'm' | 'f';
export interface Noun {
  w: string;
  g: Gender;
  pl: boolean;
}

export const POSS_NOUNS: Noun[] = [
  { w: 'padre', g: 'm', pl: false }, { w: 'madre', g: 'f', pl: false }, { w: 'hermanos', g: 'm', pl: true },
  { w: 'hermanas', g: 'f', pl: true }, { w: 'casa', g: 'f', pl: false }, { w: 'libros', g: 'm', pl: true },
  { w: 'profesora', g: 'f', pl: false }, { w: 'perro', g: 'm', pl: false }, { w: 'amigas', g: 'f', pl: true },
  { w: 'abuelos', g: 'm', pl: true }, { w: 'prima', g: 'f', pl: false }, { w: 'tío', g: 'm', pl: false },
  { w: 'canciones', g: 'f', pl: true }, { w: 'grupo de música', g: 'm', pl: false }, { w: 'guitarra', g: 'f', pl: false },
  { w: 'primos', g: 'm', pl: true }, { w: 'ciudad', g: 'f', pl: false }, { w: 'número de teléfono', g: 'm', pl: false },
  { w: 'clases', g: 'f', pl: true }, { w: 'cantante favorito', g: 'm', pl: false },
];

/** Притяжательное для лица p (0–5) перед существительным. */
export function possessive(p: Person, n: Noun): string {
  const s = n.pl ? 's' : '';
  if (p === 0) return `mi${s}`;
  if (p === 1) return `tu${s}`;
  if (p === 2 || p === 5) return `su${s}`;
  const base = p === 3 ? 'nuestr' : 'vuestr';
  return `${base}${n.g === 'm' ? 'o' : 'a'}${s}`;
}

const POSS_OWNER = ['yo', 'tú', 'él', 'nosotros', 'vosotros', 'ellos'];
const POSS_OWNER_ALT: Record<number, string[]> = { 2: ['él', 'ella', 'usted'], 3: ['nosotros', 'nosotras'], 4: ['vosotros', 'vosotras'], 5: ['ellos', 'ellas', 'ustedes'] };

export function genPossessive(rng: Rng): Task {
  const p = rng.int(0, 5) as Person;
  const n = rng.pick(POSS_NOUNS);
  const dem = n.pl ? (n.g === 'm' ? 'Estos son' : 'Estas son') : n.g === 'm' ? 'Este es' : 'Esta es';
  const owner = POSS_OWNER_ALT[p] ? rng.pick(POSS_OWNER_ALT[p]) : POSS_OWNER[p];
  const ans = possessive(p, n);
  const why = p >= 3 && p <= 4
    ? `${owner} → ${p === 3 ? 'nuestro' : 'vuestro'}; согласуем с «${n.w}» (${n.g === 'm' ? 'м.' : 'ж.'} р., ${n.pl ? 'мн.' : 'ед.'} ч.) → ${ans}`
    : `${owner} → ${ans.replace(/s$/, '')}; «${n.w}» — ${n.pl ? 'мн. ч., добавляем -s' : 'ед. ч.'} → ${ans}`;
  return {
    id: `gen-poss-${p}-${n.w}`,
    type: 't6',
    unit: 5,
    generated: true,
    items: [{ text: `${dem} ___ ${n.w}. (${owner})`, blanks: [{ accept: [ans] }], explain: why }],
  };
}

// ---------- gustar / encantar ----------
interface Experiencer {
  a: string;
  p: Person;
}
const EXPERIENCERS: Experiencer[] = [
  { a: 'A mí', p: 0 }, { a: 'A ti', p: 1 }, { a: 'A Pablo', p: 2 }, { a: 'A mi madre', p: 2 }, { a: 'A usted', p: 2 },
  { a: 'A Ana', p: 2 }, { a: 'A nosotros', p: 3 }, { a: 'A mi novio y a mí', p: 3 }, { a: 'A vosotros', p: 4 },
  { a: 'A ti y a tu hermana', p: 4 }, { a: 'A mis padres', p: 5 }, { a: 'A ellas', p: 5 }, { a: 'A mis amigos', p: 5 },
  { a: 'A mis abuelos', p: 5 },
];
const IOP = ['me', 'te', 'le', 'nos', 'os', 'les'];

interface Liked {
  w: string;
  pl: boolean;
  inf?: boolean;
}
const LIKED: Liked[] = [
  { w: 'el cine', pl: false }, { w: 'la música clásica', pl: false }, { w: 'el jazz', pl: false }, { w: 'el rock', pl: false },
  { w: 'la salsa', pl: false }, { w: 'el flamenco', pl: false }, { w: 'la música electrónica', pl: false }, { w: 'el pop', pl: false },
  { w: 'las canciones de este grupo', pl: true }, { w: 'los conciertos', pl: true }, { w: 'los festivales', pl: true },
  { w: 'las películas musicales', pl: true }, { w: 'los deportes', pl: true }, { w: 'los gatos', pl: true }, { w: 'los karaokes', pl: true },
  { w: 'bailar', pl: false, inf: true }, { w: 'tocar la guitarra', pl: false, inf: true }, { w: 'ir a conciertos', pl: false, inf: true },
  { w: 'escuchar música en vivo', pl: false, inf: true }, { w: 'cantar', pl: false, inf: true }, { w: 'ir a festivales', pl: false, inf: true },
];

export function gustarForm(verb: 'gustar' | 'encantar', pl: boolean): string {
  return verb === 'gustar' ? (pl ? 'gustan' : 'gusta') : pl ? 'encantan' : 'encanta';
}

export function genGustar(rng: Rng): Task {
  const e = rng.pick(EXPERIENCERS);
  const l = rng.pick(LIKED);
  const verb = rng.next() < 0.6 ? 'gustar' : 'encantar';
  const neg = verb === 'gustar' && rng.next() < 0.3;
  const pron = IOP[e.p];
  const form = gustarForm(verb, l.pl);
  const what = l.inf ? 'инфинитив → ед. ч.' : l.pl ? 'мн. ч.' : 'ед. ч.';
  return {
    id: `gen-gus-${e.a}-${l.w}-${verb}-${neg}`,
    type: 't5',
    unit: 5,
    generated: true,
    items: [
      {
        text: `${e.a} ${neg ? 'no ' : ''}___ ___ ${l.w}. (${verb})`,
        blanks: [{ accept: [pron] }, { accept: [form] }],
        explain: `${e.a.toLowerCase()} → ${pron} (${PERSON_LABEL[e.p]}); «${l.w}» — ${what} → ${form}`,
      },
    ],
  };
}

// ---------- глагол × лицо ----------
/** Дополнения для предложений генератора. */
export const VERB_FRAMES: Record<string, string[]> = {
  volver: ['a casa a las ocho', 'del trabajo muy tarde', 'a casa después de clase'],
  dormir: ['ocho horas', 'poco los domingos', 'muy bien'],
  poder: ['venir hoy', 'estudiar por la tarde', 'ir al concierto el sábado'],
  acostar: ['a las once de la noche', 'muy tarde los sábados', 'después de cenar'],
  almorzar: ['a las dos', 'en casa', 'con mis compañeros'],
  empezar: ['a trabajar a las nueve', 'la clase a las diez', 'a estudiar por la tarde'],
  querer: ['aprender a bailar', 'ir a un concierto', 'un café'],
  preferir: ['el jazz', 'cenar en casa', 'la música clásica'],
  despertar: ['a las siete', 'muy temprano', 'tarde los domingos'],
  vestir: ['después de ducharse', 'muy rápido', 'antes de desayunar'],
  pedir: ['agua en el restaurante', 'un café', 'pizza los viernes'],
  servir: ['la cena a las nueve', 'el café', 'la comida'],
  salir: ['de casa a las ocho', 'del trabajo a las cinco', 'con amigos los viernes'],
  hacer: ['la cama por la mañana', 'deporte dos veces a la semana', 'los deberes por la tarde'],
  poner: ['la mesa', 'música por la mañana', 'la tele'],
  tener: ['dos hermanos', 'clase a las nueve', 'mucho trabajo'],
  ir: ['al trabajo en metro', 'al gimnasio los lunes', 'a conciertos a menudo'],
  levantar: ['a las siete', 'temprano', 'tarde los domingos'],
  duchar: ['por la mañana', 'antes de desayunar', 'después de hacer deporte'],
  lavar: ['los dientes después de comer', 'los dientes tres veces al día'],
};

/** Не ставим «Las clases» и т. п.: подлежащие — люди; для vestirse «después de ducharse» согласуем. */
function agreeFrame(frame: string, p: Person): string {
  return frame.replace(/(ducha|desayuna|cena|come)(r)se\b/, (_, s, r) => `${s}${r}${REFLEXIVE[p]}`);
}

export function genVerbTask(rng: Rng, opts: { units?: number[]; reflexiveOnly?: boolean; irregularOnly?: boolean } = {}): Task {
  const pool = VERBS.filter(
    (v) =>
      VERB_FRAMES[v.inf] &&
      (!opts.units || v.units.some((u) => opts.units!.includes(u))) &&
      (!opts.reflexiveOnly || v.reflexive) &&
      (!opts.irregularOnly || v.group !== 'regular'),
  );
  const verb: Verb = rng.pick(pool);
  const p = rng.int(0, 5) as Person;
  const subj = rng.pick(SUBJECTS[p]);
  const frame = agreeFrame(rng.pick(VERB_FRAMES[verb.inf]), p);
  const ans = conjugate(verb, p);
  return {
    id: `gen-verb-${verb.inf}-${p}-${subj}`,
    type: 't4',
    unit: 6,
    generated: true,
    items: [{ text: `${cap(subj)} ___ ${frame}. (${infinitive(verb)})`, blanks: [{ accept: [ans] }], explain: verbExplain(verb, p) }],
  };
}

export function verbExplain(verb: Verb, p: Person): string {
  const form = conjugate(verb, p);
  const kind =
    verb.group === 'o>ue' ? 'o>ue' : verb.group === 'e>ie' ? 'e>ie' : verb.group === 'e>i' ? 'e>i' : verb.group === '-go' ? 'yo на -go' : verb.group === 'irregular' ? 'неправильный' : 'правильный';
  const note = verb.change !== 'none' && (p === 3 || p === 4) ? ' (в nosotros/vosotros корень не меняется)' : '';
  const refl = verb.reflexive ? `; возвратный: местоимение ${REFLEXIVE[p]} для «${PERSON_LABEL[p]}»` : '';
  return `${infinitive(verb)} — ${kind}: ${PERSON_LABEL[p]} → ${form}${note}${refl}`;
}

/** Проверочная функция для тестов: «Nosotros ___ ... (acostarse)» → лицо по подлежащему. */
export function personOfSubject(subject: string): Person | undefined {
  const s = subject.toLowerCase();
  for (const p of [0, 1, 2, 3, 4, 5] as Person[]) if (SUBJECTS[p].some((x) => x.toLowerCase() === s)) return p;
  return undefined;
}

export const _internal = { IOP, EXPERIENCERS, LIKED };
export type { Item };
