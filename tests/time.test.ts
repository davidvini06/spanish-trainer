import { describe, expect, it } from 'vitest';
import { digitsAccepts, parseTimeWords, partsOfDay, timeAccepts, timeToWords, to12, words24 } from '../src/gen/time';
import { checkBlank } from '../src/lib/normalize';

const ALL: [number, number][] = [];
for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m += 5) ALL.push([h, m]);

describe('время: все 288 вариантов с шагом 5 минут', () => {
  it('ровно 288', () => expect(ALL.length).toBe(288));

  it('эталон разбирается обратно в то же время и ту же часть суток', () => {
    for (const [h, m] of ALL) {
      for (const mode of ['es', 'a'] as const) {
        const w = timeToWords(h, m, mode, 'required');
        const p = parseTimeWords(w);
        expect(p, w).toBeTruthy();
        expect(p!.h12, w).toBe(to12(h));
        expect(p!.m, w).toBe(m);
        expect(p!.part, w).toBe(partsOfDay(h, m)[0]);
      }
      const bare = timeToWords(h, m, 'es', 'none');
      const pb = parseTimeWords(bare)!;
      expect([pb.h12, pb.m]).toEqual([to12(h), m]);
    }
  });

  it('es la una / son las; a la una / a las', () => {
    for (const [h, m] of ALL) {
      const named = to12(m > 30 ? (h + 1) % 24 : h);
      const es = timeToWords(h, m, 'es', 'none');
      const a = timeToWords(h, m, 'a', 'none');
      if (named === 1) {
        expect(es.startsWith('es la una'), es).toBe(true);
        expect(a.startsWith('a la una'), a).toBe(true);
      } else {
        expect(es.startsWith('son las '), es).toBe(true);
        expect(a.startsWith('a las '), a).toBe(true);
      }
    }
  });

  it('конкретные случаи', () => {
    expect(timeToWords(1, 0, 'es', 'none')).toBe('es la una en punto');
    expect(timeAccepts(1, 0, 'es', 'none')).toContain('es la una');
    expect(timeToWords(12, 45, 'es', 'none')).toBe('es la una menos cuarto');
    expect(timeToWords(12, 45, 'es', 'required')).toBe('es la una menos cuarto del mediodía');
    expect(timeToWords(0, 45, 'es', 'required')).toBe('es la una menos cuarto de la noche');
    expect(timeToWords(8, 45, 'a', 'required')).toBe('a las nueve menos cuarto de la mañana');
    expect(timeToWords(16, 15, 'es', 'required')).toBe('son las cuatro y cuarto de la tarde');
    expect(timeToWords(21, 30, 'a', 'required')).toBe('a las nueve y media de la noche');
    expect(timeToWords(2, 35, 'es', 'none')).toBe('son las tres menos veinticinco');
    expect(timeToWords(2, 55, 'es', 'none')).toBe('son las tres menos cinco');
    expect(timeToWords(11, 50, 'es', 'required')).toBe('son las doce menos diez de la mañana');
    expect(timeToWords(23, 45, 'es', 'required')).toBe('son las doce menos cuarto de la noche');
    expect(timeToWords(12, 0, 'es', 'required')).toBe('son las doce del mediodía');
    expect(timeToWords(0, 0, 'es', 'required')).toBe('son las doce de la noche');
    expect(timeToWords(6, 0, 'a', 'required')).toBe('a las seis de la mañana');
    expect(timeToWords(20, 0, 'a', 'required')).toBe('a las ocho de la tarde');
    expect(timeToWords(13, 25, 'es', 'none')).toBe('es la una y veinticinco');
  });

  it('полдень и полночь', () => {
    expect(timeAccepts(12, 0, 'es', 'required')).toEqual(expect.arrayContaining(['es mediodía', 'es el mediodía', 'son las doce en punto del mediodía']));
    expect(timeAccepts(12, 0, 'a', 'required')).toEqual(expect.arrayContaining(['al mediodía', 'a mediodía']));
    expect(timeAccepts(0, 0, 'es', 'required')).toEqual(expect.arrayContaining(['es medianoche', 'es la medianoche']));
  });

  it('части суток: границы', () => {
    expect(partsOfDay(5, 59)).toContain('de la mañana');
    expect(partsOfDay(6, 0)).toEqual(['de la mañana']);
    expect(partsOfDay(11, 55)).toEqual(['de la mañana']);
    expect(partsOfDay(12, 0)[0]).toBe('del mediodía');
    expect(partsOfDay(13, 0)).toEqual(['de la tarde']);
    expect(partsOfDay(20, 30)).toEqual(['de la tarde', 'de la noche']);
    expect(partsOfDay(21, 30)).toEqual(['de la noche', 'de la tarde']);
    expect(partsOfDay(22, 0)).toEqual(['de la noche']);
    expect(partsOfDay(3, 0)).toContain('de la madrugada');
  });

  it('варианты ответа проходят проверку, часть суток обязательна, en punto — нет', () => {
    for (const [h, m] of ALL) {
      const acc = timeAccepts(h, m, 'es', 'required');
      expect(checkBlank(acc[0], acc, true).verdict).toBe('ok');
      // без части суток — не засчитывается
      expect(checkBlank(timeToWords(h, m, 'es', 'none'), acc, true).verdict).not.toBe('ok');
      // без «es/son» — засчитывается
      const noVerb = timeToWords(h, m, 'es', 'required').replace(/^(es|son) /, '');
      expect(checkBlank(noVerb, acc, true).verdict).toBe('ok');
      // ошибка в ударении — «почти»
      const acc2 = timeAccepts(h, m, 'es', 'required');
      if (acc2[0].includes('mañana')) expect(checkBlank(acc2[0].replace('mañana', 'manana'), acc2, true).verdict).toBe('accent');
    }
  });

  it('цифры', () => {
    expect(digitsAccepts(20, 45, true)).toEqual(expect.arrayContaining(['20:45']));
    expect(digitsAccepts(20, 45, true)).not.toContain('08:45');
    expect(digitsAccepts(8, 45, false)).toEqual(expect.arrayContaining(['08:45', '8:45', '20:45']));
    expect(digitsAccepts(0, 30, false)).toEqual(expect.arrayContaining(['00:30', '12:30']));
  });

  it('24-часовой формат', () => {
    expect(words24(18, 30)).toBe('las dieciocho treinta');
    expect(words24(22, 45)).toBe('las veintidós cuarenta y cinco');
    expect(words24(20, 0)).toBe('las veinte horas');
  });
});
