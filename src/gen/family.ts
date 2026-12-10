/**
 * Семейное дерево: вычисление родства и генератор мини-текстов «Paco es el ___ de Marta».
 */
import { Rng } from '../lib/random';
import type { Item, Task } from '../lib/types';

export interface Person {
  name: string;
  g: 'm' | 'f';
  parents: string[];
  spouse?: string;
}

export type Tree = Record<string, Person>;

const REL: Record<string, [string, string]> = {
  padre: ['padre', 'madre'],
  hijo: ['hijo', 'hija'],
  hermano: ['hermano', 'hermana'],
  abuelo: ['abuelo', 'abuela'],
  nieto: ['nieto', 'nieta'],
  tio: ['tío', 'tía'],
  sobrino: ['sobrino', 'sobrina'],
  primo: ['primo', 'prima'],
  marido: ['marido', 'mujer'],
  suegro: ['suegro', 'suegra'],
  yerno: ['yerno', 'nuera'],
  cunado: ['cuñado', 'cuñada'],
};
const PLURAL: Record<string, string> = {
  padre: 'padres', hijo: 'hijos', hermano: 'hermanos', abuelo: 'abuelos', nieto: 'nietos', tio: 'tíos',
  sobrino: 'sobrinos', primo: 'primos', suegro: 'suegros', cunado: 'cuñados', marido: 'esposos',
};
/** Синонимы, которые тоже засчитываем. */
const ALT: Record<string, string[]> = { marido: ['esposo'], mujer: ['esposa'], esposos: ['esposos'] };

const parentsOf = (t: Tree, x: string) => t[x]?.parents ?? [];
const siblings = (t: Tree, x: string) =>
  Object.values(t).filter((p) => p.name !== x && p.parents.length > 0 && p.parents.some((q) => parentsOf(t, x).includes(q))).map((p) => p.name);

/** Кем a приходится b (ключ из REL) или undefined. */
export function relationKey(t: Tree, a: string, b: string): string | undefined {
  if (a === b) return undefined;
  const pa = t[a];
  const pb = t[b];
  if (!pa || !pb) return undefined;
  if (pa.spouse === b) return 'marido';
  if (pb.parents.includes(a)) return 'padre';
  if (pa.parents.includes(b)) return 'hijo';
  if (siblings(t, a).includes(b)) return 'hermano';
  if (pb.parents.some((q) => parentsOf(t, q).includes(a))) return 'abuelo';
  if (pa.parents.some((q) => parentsOf(t, q).includes(b))) return 'nieto';
  const uncleOf = (x: string, y: string) =>
    t[y].parents.some((q) => siblings(t, q).includes(x) || (t[x].spouse !== undefined && siblings(t, q).includes(t[x].spouse!)));
  if (uncleOf(a, b)) return 'tio';
  if (uncleOf(b, a)) return 'sobrino';
  if (pa.parents.some((q) => pb.parents.some((r) => siblings(t, q).includes(r)))) return 'primo';
  if (pb.spouse && pa.name !== pb.spouse && t[pb.spouse].parents.includes(a)) return 'suegro';
  if (pa.spouse && t[pa.spouse].parents.includes(b)) return 'yerno';
  if ((pb.spouse && siblings(t, pb.spouse).includes(a)) || (pa.spouse && siblings(t, b).includes(pa.spouse))) return 'cunado';
  return undefined;
}

/** «abuela», «tío»… с учётом рода a. */
export function relationWord(t: Tree, a: string, b: string): string | undefined {
  const k = relationKey(t, a, b);
  return k ? REL[k][t[a].g === 'm' ? 0 : 1] : undefined;
}

/** Для пары людей, у которых одинаковое отношение к b: «abuelos», «hermanos». */
export function pluralRelation(t: Tree, as: string[], b: string): string | undefined {
  const keys = as.map((a) => relationKey(t, a, b));
  if (keys.some((k) => !k) || new Set(keys).size !== 1) return undefined;
  const k = keys[0]!;
  if (as.every((a) => t[a].g === 'f')) return REL[k][1] + 's';
  return PLURAL[k];
}

export function acceptFor(word: string): string[] {
  return [word, ...(ALT[word] ?? [])];
}

// ---------- генератор ----------
const MEN = ['Paco', 'Abel', 'Dani', 'Luis', 'Javier', 'Pablo', 'Carlos', 'Andrés', 'Jorge', 'Miguel', 'Raúl', 'Óscar', 'Sergio', 'Tomás', 'Iván', 'Hugo'];
const WOMEN = ['Lucía', 'Marta', 'Carla', 'Ana', 'Elena', 'Sara', 'Clara', 'Laura', 'Paula', 'Irene', 'Rosa', 'Inés', 'Julia', 'Nuria', 'Eva', 'Alba'];

function names(rng: Rng) {
  const m = rng.shuffle(MEN);
  const f = rng.shuffle(WOMEN);
  return (g: 'm' | 'f') => (g === 'm' ? m.pop()! : f.pop()!);
}

