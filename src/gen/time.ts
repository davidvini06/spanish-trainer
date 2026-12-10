/**
 * Время словами и обратно.
 * :00 en punto, :15 y cuarto, :30 y media, :35–:55 «menos» + следующий час; 1 час — «es la una», остальные — «son las».
 * Часть суток определяется по фактическому времени:
 *   0:00–5:59 de la noche (|| de la madrugada; 5:xx также de la mañana), 6:00–11:59 de la mañana,
 *   12:00–12:59 del mediodía (|| de la tarde), 13:00–20:59 de la tarde, 21:00–23:59 de la noche,
 *   20:00–21:59 — принимаем и tarde, и noche.
 */
import { expandAll } from '../lib/dsl';
import { numberToWords, wordsToNumber } from './numbers';

export type TimeMode = 'es' | 'a' | 'bare';
export type PartMode = 'required' | 'optional' | 'none';

export const pad2 = (n: number) => String(n).padStart(2, '0');
export const fmtDigits = (h: number, m: number) => `${pad2(h)}:${pad2(m)}`;

/** Час, который называем (для «menos» — следующий). 0–23. */
export function namedHour24(h: number, m: number): number {
  return m > 30 ? (h + 1) % 24 : h;
}

export function to12(h24: number): number {
  return h24 % 12 || 12;
}

export function hourWord(h12: number): string {
  return h12 === 1 ? 'una' : numberToWords(h12);
}

export function minutePhrase(m: number): string {
  if (m === 0) return 'en punto';
  if (m === 15) return 'y cuarto';
  if (m === 30) return 'y media';
  if (m === 45) return 'menos cuarto';
  return m < 30 ? `y ${numberToWords(m)}` : `menos ${numberToWords(60 - m)}`;
}

/** Части суток; первая — эталон. */
export function partsOfDay(h: number, m: number): string[] {
  const t = h * 60 + m;
  if (t < 5 * 60) return ['de la noche', 'de la madrugada'];
  if (t < 6 * 60) return ['de la noche', 'de la madrugada', 'de la mañana'];
  if (t < 12 * 60) return ['de la mañana'];
  if (t < 13 * 60) return ['del mediodía', 'de la tarde'];
  if (t < 20 * 60) return ['de la tarde'];
  if (t < 21 * 60) return ['de la tarde', 'de la noche'];
  if (t < 22 * 60) return ['de la noche', 'de la tarde'];
  return ['de la noche'];
}

/** «la una menos cuarto», «las nueve y media» (без части суток, без es/son). */
export function coreWords(h: number, m: number): string {
  const h12 = to12(namedHour24(h, m));
  const art = h12 === 1 ? 'la' : 'las';
  return `${art} ${hourWord(h12)} ${minutePhrase(m)}`;
}

/** Эталонная фраза. */
export function timeToWords(h: number, m: number, mode: TimeMode = 'es', part: PartMode = 'required'): string {
  const h12 = to12(namedHour24(h, m));
  let core = coreWords(h, m);
  if (m === 0 && part !== 'none') core = core.replace(' en punto', '');
  if (part === 'required') core += ` ${partsOfDay(h, m)[0]}`;
  if (mode === 'es') return `${h12 === 1 ? 'es' : 'son'} ${core}`;
  if (mode === 'a') return `a ${core}`;
  return core;
}

