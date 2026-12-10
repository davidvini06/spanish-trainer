import { describe, expect, it } from 'vitest';
import { allTasks, buildBoxTask, GENERATORS, tasksFor, UNITS } from '../src/content';
import { FAMILY_TREES } from '../src/content/unit5/tasks';
import { checkBlank, normalize } from '../src/lib/normalize';
import { conjugate, findVerb } from '../src/gen/verbs';
import { possessive } from '../src/gen/grammar';
import { pluralRelation, relationKey, relationWord } from '../src/gen/family';
import { parseTimeWords, timeAccepts, to12 } from '../src/gen/time';
import { Rng } from '../src/lib/random';
import type { TaskType } from '../src/lib/types';
import type { TimeMeta, VerbMeta } from '../src/content/bank';

const manual = allTasks();

describe('банк заданий', () => {
  it('у каждого ручного задания эталон проходит собственную проверку', () => {
    for (const t of manual)
      for (const it of t.items)
        for (const b of it.blanks) {
          expect(b.accept.length, `${t.id}: ${it.text}`).toBeGreaterThan(0);
          for (const a of b.accept) expect(checkBlank(a, b.accept, b.full).verdict, `${t.id}: ${a}`).toBe('ok');
          if (b.options) expect(b.options.map((o) => normalize(o)), `${t.id}: ${it.text}`).toContain(normalize(b.accept[0]));
        }
  });

  it('число пропусков = число «___»', () => {
    for (const t of manual)
      for (const it of t.items) {
        const n = (it.text.match(/___/g) ?? []).length;
        // без «___» — один ответ под строкой
        expect(n === 0 ? 1 : n, `${t.id}: ${it.text}`).toBe(it.blanks.length);
      }
  });

  it('id уникальны', () => {
    const ids = manual.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('минимум 40 ручных пунктов на каждый тип 1–12 в юнитах 5–6', () => {
    const types: TaskType[] = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't11', 't12'];
    for (const ty of types) {
      const n = tasksFor(ty, [5, 6]).reduce((s, t) => s + t.items.length, 0);
      expect(n, ty).toBeGreaterThanOrEqual(40);
    }
  });

  it('слова: id уникальны', () => {
    const ids = UNITS.flatMap((u) => u.words.map((w) => w.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('ключи сверяются с генераторами', () => {
  it('глаголы (типы 4, 17, 21): ответ = таблица спряжения', () => {
    let n = 0;
    for (const t of manual)
      for (const it of t.items) {
        const meta = it.meta as VerbMeta | undefined;
        if (!meta || !('verb' in meta)) continue;
        n++;
        const v = findVerb(meta.verb)!;
        expect(v, meta.verb).toBeTruthy();
        expect(it.blanks[0].accept[0].toLowerCase(), it.text).toBe(conjugate(v, meta.person));
      }
    expect(n).toBeGreaterThan(100);
  });

  it('тип 9: ручной эталон входит в варианты генератора времени', () => {
    for (const t of manual.filter((x) => x.type === 't9'))
      for (const it of t.items) {
        const meta = it.meta as (TimeMeta & { manual: string }) | undefined;
        if (meta) {
          if (meta.mode === 'digits') {
            const p = parseTimeWords(it.text.replace(/\s*→.*$/, '').replace(/\(.*\)/, ''));
            if (p) {
              expect(to12(meta.h), it.text).toBe(p.h12);
              expect(meta.m, it.text).toBe(p.m);
            }
            continue;
          }
          const gen = timeAccepts(meta.h, meta.m, meta.mode, meta.part);
          expect(gen.map((g) => normalize(g, true)), it.text).toContain(normalize(meta.manual, true));
          continue;
        }
        // «08:45 → Son las nueve [menos cuarto].»
        let n = -1;
        const filled = it.text.replace(/___/g, () => it.blanks[++n].accept[0]);
        const m = /^(\d{2}):(\d{2}) → (.*)$/.exec(filled)!;
        expect(m, filled).toBeTruthy();
        const p = parseTimeWords(m[3])!;
        expect(p, filled).toBeTruthy();
        expect([p.h12, p.m], filled).toEqual([to12(Number(m[1])), Number(m[2])]);
      }
  });

  it('тип 3: ответы по ручным текстам = вычисленное родство', () => {
    for (const f of FAMILY_TREES)
      for (const line of f.lines) {
        const ans = /\[([^\]]+)\]/.exec(line)![1].split('|');
        const single = /^(\S+) es (el|la) \[.*\] de (\S+)\.$/.exec(line);
        const pair = /^(\S+) y (\S+) son (los|las) \[.*\] de (\S+)\.$/.exec(line);
        const mutual = /^(\S+) y (\S+) son \[.*\]\.$/.exec(line);
        if (single) expect(ans, line).toContain(relationWord(f.tree, single[1], single[3]));
        else if (pair) expect(ans, line).toContain(pluralRelation(f.tree, [pair[1], pair[2]], pair[4]));
        else if (mutual) {
          expect(relationKey(f.tree, mutual[1], mutual[2]), line).toBe('hermano');
          const w = f.tree[mutual[1]].g === 'f' && f.tree[mutual[2]].g === 'f' ? 'hermanas' : 'hermanos';
          expect(ans, line).toContain(w);
        } else throw new Error(`Не разобрал строку: ${line}`);
      }
  });

  it('тип 5: местоимение по «A …», форма по глаголу в скобках', () => {
    const IOP = ['me', 'te', 'le', 'nos', 'os', 'les'];
    for (const t of manual.filter((x) => x.type === 't5'))
      for (const it of t.items) {
        const [pron, form] = it.blanks.map((b) => b.accept[0]);
        expect(IOP, it.text).toContain(pron);
        const verb = /\((gustar|encantar)\)/.exec(it.text)![1];
        expect([`${verb.slice(0, -2)}a`, `${verb.slice(0, -2)}an`], it.text).toContain(form);
        const who = /A (mí|ti|usted|ustedes|nosotros|nosotras|vosotros|ellos|ellas)\b/.exec(it.text)?.[1];
        const map: Record<string, string> = { mí: 'me', ti: 'te', usted: 'le', ustedes: 'les', nosotros: 'nos', nosotras: 'nos', vosotros: 'os', ellos: 'les', ellas: 'les' };
        if (who && !/ y a /.test(it.text)) expect(pron, it.text).toBe(map[who]);
      }
  });

  it('тип 6: при подсказке (лицо) ответ совпадает с генератором притяжательных', () => {
    const P: Record<string, number> = { yo: 0, tú: 1, él: 2, ella: 2, usted: 2, nosotros: 3, nosotras: 3, vosotros: 4, vosotras: 4, ellos: 5, ellas: 5, ustedes: 5 };
    for (const t of manual.filter((x) => x.type === 't6'))
      for (const it of t.items) {
        const hint = /\((\S+)\)\s*$/.exec(it.text)?.[1];
        if (!hint) continue;
        const ans = it.blanks[0].accept[0];
        const after = it.text.split('___')[1].trim().split(/\s+/)[0].replace(/[.,?]/g, '');
        const pl = /s$/.test(after);
        const fem = /a$|as$|ión$|ad$|ones$/.test(after) && !/^(padres|abuelos|hermanos|libros|hijos|primos|tíos)$/.test(after);
        expect(ans.toLowerCase(), it.text).toBe(possessive(P[hint] as 0, { w: after, g: fem ? 'f' : 'm', pl }));
      }
  });
});

describe('генераторы', () => {
  it('каждое сгенерированное задание проходит собственную проверку (по 300 раз)', () => {
    const rng = new Rng(7);
    for (const [type, g] of Object.entries(GENERATORS)) {
      for (let i = 0; i < 300; i++) {
        const t = g!.gen(rng, [5, 6]);
        expect(t.items.length, type).toBeGreaterThan(0);
        for (const it of t.items) for (const b of it.blanks) expect(checkBlank(b.accept[0], b.accept, b.full).verdict, `${type}: ${it.text}`).toBe('ok');
      }
    }
  });

  it('рамка: ответы различны, лишние слова не подходят ни к одному пункту', () => {
    const rng = new Rng(3);
    const pool = tasksFor('t1', [5, 6]);
    for (let i = 0; i < 200; i++) {
      const t = buildBoxTask(pool, rng, 7, 'extra')!;
      const answers = t.items.map((it) => it.blanks[0].accept[0]);
      expect(new Set(answers).size).toBe(answers.length);
      for (const w of t.box!) {
        const fits = t.items.filter((it) => it.blanks[0].accept.includes(w)).length;
        expect(fits, w).toBeLessThanOrEqual(1);
      }
    }
  });
});
