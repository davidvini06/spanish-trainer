import type { ComponentType } from 'react';
import type { UnitId } from '../../lib/types';
import { ConjTable, Ex, Rule, T, Warn } from './common';
import { numberToWords } from '../../gen/numbers';

function Unit1Notes() {
  return (
    <>
      <Rule title="Приветствия и прощания">
        <T
          rows={[
            ['Buenos días.', 'Доброе утро / добрый день (до обеда)'],
            ['Buenas tardes.', 'Добрый день / вечер (после обеда, пока светло)'],
            ['Buenas noches.', 'Добрый вечер (когда темно) / спокойной ночи'],
            ['¡Hola! · Hola, ¿qué tal? · Hola, ¿cómo estás?', 'Привет! · Как дела? · Как ты?'],
            ['¡Adiós! · ¡Hasta luego!', 'Пока! · До скорого!'],
          ]}
        />
      </Rule>
      <Rule title="Числа 0–100">
        <T
          rows={[
            [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `${n} ${numberToWords(n)}`),
            [10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((n) => `${n} ${numberToWords(n)}`),
            [20, 21, 22, 23, 24, 25, 26, 27, 28, 29].map((n) => `${n} ${numberToWords(n)}`),
            [30, 31, 40, 50, 60, 70, 80, 90, 99, 100].map((n) => `${n} ${numberToWords(n)}`),
          ]}
        />
        <Warn>16–29 — одним словом, с ударением: dieciséis, veintidós, veintitrés, veintiséis. С 31 — через y: treinta y uno. 100 — cien.</Warn>
      </Rule>
      <Rule title="Род: национальности и профессии">
        <T
          head={['правило', 'м. р.', 'ж. р.']}
          rows={[
            ['-o → -a', 'italiano, brasileño, argentino, cocinero, secretario', 'italiana, brasileña, argentina, cocinera, secretaria'],
            ['согласная → +a (ударение пропадает)', 'alemán, inglés, francés, portugués, español, profesor, juez', 'alemana, inglesa, francesa, portuguesa, española, profesora, jueza'],
            ['одна форма', 'belga, marroquí, estadounidense, canadiense, periodista, estudiante, comercial, chófer, policía, agente, modelo', '= то же'],
          ]}
        />
      </Rule>
      <Rule title="Личные местоимения">
        <p>yo · tú · él / ella / usted · nosotros / nosotras · vosotros / vosotras · ellos / ellas / ustedes. Usted / ustedes — вежливая форма (глагол как у él / ellos).</p>
      </Rule>
      <Rule title="ser, tener, llamarse">
        <ConjTable verbs={['ser', 'tener', 'llamarse']} />
        <Ex ru="Как тебя зовут? — Меня зовут Даниэль.">¿Cómo te llamas? —Me llamo Daniel.</Ex>
        <Ex ru="Откуда ты? — Я немец. Я из Берлина.">¿De dónde eres? —Soy alemán. Soy de Berlín.</Ex>
        <Ex ru="Сколько тебе лет? — Мне 23 года.">¿Cuántos años tienes? —Tengo 23 años.</Ex>
        <Ex ru="Чем ты занимаешься? — Работаю в банке / официантом.">¿A qué te dedicas? —Trabajo en un banco. Trabajo de camarero.</Ex>
      </Rule>
    </>
  );
}

function Unit2Notes() {
  return (
    <>
      <Rule title="Род существительных и артикли">
        <p>-o обычно м. р. (кроме <b>la mano, la moto, la foto</b>); -a обычно ж. р. (кроме <b>el idioma, el pijama, el sofá, el clima, el sistema</b>); -e — оба рода (la gente, el cine).</p>
        <T
          head={['', 'опр. ед.', 'опр. мн.', 'неопр. ед.', 'неопр. мн.']}
          rows={[
            ['м. р.', 'el curso', 'los cursos', 'un mensaje', 'unos mensajes'],
            ['ж. р.', 'la playa', 'las playas', 'una serie', 'unas series'],
          ]}
        />
        <Warn>a + el = <b>al</b> (ir al cine, jugar al fútbol); de + el = <b>del</b> (salir del trabajo).</Warn>
      </Rule>
      <Rule title="Presente: правильные глаголы, hacer, querer">
        <ConjTable verbs={['hablar', 'comprender', 'escribir', 'hacer', 'querer']} />
        <Ex ru="Что вы хотите делать в эти выходные? — Я хочу читать и гулять.">¿Qué queréis hacer este fin de semana? —Yo quiero leer y pasear.</Ex>
      </Rule>
      <Rule title="por / porque / para">
        <T
          rows={[
            ['por + существительное', 'Estudio español por mi trabajo.'],
            ['porque + спрягаемый глагол', 'Estudio español porque trabajo con españoles.'],
            ['para + инфинитив', 'Estudio español para viajar por Latinoamérica.'],
            ['porque quiero + инфинитив', 'Estudio español porque quiero trabajar con españoles.'],
            ['вопрос', '¿Por qué estudias español?'],
          ]}
        />
      </Rule>
      <Rule title="Досуг">
        <p>ir a un concierto / a un museo / a la playa / al cine / al teatro · ir de compras / de excursión · salir a cenar / de noche / con amigos · hacer fotos / un intercambio · ver una serie / una película · escuchar música / la radio · leer un libro · escribir un mensaje · jugar a videojuegos / al fútbol · aprender a tocar la guitarra.</p>
        <p>Языки: el inglés, el francés, el alemán, el chino, el ruso, el árabe, el italiano, el español — совпадают с мужской формой национальности.</p>
      </Rule>
    </>
  );
}

function Unit3Notes() {
  return (
    <>
      <Rule title="ser, hay, estar">
        <T
          head={['', 'когда', 'пример']}
          rows={[
            ['ser + прил. / сущ.', 'описать, определить', 'Perú es muy bonito. México es un país muy turístico.'],
            ['hay', 'есть ли что-то (неопределённое)', 'En Barcelona hay un estadio muy grande. En Chile hay muchas montañas.'],
            ['estar', 'где находится конкретное', 'Tikal está en Guatemala. Las islas Galápagos están en Ecuador.'],
          ]}
        />
        <Warn>hay — неизменяемое и без определённого артикля: ✗ <s>Hay el lago</s> → Hay un lago precioso.</Warn>
        <ConjTable verbs={['estar']} />
      </Rule>
      <Rule title="Превосходная степень и количество">
        <Ex ru="Прадо — самый известный музей Мадрида.">El Prado es el museo más famoso de Madrid.</Ex>
        <p>mucho / mucha / muchos / muchas + существительное (hay mucho café, muchas ciudades) · muy + прилагательное (muy grande) · глагол + mucho (llueve mucho). muy и mucho после глагола не меняются.</p>
      </Rule>
      <Rule title="Вопросы">
        <p>¿Cómo es el clima? · ¿Dónde está Panamá? · ¿Cuántos habitantes…? / ¿Cuántas lenguas…? · ¿Qué es el mate? (определить) · ¿Qué + сущ.…? · ¿Cuál es la capital…? / ¿Cuáles son…? (выбрать из)</p>
      </Rule>
      <Rule title="Погода и география">
        <p>hace calor / frío / viento · llueve · nieva · está nublado / hay nubes · el clima es templado / tropical / frío / árido / seco / cálido / húmedo.</p>
        <p>norte, sur, este, oeste · invierno, primavera, verano, otoño · el volcán, la montaña, la cordillera, el desierto, el río, el lago, la selva, el bosque, la costa, la península, la isla, la catarata.</p>
      </Rule>
    </>
  );
}

function Unit4Notes() {
  return (
    <>
      <Rule title="Цвета: согласование">
        <T
          head={['тип', 'примеры']}
          rows={[
            ['-o: 4 формы', 'blanco/a/os/as, amarillo, rojo, negro: una chaqueta roja, unos pantalones rojos'],
            ['одна форма + s', 'verde(s), azul(es), gris(es), marrón (marrones)'],
            ['неизменяемые', 'naranja, rosa, lila, beis'],
          ]}
        />
      </Rule>
      <Rule title="Демонстративы">
        <p>este jersey · esta camiseta · estos zapatos · estas sandalias · <b>esto</b> — когда не знаем, что это. Без существительного: —¿Y estas? —Pues yo prefiero este.</p>
        <p>el / la / los / las + прилагательное: el nuevo, la azul, los negros · la de + сущ.: la de tirantes.</p>
        <p>¿Qué falda prefieres? — Esta, la azul. · ¿Cuál / Cuáles…? — когда предмет уже понятен.</p>
      </Rule>
      <Rule title="cuesta / cuestan, tener que, preferir, ir">
        <Ex ru="Сколько стоит это платье? / эти платья?">¿Cuánto cuesta este vestido? ¿Cuánto cuestan estos vestidos?</Ex>
        <Ex ru="Мне нужно принести подарок.">Tengo que llevar un regalo.</Ex>
        <ConjTable verbs={['preferir', 'ir', 'tener']} />
      </Rule>
      <Rule title="Числа от 100">
        <p>100 cien · 101 ciento uno · 200 doscientos/as · 300 trescientos · 400 cuatrocientos · 500 <b>quinientos</b> · 600 seiscientos · 700 <b>setecientos</b> · 800 ochocientos · 900 <b>novecientos</b> · 1000 mil · 2000 dos mil · 1 000 000 un millón · 2 000 000 dos millones.</p>
        <Ex ru="3 453 276">tres millones cuatrocientos cincuenta y tres mil doscientos setenta y seis</Ex>
        <Warn>Перед сущ. ж. р.: doscientas personas, ciento una casas.</Warn>
      </Rule>
      <Rule title="В магазине">
        <T
          head={['продавец', 'покупатель']}
          rows={[
            ['¿Qué desea? / ¿Qué quería?', 'Quería unos zapatos. ¿Cuánto cuestan estos?'],
            ['Sí, tenemos estos.', 'Son un poco caros, ¿no? ¿Tiene algo más barato?'],
            ['Pues (son) 45 euros.', '(Pues) me llevo los negros. Aquí tiene.'],
          ]}
        />
      </Rule>
    </>
  );
}

export const NOTES_1_4: Partial<Record<UnitId, ComponentType>> = { 1: Unit1Notes, 2: Unit2Notes, 3: Unit3Notes, 4: Unit4Notes };
