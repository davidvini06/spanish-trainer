import { describe, expect, it } from 'vitest';
import { checkBlank, checkRu, normalize } from '../src/lib/normalize';
import { expand, parseItem, revealBlank } from '../src/lib/dsl';
import { bigNumberToWords, numberToWords, wordsToNumber } from '../src/gen/numbers';

describe('проверка ответов', () => {
  it('пробелы, регистр, финальная пунктуация', () => {
    expect(checkBlank('  Nos   Acostamos. ', ['nos acostamos']).verdict).toBe('ok');
    expect(checkBlank('¡Hola!', ['hola']).verdict).toBe('ok');
    expect(checkBlank('', ['hola']).verdict).toBe('empty');
  });

  it('ударения строго: «почти» и место', () => {
    const r = checkBlank('dormis', ['dormís']);
    expect(r.verdict).toBe('accent');
    expect(r.marks).toEqual([4]);
    expect(checkBlank('mi', ['mí']).verdict).toBe('accent');
    expect(checkBlank('Tú', ['tu']).verdict).toBe('accent');
    expect(checkBlank('nino', ['niño']).verdict).toBe('accent');
  });

  it('Ø можно ввести как 0 или -', () => {
    expect(checkBlank('0', ['Ø']).verdict).toBe('ok');
    expect(checkBlank('-', ['Ø']).verdict).toBe('ok');
    expect(checkBlank('el', ['Ø']).verdict).toBe('bad');
  });

  it('целые фразы: внутренняя пунктуация не важна', () => {
    expect(checkBlank('Primero desayuno, después me visto', ['Primero desayuno y después me visto', 'Primero desayuno, después me visto.'], true).verdict).toBe('ok');
    expect(checkBlank('¿Que musica te gusta?', ['¿Qué música te gusta?'], true).verdict).toBe('accent');
  });

  it('русские ответы в карточках', () => {
    expect(checkRu('Внуки', 'внук, внучка; внуки')).toBe(true);
    expect(checkRu('зять', 'зять (муж дочери)')).toBe(true);
    expect(checkRu('свёкор', 'тесть, свекор')).toBe(true);
    expect(checkRu('брат', 'сестра')).toBe(false);
  });

  it('normalize full убирает ¿¡', () => {
    expect(normalize('¿Te gusta el rock?', true)).toBe('te gusta el rock');
  });
});

describe('DSL', () => {
  it('expand: (необязательно) и {a|b}', () => {
    expect(expand('(Ella) tiene el pelo rubio.')).toEqual(['Ella tiene el pelo rubio.', 'tiene el pelo rubio.']);
    expect(expand('Su {marido|esposo} es músico')).toEqual(['Su marido es músico', 'Su esposo es músico']);
    expect(expand('(A {nosotros|nosotras}) nos gustan')).toEqual(['A nosotros nos gustan', 'A nosotras nos gustan', 'nos gustan']);
  });

  it('parseItem: пропуски, варианты, кнопки, объяснение', () => {
    const it = parseItem('A [mí :: mi/mí] me gusta con [mi|mí] hermana. // пояснение');
    expect(it.text).toBe('A ___ me gusta con ___ hermana.');
    expect(it.blanks[0]).toEqual({ accept: ['mí'], options: ['mi', 'mí'] });
    expect(it.blanks[1].accept).toEqual(['mi', 'mí']);
    expect(it.explain).toBe('пояснение');
    const f = parseItem('Me gusta cine. => Me gusta el cine. || A mí me gusta el cine.');
    expect(f.blanks[0].full).toBe(true);
    expect(f.blanks[0].accept).toEqual(['Me gusta el cine.', 'A mí me gusta el cine.']);
  });

  it('revealBlank', () => {
    const it = parseItem('A mis padres no [les] [gusta] el rock.');
    expect(revealBlank(it, 0).text).toBe('A mis padres no les ___ el rock.');
    expect(revealBlank(it, 1).text).toBe('A mis padres no ___ gusta el rock.');
  });
});

describe('числа', () => {
  it('0–100 туда и обратно', () => {
    for (let n = 0; n <= 100; n++) expect(wordsToNumber(numberToWords(n))).toBe(n);
    expect(numberToWords(22)).toBe('veintidós');
    expect(numberToWords(16)).toBe('dieciséis');
    expect(numberToWords(34)).toBe('treinta y cuatro');
    expect(numberToWords(100)).toBe('cien');
  });
});

describe('большие числа (юнит 4)', () => {
  it('как в учебнике', () => {
    expect(bigNumberToWords(100)).toBe('cien');
    expect(bigNumberToWords(101)).toBe('ciento uno');
    expect(bigNumberToWords(102)).toBe('ciento dos');
    expect(bigNumberToWords(500)).toBe('quinientos');
    expect(bigNumberToWords(700)).toBe('setecientos');
    expect(bigNumberToWords(900)).toBe('novecientos');
    expect(bigNumberToWords(1000)).toBe('mil');
    expect(bigNumberToWords(2000)).toBe('dos mil');
    expect(bigNumberToWords(10000)).toBe('diez mil');
    expect(bigNumberToWords(100000)).toBe('cien mil');
    expect(bigNumberToWords(200000)).toBe('doscientos mil');
    expect(bigNumberToWords(1000000)).toBe('un millón');
    expect(bigNumberToWords(2000000)).toBe('dos millones');
    expect(bigNumberToWords(3453276)).toBe('tres millones cuatrocientos cincuenta y tres mil doscientos setenta y seis');
    expect(bigNumberToWords(21000)).toBe('veintiún mil');
    expect(bigNumberToWords(31000)).toBe('treinta y un mil');
    expect(bigNumberToWords(200, true)).toBe('doscientas');
    expect(bigNumberToWords(201, true)).toBe('doscientas una');
    expect(bigNumberToWords(1000000000 - 1)).toBe('novecientos noventa y nueve millones novecientos noventa y nueve mil novecientos noventa y nueve');
  });
});
