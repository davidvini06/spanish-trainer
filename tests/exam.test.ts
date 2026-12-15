import { describe, expect, it } from 'vitest';
import { blanksOf, buildKrExam, examMax } from '../src/content/exam';
import { analyzeWriting, WRITING } from '../src/content/writing';
import { checkBlank } from '../src/lib/normalize';

describe('пробная КР', () => {
  it('ровно 77 пропусков, 11 блоков по 7 (последний — аудирование), ключ проходит проверку (100 вариантов)', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const e = buildKrExam(seed);
      expect(e.blocks.length, `seed ${seed}`).toBe(11);
      expect(e.blocks[10].listening, `seed ${seed}`).toBeTruthy();
      for (const b of e.blocks) expect(b.sections.reduce((s, x) => s + blanksOf(x.items), 0), `seed ${seed} ${b.id}`).toBe(7);
      expect(examMax(e)).toBe(77);
      const texts = e.blocks.flatMap((b) => b.sections.flatMap((s) => s.items.map((it) => it.text)));
      expect(new Set(texts).size, `seed ${seed}: повторы`).toBe(texts.length);
      for (const b of e.blocks) for (const s of b.sections) for (const it of s.items) for (const bl of it.blanks) expect(checkBlank(bl.accept[0], bl.accept, bl.full).verdict).toBe('ok');
      expect(e.writing.length).toBe(2);
    }
  });

  it('рамки содержат все ответы своей секции', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const e = buildKrExam(seed);
      for (const b of e.blocks)
        for (const s of b.sections)
          if (s.box) for (const it of s.items) expect(s.box, it.text).toContain(it.blanks[0].accept[0]);
    }
  });
});

describe('свободное письмо', () => {
  it('образцы проходят весь чек-лист и не содержат «типичных ошибок»', () => {
    for (const p of WRITING) {
      const r = analyzeWriting(p, p.sample);
      expect(r.enough, p.id).toBe(true);
      for (const c of r.checks) expect(c.ok, `${p.id}: ${c.label}`).toBe(true);
      expect(r.errors, p.id).toEqual([]);
    }
  });

  it('ловит типичные ошибки', () => {
    const p = WRITING.find((w) => w.id === 'personaje')!;
    const r = analyzeWriting(p, 'Ella tiene su pelo rubio. Es un poco guapa. El mi primo es alto. Me encanta mucho bailar. No me gusta rock.');
    const msgs = r.errors.map((e) => e.match);
    expect(msgs).toEqual(expect.arrayContaining(['tiene su pelo', 'un poco guapa', 'el mi', 'encanta mucho', 'me gusta rock']));
  });

  it('утро: формы распознаются, ошибки находятся', () => {
    const p = WRITING.find((w) => w.id === 'manana')!;
    const good = 'A veces me levanto tarde. Primero me ducho. Después desayuno. Luego me visto y me lavo los dientes después de desayunar.';
    const r = analyzeWriting(p, good);
    expect(r.checks.every((c) => c.ok)).toBe(true);
    const bad = analyzeWriting(p, 'Yo levanto a la siete. Me ducho antes de desayuno. Nunca no bebo café. Yo dormo mucho.');
    expect(bad.errors.length).toBeGreaterThanOrEqual(5);
    expect(bad.checks.find((c) => c.id === 'primero')!.ok).toBe(false);
  });

  it('семья: нужно два разных слова родства', () => {
    const p = WRITING.find((w) => w.id === 'familia')!;
    expect(analyzeWriting(p, 'Mi padre es alto. Mi padre es simpático. Mi padre tiene barba.').checks.find((c) => c.id === 'fam')!.ok).toBe(false);
    expect(analyzeWriting(p, 'Mi padre es alto. Mi hermana es simpática. Mi padre tiene barba.').checks.find((c) => c.id === 'fam')!.ok).toBe(true);
  });

  it('счётчик предложений', () => {
    const p = WRITING[0];
    expect(analyzeWriting(p, 'Es alto. Tiene el pelo rubio.').enough).toBe(false);
  });
});

import { buildZachetExam } from '../src/content/exam';
import type { UnitId } from '../src/lib/types';

describe('пробный вариант зачёта', () => {
  it('все юниты: 10 блоков по 7, ключ проходит проверку', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const e = buildZachetExam([1, 2, 3, 4, 5, 6], seed);
      expect(e.blocks.length).toBe(10);
      expect(examMax(e)).toBe(70);
      const units = new Set(e.blocks.flatMap((b) => b.sections.map((s) => s.unit)));
      expect(units.size, `seed ${seed}`).toBe(6);
      for (const b of e.blocks) for (const s of b.sections) for (const it of s.items) for (const bl of it.blanks) expect(checkBlank(bl.accept[0], bl.accept, bl.full).verdict).toBe('ok');
    }
  });

  it('любой набор юнитов даёт блоки только из этих юнитов', () => {
    const sets: UnitId[][] = [[1], [2], [3], [4], [1, 2], [3, 4], [2, 5], [1, 6]];
    for (const units of sets)
      for (let seed = 1; seed <= 20; seed++) {
        const e = buildZachetExam(units, seed);
        expect(e.blocks.length, `${units} ${seed}`).toBeGreaterThanOrEqual(2);
        for (const b of e.blocks) {
          expect(b.sections.reduce((a, s) => a + blanksOf(s.items), 0)).toBe(7);
          for (const s of b.sections) expect(units, b.id).toContain(s.unit);
        }
      }
  });
});
