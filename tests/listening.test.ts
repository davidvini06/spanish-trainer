import { describe, expect, it } from 'vitest';
import { LISTENING, gapTask, questionsTask, tfTask } from '../src/content/listening';
import { checkBlank } from '../src/lib/normalize';
import { diffScore, diffWords } from '../src/lib/wordDiff';
import type { UnitId } from '../src/lib/types';

describe('аудирование', () => {
  it('30–40 текстов, каждый юнит представлен, id уникальны', () => {
    expect(LISTENING.length).toBeGreaterThanOrEqual(30);
    expect(LISTENING.length).toBeLessThanOrEqual(40);
    for (const u of [1, 2, 3, 4, 5, 6] as UnitId[]) expect(LISTENING.some((l) => l.unit === u)).toBe(true);
    expect(new Set(LISTENING.map((l) => l.id)).size).toBe(LISTENING.length);
  });

  it('у каждого текста есть вопросы и верно/неверно; эталоны проходят проверку', () => {
    for (const l of LISTENING) {
      expect(l.questions.length, l.id).toBeGreaterThan(0);
      expect(l.tf.length, l.id).toBeGreaterThan(0);
      for (const t of [questionsTask(l), tfTask(l), gapTask(l, 1), gapTask(l, 7)])
        for (const it of t.items) {
          expect(it.blanks.length, it.text).toBeGreaterThan(0);
          for (const b of it.blanks) expect(checkBlank(b.accept[0], b.accept, b.full).verdict, `${l.id}: ${it.text}`).toBe('ok');
        }
    }
  });

  it('пропуски берутся из текста', () => {
    for (const l of LISTENING) {
      const t = gapTask(l, 3);
      expect(t.items.reduce((a, it) => a + it.blanks.length, 0)).toBeGreaterThan(0);
      expect(t.items.reduce((a, it) => a + it.blanks.length, 0)).toBeLessThanOrEqual(6);
    }
  });
});

describe('пословное сравнение', () => {
  it('всё верно', () => {
    const d = diffWords('¿Cómo te llamas?', 'como te llamas');
    expect(d.map((t) => t.status)).toEqual(['accent', 'ok', 'ok']);
    expect(diffScore(d)).toEqual({ ok: 2, total: 3 });
    expect(diffScore(d, false)).toEqual({ ok: 3, total: 3 });
  });
  it('пропуск, замена, лишнее', () => {
    expect(diffWords('Me llamo Ana.', 'me Ana').map((t) => t.status)).toEqual(['ok', 'missing', 'ok']);
    expect(diffWords('Me llamo Ana.', 'me llama Ana').map((t) => t.status)).toEqual(['ok', 'wrong', 'ok']);
    expect(diffWords('Me llamo Ana.', 'me llamo Ana Ana').map((t) => t.status)).toEqual(['ok', 'ok', 'ok', 'extra']);
  });
});
