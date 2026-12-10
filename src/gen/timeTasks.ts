import type { Task } from '../lib/types';
import { Rng } from '../lib/random';
import { coreWords, digitsAccepts, fmtDigits, minutePhrase, namedHour24, partsOfDay, timeAccepts, timeToWords, to12 } from './time';

const QUESTIONS_A = ['¿A qué hora cenas?', '¿A qué hora te levantas?', '¿A qué hora empieza la clase?', '¿A qué hora sales del trabajo?', '¿A qué hora te acuestas?', '¿A qué hora llega el tren?', '¿A qué hora comes?', '¿A qué hora vuelves a casa?'];

export function explainTime(h: number, m: number): string {
  const named = to12(namedHour24(h, m));
  const parts: string[] = [];
  if (m > 30) parts.push(`:${String(m).padStart(2, '0')} → «${minutePhrase(m)}» + следующий час (${named})`);
  else parts.push(`:${String(m).padStart(2, '0')} → «${minutePhrase(m)}»`);
  parts.push(named === 1 ? '1 час — es la una / a la una' : 'son las… / a las…');
  parts.push(`часть суток по ${fmtDigits(h, m)}: ${partsOfDay(h, m)[0]}`);
  return parts.join('; ');
}

/** Случайное задание на время: цифры → слова (с частью суток или без), ¿A qué hora…?, слова → цифры. */
export function genTimeTask(rng: Rng): Task {
  const h = rng.int(0, 23);
  const m = rng.int(0, 11) * 5;
  const kind = rng.pick(['q', 'q0', 'a', 'd', 'd0'] as const);
  const id = `gen-time-${kind}-${h}-${m}`;
  const explain = explainTime(h, m);
  if (kind === 'q' || kind === 'q0') {
    const part = kind === 'q' ? 'required' : 'none';
    const hh = kind === 'q' ? fmtDigits(h, m) : `${to12(h)}:${String(m).padStart(2, '0')}`;
    return {
      id, type: 't9', unit: 6, generated: true,
      items: [{ text: `¿Qué hora es? ${hh}${part === 'none' ? ' (без части суток)' : ''} →`, blanks: [{ accept: timeAccepts(h, m, 'es', part), full: true }], explain }],
    };
  }
  if (kind === 'a') {
    return {
      id, type: 't9', unit: 6, generated: true,
      items: [{ text: `${rng.pick(QUESTIONS_A)} ${fmtDigits(h, m)} →`, blanks: [{ accept: timeAccepts(h, m, 'a', 'required'), full: true }], explain }],
    };
  }
  const withPart = kind === 'd';
  const words = withPart ? timeToWords(h, m, 'es', 'required') : `${to12(namedHour24(h, m)) === 1 ? 'es' : 'son'} ${coreWords(h, m)}`;
  return {
    id, type: 't9', unit: 6, generated: true,
    instruction: withPart ? 'Напишите время цифрами (24-часовой формат).' : 'Напишите время цифрами (любой из двух вариантов).',
    items: [{ text: `${words.charAt(0).toUpperCase()}${words.slice(1)}. →`, blanks: [{ accept: digitsAccepts(h, m, withPart) }], explain }],
  };
}