/** Все допустимые варианты ответа. */
export function timeAccepts(h: number, m: number, mode: TimeMode = 'es', part: PartMode = 'required'): string[] {
  const h12 = to12(namedHour24(h, m));
  const art = h12 === 1 ? 'la' : 'las';
  const min = m === 0 ? '(en punto)' : minutePhrase(m);
  const parts = `{${partsOfDay(h, m).join('|')}}`;
  const partPat = part === 'required' ? ` ${parts}` : part === 'optional' ? ` (${parts})` : '';
  const core = `${art} ${hourWord(h12)} ${min}${partPat}`;
  const pats: string[] = [];
  const verb = h12 === 1 ? 'es' : 'son';
  if (mode === 'es') pats.push(`(${verb}) ${core}`);
  else if (mode === 'a') pats.push(`a ${core}`);
  else pats.push(core);
  // полдень и полночь
  if (m === 0 && h === 12) {
    if (mode === 'es') pats.push('(es) (el) mediodía', '(son) las doce (en punto) del mediodía');
    else if (mode === 'a') pats.push('{a|al} mediodía', 'a las doce (en punto) del mediodía');
    else pats.push('(el) mediodía');
  }
  if (m === 0 && h === 0) {
    if (mode === 'es') pats.push('(es) (la) medianoche');
    else if (mode === 'a') pats.push('a (la) medianoche');
    else pats.push('(la) medianoche');
  }
  const out = expandAll(pats);
  const canonical = timeToWords(h, m, mode, part);
  return [canonical, ...out.filter((x) => x !== canonical)];
}

/** 24-часовой формат (транспорт, официально): «las dieciocho treinta». Только для часов 13–20, 22, 23 и минут ≥ 10. */
export function words24(h: number, m: number): string {
  if (h < 13 || h === 21 || (m !== 0 && m < 10)) throw new Error('Не используем такой 24-часовой вариант');
  return `las ${numberToWords(h)} ${m === 0 ? 'horas' : numberToWords(m)}`;
}

export interface ParsedTime {
  h12: number;
  m: number;
  part?: string;
}

const PART_RE = /\s+(de la mañana|de la tarde|de la noche|de la madrugada|del mediodía)$/;

/** Разбирает «son las nueve menos cuarto de la mañana» → {h12: 8, m: 45, part}. */
export function parseTimeWords(raw: string): ParsedTime | undefined {
  let s = raw.trim().toLowerCase().replace(/[.!?¿¡,]/g, '').replace(/\s+/g, ' ');
  s = s.replace(/^(es|son|a)\s+/, '');
  if (/^(el )?mediodía$/.test(s)) return { h12: 12, m: 0, part: 'del mediodía' };
  if (/^(la )?medianoche$/.test(s)) return { h12: 12, m: 0, part: 'de la noche' };
  let part: string | undefined;
  const pm = PART_RE.exec(s);
  if (pm) {
    part = pm[1];
    s = s.slice(0, pm.index);
  }
  const mm = /^(la|las) (\S+)(?: (en punto|y cuarto|y media|menos cuarto|y (.+)|menos (.+)))?$/.exec(s);
  if (!mm) return undefined;
  const hw = mm[2] === 'una' ? 1 : wordsToNumber(mm[2]);
  if (hw === undefined || hw < 1 || hw > 12) return undefined;
  if ((hw === 1) !== (mm[1] === 'la')) return undefined;
  let m = 0;
  let back = false;
  if (mm[3] === 'y cuarto') m = 15;
  else if (mm[3] === 'y media') m = 30;
  else if (mm[3] === 'menos cuarto') {
    m = 45;
    back = true;
  } else if (mm[4]) {
    const n = wordsToNumber(mm[4]);
    if (n === undefined || n >= 30 || n === 0) return undefined;
    m = n;
  } else if (mm[5]) {
    const n = wordsToNumber(mm[5]);
    if (n === undefined || n >= 30 || n === 0) return undefined;
    m = 60 - n;
    back = true;
  }
  const h12 = back ? (hw === 1 ? 12 : hw - 1) : hw;
  return { h12, m, part };
}

/** Варианты ответа цифрами. С частью суток — однозначно 24-ч; без неё — оба варианта. */
export function digitsAccepts(h: number, m: number, withPart: boolean): string[] {
  const hs = withPart ? [h] : [h % 12, (h % 12) + 12];
  const out: string[] = [];
  for (const x of hs) {
    out.push(fmtDigits(x, m), `${x}:${pad2(m)}`, `${x}.${pad2(m)}`);
    if (x === 0) out.push(`24:${pad2(m)}`);
    if (!withPart && x === 12) out.push(`0:${pad2(m)}`, `00:${pad2(m)}`);
  }
  return [...new Set(out)];
}
