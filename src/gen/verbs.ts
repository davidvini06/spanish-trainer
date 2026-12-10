/**
 * Спряжение в presente. Таблицы записаны явно (это ключ ответа), а правило (conjugateByRule)
 * нужно, чтобы тесты сверяли таблицы с правилом и с учебником.
 */
import type { UnitId } from '../lib/types';

export type Person = 0 | 1 | 2 | 3 | 4 | 5;
export const PERSONS: Person[] = [0, 1, 2, 3, 4, 5];
export const PERSON_LABEL = ['yo', 'tú', 'él / ella / usted', 'nosotros/as', 'vosotros/as', 'ellos / ellas / ustedes'];
export const REFLEXIVE = ['me', 'te', 'se', 'nos', 'os', 'se'];

export type Change = 'none' | 'o>ue' | 'e>ie' | 'e>i' | 'u>ue';
export type Group = 'regular' | 'o>ue' | 'e>ie' | 'e>i' | '-go' | 'irregular';

export interface Verb {
  inf: string; // без -se
  reflexive?: boolean;
  ru: string;
  group: Group;
  change: Change;
  /** Особая форма yo (salgo, hago, tengo, veo). */
  yo?: string;
  forms: [string, string, string, string, string, string];
  units: UnitId[];
}

const v = (inf: string, ru: string, group: Group, change: Change, forms: string, units: UnitId[], extra: Partial<Verb> = {}): Verb => {
  const f = forms.split(' ') as Verb['forms'];
  if (f.length !== 6) throw new Error(inf);
  return { inf, ru, group, change, forms: f, units, ...extra };
};

export const VERBS: Verb[] = [
  // U1
  v('ser', 'быть', 'irregular', 'none', 'soy eres es somos sois son', [1]),
  v('tener', 'иметь', '-go', 'e>ie', 'tengo tienes tiene tenemos tenéis tienen', [1, 4, 6], { yo: 'tengo' }),
  v('llamar', 'звать(ся)', 'regular', 'none', 'llamo llamas llama llamamos llamáis llaman', [1], { reflexive: true, ru: 'называться, звать' }),
  v('trabajar', 'работать', 'regular', 'none', 'trabajo trabajas trabaja trabajamos trabajáis trabajan', [1, 2]),
  // U2
  v('hablar', 'говорить', 'regular', 'none', 'hablo hablas habla hablamos habláis hablan', [2]),
  v('comprender', 'понимать', 'regular', 'none', 'comprendo comprendes comprende comprendemos comprendéis comprenden', [2]),
  v('escribir', 'писать', 'regular', 'none', 'escribo escribes escribe escribimos escribís escriben', [2]),
  v('escuchar', 'слушать', 'regular', 'none', 'escucho escuchas escucha escuchamos escucháis escuchan', [2, 5]),
  v('leer', 'читать', 'regular', 'none', 'leo lees lee leemos leéis leen', [2]),
  v('ver', 'видеть, смотреть', 'irregular', 'none', 'veo ves ve vemos veis ven', [2], { yo: 'veo' }),
  v('visitar', 'посещать', 'regular', 'none', 'visito visitas visita visitamos visitáis visitan', [2]),
  v('practicar', 'практиковать', 'regular', 'none', 'practico practicas practica practicamos practicáis practican', [2]),
  v('aprender', 'учить', 'regular', 'none', 'aprendo aprendes aprende aprendemos aprendéis aprenden', [2]),
  v('estudiar', 'учиться, изучать', 'regular', 'none', 'estudio estudias estudia estudiamos estudiáis estudian', [2]),
  v('vivir', 'жить', 'regular', 'none', 'vivo vives vive vivimos vivís viven', [2]),
  v('viajar', 'путешествовать', 'regular', 'none', 'viajo viajas viaja viajamos viajáis viajan', [2]),
  v('hacer', 'делать', '-go', 'none', 'hago haces hace hacemos hacéis hacen', [2, 6], { yo: 'hago' }),
  v('querer', 'хотеть', 'e>ie', 'e>ie', 'quiero quieres quiere queremos queréis quieren', [2, 6]),
  // U3
  v('estar', 'находиться, быть', 'irregular', 'none', 'estoy estás está estamos estáis están', [3]),
  // U4
  v('preferir', 'предпочитать', 'e>ie', 'e>ie', 'prefiero prefieres prefiere preferimos preferís prefieren', [4, 6]),
  v('ir', 'идти, ехать', 'irregular', 'none', 'voy vas va vamos vais van', [4, 6]),
  v('llevar', 'носить, нести', 'regular', 'none', 'llevo llevas lleva llevamos lleváis llevan', [4]),
  // U5
  v('tocar', 'играть (на инструменте)', 'regular', 'none', 'toco tocas toca tocamos tocáis tocan', [5]),
  v('bailar', 'танцевать', 'regular', 'none', 'bailo bailas baila bailamos bailáis bailan', [5]),
  v('cantar', 'петь', 'regular', 'none', 'canto cantas canta cantamos cantáis cantan', [5]),
  // U6
  v('volver', 'возвращаться', 'o>ue', 'o>ue', 'vuelvo vuelves vuelve volvemos volvéis vuelven', [6]),
  v('dormir', 'спать', 'o>ue', 'o>ue', 'duermo duermes duerme dormimos dormís duermen', [6]),
  v('poder', 'мочь', 'o>ue', 'o>ue', 'puedo puedes puede podemos podéis pueden', [6]),
  v('acostar', 'ложиться спать', 'o>ue', 'o>ue', 'acuesto acuestas acuesta acostamos acostáis acuestan', [6], { reflexive: true }),
  v('almorzar', 'обедать', 'o>ue', 'o>ue', 'almuerzo almuerzas almuerza almorzamos almorzáis almuerzan', [6]),
  v('empezar', 'начинать(ся)', 'e>ie', 'e>ie', 'empiezo empiezas empieza empezamos empezáis empiezan', [6]),
  v('despertar', 'просыпаться', 'e>ie', 'e>ie', 'despierto despiertas despierta despertamos despertáis despiertan', [6], { reflexive: true }),
  v('vestir', 'одеваться', 'e>i', 'e>i', 'visto vistes viste vestimos vestís visten', [6], { reflexive: true }),
  v('pedir', 'просить, заказывать', 'e>i', 'e>i', 'pido pides pide pedimos pedís piden', [6]),
  v('servir', 'подавать, служить', 'e>i', 'e>i', 'sirvo sirves sirve servimos servís sirven', [6]),
  v('salir', 'выходить', '-go', 'none', 'salgo sales sale salimos salís salen', [6], { yo: 'salgo' }),
  v('poner', 'класть, ставить', '-go', 'none', 'pongo pones pone ponemos ponéis ponen', [6], { yo: 'pongo' }),
  v('levantar', 'вставать', 'regular', 'none', 'levanto levantas levanta levantamos levantáis levantan', [6], { reflexive: true }),
  v('duchar', 'принимать душ', 'regular', 'none', 'ducho duchas ducha duchamos ducháis duchan', [6], { reflexive: true }),
  v('lavar', 'мыть(ся)', 'regular', 'none', 'lavo lavas lava lavamos laváis lavan', [6], { reflexive: true, ru: 'мыться (lavarse los dientes — чистить зубы)' }),
  v('desayunar', 'завтракать', 'regular', 'none', 'desayuno desayunas desayuna desayunamos desayunáis desayunan', [6]),
  v('cenar', 'ужинать', 'regular', 'none', 'ceno cenas cena cenamos cenáis cenan', [6]),
  v('comer', 'есть, обедать', 'regular', 'none', 'como comes come comemos coméis comen', [6]),
  v('llegar', 'приходить, приезжать', 'regular', 'none', 'llego llegas llega llegamos llegáis llegan', [6]),
];

