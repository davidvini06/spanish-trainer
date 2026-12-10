import { describe, expect, it } from 'vitest';
import { changedSpan, conjugate, conjugateByRule, findVerb, VERBS } from '../src/gen/verbs';

/** Таблицы прямо с фото учебника (без vos). */
const TEXTBOOK: Record<string, string> = {
  ser: 'soy eres es somos sois son',
  tener: 'tengo tienes tiene tenemos tenéis tienen',
  llamarse: 'me llamo|te llamas|se llama|nos llamamos|os llamáis|se llaman',
  hablar: 'hablo hablas habla hablamos habláis hablan',
  comprender: 'comprendo comprendes comprende comprendemos comprendéis comprenden',
  escribir: 'escribo escribes escribe escribimos escribís escriben',
  hacer: 'hago haces hace hacemos hacéis hacen',
  querer: 'quiero quieres quiere queremos queréis quieren',
  estar: 'estoy estás está estamos estáis están',
  preferir: 'prefiero prefieres prefiere preferimos preferís prefieren',
  ir: 'voy vas va vamos vais van',
  volver: 'vuelvo vuelves vuelve volvemos volvéis vuelven',
  empezar: 'empiezo empiezas empieza empezamos empezáis empiezan',
  levantarse: 'me levanto|te levantas|se levanta|nos levantamos|os levantáis|se levantan',
  vestirse: 'me visto|te vistes|se viste|nos vestimos|os vestís|se visten',
  salir: 'salgo sales sale salimos salís salen',
};

describe('спряжения', () => {
  for (const [inf, row] of Object.entries(TEXTBOOK)) {
    it(`${inf} — как в учебнике`, () => {
      const v = findVerb(inf)!;
      expect(v, inf).toBeTruthy();
      const expected = row.includes('|') ? row.split('|') : row.split(' ');
      expect([0, 1, 2, 3, 4, 5].map((p) => conjugate(v, p as 0))).toEqual(expected);
    });
  }

  it('все таблицы совпадают с правилом (кроме ser, ir, estar)', () => {
    for (const v of VERBS) {
      if (['ser', 'ir', 'estar'].includes(v.inf)) continue;
      expect(v.forms, v.inf).toEqual(conjugateByRule(v.inf, v.change, v.yo));
    }
  });

  it('группы: o>ue, e>ie, e>i, -go', () => {
    const by = (g: string) => VERBS.filter((v) => v.group === g).map((v) => v.inf).sort();
    expect(by('o>ue')).toEqual(['acostar', 'almorzar', 'dormir', 'poder', 'volver']);
    expect(by('e>ie')).toEqual(['despertar', 'empezar', 'preferir', 'querer']);
    expect(by('e>i')).toEqual(['pedir', 'servir', 'vestir']);
    expect(by('-go')).toEqual(['hacer', 'poner', 'salir', 'tener']);
  });

  it('подсветка изменившейся гласной', () => {
    const hl = (inf: string, p: 0 | 1 | 2 | 3 | 4 | 5) => {
      const v = findVerb(inf)!;
      const s = changedSpan(v, p);
      return s ? v.forms[p].slice(s[0], s[1]) : null;
    };
    expect(hl('volver', 0)).toBe('ue');
    expect(hl('volver', 3)).toBeNull();
    expect(hl('empezar', 5)).toBe('ie');
    expect(hl('vestirse', 2)).toBe('i');
    expect(hl('salir', 0)).toBe('g');
    expect(hl('tener', 0)).toBe('g');
    expect(hl('tener', 1)).toBe('ie');
    expect(hl('despertarse', 0)).toBe('ie');
    expect(hl('almorzar', 2)).toBe('ue');
  });

  it('у nosotros/vosotros корень не меняется', () => {
    for (const v of VERBS.filter((x) => x.change !== 'none')) {
      const stem = v.inf.slice(0, -2);
      expect(v.forms[3].startsWith(stem), v.inf).toBe(true);
      expect(v.forms[4].startsWith(stem), v.inf).toBe(true);
    }
  });
});
