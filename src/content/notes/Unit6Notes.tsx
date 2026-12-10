import { ConjTable, Ex, Rule, T, Warn } from './common';

export function Unit6Notes() {
  return (
    <>
      <Rule title="Дни недели: el / los / Ø">
        <p>lunes, martes, miércoles, jueves, viernes, sábado, domingo; el fin de semana = sábado + domingo.</p>
        <T
          head={['', 'когда', 'пример']}
          rows={[
            ['el', 'конкретный день, один раз', '¿Quieres ir al cine el viernes? — El viernes a las siete.'],
            ['los', 'привычка, каждый раз', 'Los viernes por la tarde tengo clases de canto. ¿Qué haces los domingos?'],
            ['Ø', 'какой сегодня / завтра день', 'Hoy es lunes. Mañana es martes. ¿Hoy? Lunes.'],
          ]}
        />
      </Rule>

      <Rule title="Части суток и частотность">
        <p>
          <b>por la mañana</b> · <b>al mediodía</b> · <b>por la tarde</b> · <b>por la noche</b> (но с часом: a las siete <b>de la</b> mañana).
        </p>
        <p>
          (casi) siempre · (casi) todos los días / meses / sábados · (casi) todas las tardes / semanas · una vez a la semana / al mes · dos veces a la semana / al mes · los viernes · normalmente · a menudo · a veces · (casi) nunca
        </p>
        <Ex ru="Я хожу в спортзал минимум три раза в неделю. — А я почти никогда.">Yo voy al gimnasio tres veces a la semana como mínimo. —Pues yo no voy casi nunca.</Ex>
        <Warn>nunca перед глаголом — без no: Nunca bebo café = No bebo café nunca.</Warn>
      </Rule>

      <Rule title="Время">
        <T
          head={['минуты', 'как говорим', 'пример']}
          rows={[
            [':00', 'en punto', 'Es la una en punto. Son las dos en punto.'],
            [':05 … :25', 'y cinco / y diez / y veinte / y veinticinco', 'Son las dos y diez.'],
            [':15', 'y cuarto', 'Son las cuatro y cuarto.'],
            [':30', 'y media', 'Son las seis y media.'],
            [':35 … :55', 'menos + следующий час', '2:35 → Son las tres menos veinticinco.'],
            [':45', 'menos cuarto + следующий час', '9:45 → Son las diez menos cuarto.'],
          ]}
        />
        <Warn>
          Час 1 — <b>es la una</b> / <b>a la una</b>, остальные — <b>son las</b> / <b>a las</b>. 12:45 = <b>es la una menos cuarto</b>.
        </Warn>
        <p>
          ¿Qué hora es? — Son las… · ¿A qué hora…? — <b>A las</b> seis de la mañana / a las doce del mediodía / a las seis y media de la tarde / a las diez de la noche.
          12:00 — el mediodía, 0:00 — la medianoche. Официально (транспорт): las dieciocho treinta, las veintidós cuarenta y cinco.
        </p>
        <T
          head={['время', 'часть суток (в ключе тренажёра)']}
          rows={[
            ['6:00–11:59', 'de la mañana'],
            ['12:00–12:59', 'del mediodía (de la tarde тоже засчитывается)'],
            ['13:00–20:59', 'de la tarde'],
            ['21:00–5:59', 'de la noche (до 6:00 — также de la madrugada); 20:00–21:59 — tarde или noche'],
          ]}
        />
      </Rule>

      <Rule title="Порядок действий">
        <p>
          <b>Primero</b>, … <b>Después</b>, … <b>Luego</b>, …
        </p>
        <Ex ru="Я сначала завтракаю, потом принимаю душ. Затем одеваюсь.">Yo, primero, desayuno y, después, me ducho. Luego, me visto.</Ex>
        <p>
          <b>antes de</b> / <b>después de</b> + инфинитив:
        </p>
        <Ex ru="Я всегда принимаю душ перед завтраком.">Me ducho siempre antes de desayunar.</Ex>
        <Warn>
          Возвратный инфинитив — местоимение на конце и по лицу: (yo) antes de acostar<b>me</b>, (tú) después de duchar<b>te</b>, (vosotros) después de duchar<b>os</b>.
        </Warn>
      </Rule>

      <Rule title="Возвратные глаголы">
        <ConjTable verbs={['levantarse', 'ducharse', 'despertarse', 'acostarse', 'vestirse']} />
        <Warn>Местоимение согласуется с подлежащим: (Yo) me ducho siempre antes de acostarme.</Warn>
      </Rule>

      <Rule title="Неправильные глаголы в presente">
        <p>Гласная корня меняется во всех лицах, кроме nosotros и vosotros («ботинок»).</p>
        <ConjTable title="o > ue" verbs={['volver', 'dormir', 'poder', 'almorzar']} />
        <ConjTable title="e > ie" verbs={['empezar', 'querer', 'preferir']} />
        <ConjTable title="e > i (только -ir)" verbs={['pedir', 'servir']} />
        <ConjTable title="yo на -go" verbs={['salir', 'hacer', 'poner', 'tener']} />
        <ConjTable title="и ещё" verbs={['ir']} />
      </Rule>
    </>
  );
}
