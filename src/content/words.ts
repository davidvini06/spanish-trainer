import type { UnitId } from '../lib/types';

/** Слово для карточек. es — с артиклем; accept — другие допустимые записи по-испански. ru — варианты через «,» или «/». */
export interface Word {
  id: string;
  unit: UnitId;
  es: string;
  ru: string;
  topic: string;
  accept?: string[];
}

/**
 * Компактная запись: «es = ru», тема задаётся заголовком «# тема».
 * es может содержать «||» — другие допустимые варианты: «el músico / la música || el músico || la música = музыкант».
 */
export function parseWords(unit: UnitId, src: string): Word[] {
  let topic = '';
  const out: Word[] = [];
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#')) {
      topic = line.slice(1).trim();
      continue;
    }
    const eq = line.indexOf(' = ');
    if (eq < 0) throw new Error(`Нет « = »: ${line}`);
    const [es, ...alts] = line.slice(0, eq).split('||').map((s) => s.trim());
    const ru = line.slice(eq + 3).trim();
    out.push({ id: `u${unit}:${es}`, unit, es, ru, topic, accept: alts.length ? alts : undefined });
  }
  return out;
}