export function infinitive(verb: Verb): string {
  return verb.reflexive ? `${verb.inf}se` : verb.inf;
}

export function findVerb(inf: string): Verb | undefined {
  const s = inf.trim().toLowerCase();
  return VERBS.find((x) => infinitive(x) === s || (x.inf === s && !x.reflexive)) ?? (s.endsWith('se') ? VERBS.find((x) => x.inf === s.slice(0, -2)) : undefined);
}

/** Форма с местоимением у возвратных: «nos acostamos». */
export function conjugate(verb: Verb, p: Person): string {
  const f = verb.forms[p];
  return verb.reflexive ? `${REFLEXIVE[p]} ${f}` : f;
}

// ---------- правило (для проверки таблиц) ----------

const ENDINGS: Record<'ar' | 'er' | 'ir', string[]> = {
  ar: ['o', 'as', 'a', 'amos', 'áis', 'an'],
  er: ['o', 'es', 'e', 'emos', 'éis', 'en'],
  ir: ['o', 'es', 'e', 'imos', 'ís', 'en'],
};

/** Меняет последнюю гласную корня (e→ie, o→ue, e→i). */
export function changeStem(stem: string, change: Change): string {
  if (change === 'none') return stem;
  const from = change[0];
  const to = change.slice(2);
  const i = stem.lastIndexOf(from);
  if (i < 0) throw new Error(`Нет гласной ${from} в ${stem}`);
  return stem.slice(0, i) + to + stem.slice(i + 1);
}

/** Спряжение по правилу: окончание + смена гласной в ударных лицах (0,1,2,5) + особая форма yo. */
export function conjugateByRule(inf: string, change: Change, yo?: string): string[] {
  const ending = inf.slice(-2) as 'ar' | 'er' | 'ir';
  const stem = inf.slice(0, -2);
  return ENDINGS[ending].map((e, p) => {
    if (p === 0 && yo) return yo;
    const st = p === 3 || p === 4 ? stem : changeStem(stem, change);
    // vosotros у односложных (ver: veis) — без ударения
    if (p === 4 && stem.length <= 1) return st + e.normalize('NFD').replace(/[́]/g, '').normalize('NFC');
    return st + e;
  });
}

/** Индексы изменившихся букв в форме по сравнению с инфинитивным корнем (для подсветки в таблице). */
export function changedSpan(verb: Verb, p: Person): [number, number] | null {
  const form = verb.forms[p];
  if (verb.change !== 'none' && p !== 3 && p !== 4) {
    const to = verb.change.slice(2);
    const stem = verb.inf.slice(0, -2);
    const from = verb.change[0];
    const i = stem.lastIndexOf(from);
    if (i >= 0 && form.slice(i, i + to.length) === to && !(p === 0 && verb.yo)) return [i, i + to.length];
  }
  if (p === 0 && verb.yo) {
    const g = form.indexOf('g');
    if (g >= 0) return [g, g + 1];
  }
  return null;
}

/** Подлежащие для генератора: лицо → варианты. */
export const SUBJECTS: Record<Person, string[]> = {
  0: ['Yo'],
  1: ['Tú'],
  2: ['Elena', 'Mi hermano', 'Mi madre', 'Pablo', 'Usted', 'Mi abuela', 'Él', 'Ella'],
  3: ['Nosotros', 'Nosotras', 'Mi familia y yo', 'Ana y yo'],
  4: ['Vosotros', 'Vosotras', 'Tú y tu hermano'],
  5: ['Mis padres', 'Ellos', 'Ellas', 'Mis amigos', 'Mis abuelos', 'Ustedes'],
};