export function randomTree(rng: Rng): { tree: Tree; text: string } {
  const take = names(rng);
  const t: Tree = {};
  const add = (g: 'm' | 'f', parents: string[] = []) => {
    const name = take(g);
    t[name] = { name, g, parents };
    return name;
  };
  const marry = (a: string, b: string) => {
    t[a].spouse = b;
    t[b].spouse = a;
  };
  const gp1 = add('m');
  const gp2 = add('f');
  marry(gp1, gp2);
  const nChildren = rng.int(2, 3);
  const kids = Array.from({ length: nChildren }, () => add(rng.next() < 0.5 ? 'm' : 'f', [gp1, gp2]));
  const sentences: string[] = [];
  sentences.push(`${gp1} y ${gp2} están casados y tienen ${nChildren === 2 ? 'dos' : 'tres'} hijos: ${list(kids)}.`);
  let withKids = 0;
  kids.forEach((k, i) => {
    const marriedChance = i === 0 ? 1 : 0.6;
    if (rng.next() < marriedChance) {
      const sp = add(t[k].g === 'm' ? 'f' : 'm');
      marry(k, sp);
      const n = i === 0 ? rng.int(1, 2) : rng.int(0, 2);
      const gk = Array.from({ length: n }, () => add(rng.next() < 0.5 ? 'm' : 'f', t[k].g === 'm' ? [k, sp] : [sp, k]));
      if (n > 0) withKids++;
      const casad = t[k].g === 'm' ? 'casado' : 'casada';
      if (n === 0) sentences.push(`${k} está ${casad} con ${sp}, pero no tienen hijos.`);
      else sentences.push(`${k} está ${casad} con ${sp} y tienen ${describeKids(t, gk)}.`);
    } else {
      sentences.push(`${k} está ${t[k].g === 'm' ? 'soltero' : 'soltera'} y no tiene hijos.`);
    }
  });
  if (withKids === 0) return randomTree(rng);
  return { tree: t, text: sentences.join(' ') };
}

function list(xs: string[]): string {
  return xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`;
}

function describeKids(t: Tree, ks: string[]): string {
  if (ks.length === 1) return `${t[ks[0]].g === 'm' ? 'un hijo' : 'una hija'}, ${ks[0]}`;
  const allF = ks.every((k) => t[k].g === 'f');
  return `${ks.length === 2 ? 'dos' : 'tres'} ${allF ? 'hijas' : 'hijos'}: ${list(ks)}`;
}

/** Вопросы к дереву: «Paco es el ___ de Marta.», «Dani y Carla son los ___ de Marta.» */
export function familyQuestions(t: Tree, rng: Rng, n = 6): Item[] {
  const people = Object.keys(t);
  const items: Item[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (items.length < n && guard++ < 500) {
    const plural = rng.next() < 0.25;
    if (plural) {
      const b = rng.pick(people);
      const a1 = rng.pick(people);
      const a2 = rng.pick(people);
      if (a1 === a2 || a1 === b || a2 === b) continue;
      const w = pluralRelation(t, [a1, a2], b);
      if (!w || w === 'esposos') continue;
      const key = [a1, a2].sort().join('+') + '>' + b;
      if (seen.has(key)) continue;
      seen.add(key);
      const art = [a1, a2].every((x) => t[x].g === 'f') ? 'las' : 'los';
      items.push({ text: `${a1} y ${a2} son ${art} ___ de ${b}.`, blanks: [{ accept: [w] }], explain: explainRel(t, a1, b) });
    } else {
      const a = rng.pick(people);
      const b = rng.pick(people);
      const w = relationWord(t, a, b);
      if (!w || seen.has(a + '>' + b)) continue;
      seen.add(a + '>' + b);
      const art = t[a].g === 'm' ? 'el' : 'la';
      items.push({ text: `${a} es ${art} ___ de ${b}.`, blanks: [{ accept: acceptFor(w) }], explain: explainRel(t, a, b) });
    }
  }
  return items;
}

function explainRel(t: Tree, a: string, b: string): string {
  const k = relationKey(t, a, b);
  const hints: Record<string, string> = {
    padre: 'родитель', hijo: 'ребёнок', hermano: 'общие родители', abuelo: 'родитель родителя', nieto: 'ребёнок ребёнка',
    tio: 'брат/сестра родителя (или их супруг)', sobrino: 'ребёнок брата/сестры', primo: 'родители — братья/сёстры',
    marido: 'супруги', suegro: 'родитель супруга', yerno: 'супруг(а) ребёнка', cunado: 'брат/сестра супруга или супруг брата/сестры',
  };
  return k ? `${a} → ${b}: ${hints[k]}` : '';
}

export function genFamilyTask(rng: Rng, n = 5): Task {
  const { tree, text } = randomTree(rng);
  return { id: `gen-fam-${Object.keys(tree).join('')}`, type: 't3', unit: 5, generated: true, context: text, items: familyQuestions(tree, rng, n) };
}

/** Удобная запись дерева для ручных текстов: «Paco m | Lucía f | Marta f Paco+Lucía | ...», супруги через «=». */
export function buildTree(spec: string): Tree {
  const t: Tree = {};
  for (const part of spec.split('|').map((s) => s.trim()).filter(Boolean)) {
    const [name, g, parents] = part.split(/\s+/);
    t[name] = { name, g: g as 'm' | 'f', parents: parents ? parents.split('+') : [] };
  }
  return t;
}
export function marryAll(t: Tree, pairs: string): Tree {
  for (const pr of pairs.split(',').map((s) => s.trim()).filter(Boolean)) {
    const [a, b] = pr.split('=');
    t[a].spouse = b;
    t[b].spouse = a;
  }
  return t;
}
