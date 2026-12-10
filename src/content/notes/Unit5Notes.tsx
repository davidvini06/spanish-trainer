import { Ex, Rule, T, Warn } from './common';

export function Unit5Notes() {
  return (
    <>
      <Rule title="Внешность: ser + прилагательное, tener + el pelo / los ojos">
        <p>
          <b>Es</b> (un chico / una mujer / una persona) + <b>muy / bastante / un poco*</b> + guapo, feo, alto, bajo, delgado, gordo, normal, moreno, rubio, castaño, calvo.
        </p>
        <Ex ru="Он очень высокий и довольно худой.">Es muy alto y bastante delgado.</Ex>
        <Warn>* <b>un poco</b> — только с «негативными» прилагательными: un poco gordo / bajo / feo / tímido / aburrido. ✗ un poco guapo.</Warn>
        <p>
          <b>Tiene el pelo</b> rubio / castaño / negro / gris / blanco / corto ≠ largo / liso ≠ rizado · <b>tiene barba / bigote</b> · <b>tiene los ojos</b> negros / marrones / verdes / azules.
        </p>
        <Ex ru="У неё длинные кудрявые волосы и зелёные глаза.">Tiene el pelo largo y rizado y los ojos verdes.</Ex>
        <Warn>Tiene <b>el</b> pelo rubio, а не ✗ tiene <s>su</s> pelo rubio, ✗ es pelo rubio, ✗ tiene pelo rubio.</Warn>
        <p>Прилагательное согласуется в роде и числе: alto → alta → altos → altas; inteligente, normal — одна форма для м. и ж. р.</p>
      </Rule>

      <Rule title="Характер: ser / parecer">
        <p>divertido, aburrido, abierto, cerrado, serio, simpático, tímido, inteligente, alegre, agradable, sociable, interesante.</p>
        <Ex ru="— Как новая преподавательница? — Хорошо, кажется довольно интересной.">—¿Qué tal la nueva profesora? —Bien, parece bastante interesante.</Ex>
      </Rule>

      <Rule title="Семья">
        <T
          head={['', 'м. р.', 'ж. р.', 'вместе (мн. ч.)']}
          rows={[
            ['родители', 'el padre', 'la madre', 'los padres'],
            ['дети', 'el hijo', 'la hija', 'los hijos'],
            ['братья/сёстры', 'el hermano', 'la hermana', 'los hermanos'],
            ['бабушка/дедушка', 'el abuelo', 'la abuela', 'los abuelos'],
            ['прадеды', 'el bisabuelo', 'la bisabuela', 'los bisabuelos'],
            ['внуки', 'el nieto', 'la nieta', 'los nietos'],
            ['правнуки', 'el bisnieto', 'la bisnieta', 'los bisnietos'],
            ['дядя/тётя', 'el tío', 'la tía', 'los tíos'],
            ['двоюродные', 'el primo', 'la prima', 'los primos'],
            ['племянники', 'el sobrino', 'la sobrina', 'los sobrinos'],
            ['родители супруга', 'el suegro', 'la suegra', 'los suegros'],
            ['зять / невестка', 'el yerno (муж дочери)', 'la nuera (жена сына)', ''],
            ['братья/сёстры супруга, супруги братьев/сестёр', 'el cuñado', 'la cuñada', 'los cuñados'],
            ['супруги', 'el marido / el esposo', 'la mujer / la esposa', 'los esposos'],
            ['двойняшки / близнецы', '', '', 'los mellizos / los gemelos'],
          ]}
        />
        <p>
          Мужской род мн. ч. обозначает смешанную пару: padre + madre = <b>padres</b>. Состояние: <b>estar</b> casado / divorciado / separado, <b>ser</b> soltero, viudo/a. Бывшие: exmarido, exmujer; пара: novio/a, compañero/a, pareja.
        </p>
        <Ex ru="Пако и Лусия — родители Марты и Абеля.">Paco y Lucía son los padres de Marta y de Abel.</Ex>
      </Rule>

      <Rule title="Музыка">
        <p>
          Профессии: músico/a, cantante, bailarín/bailarina, compositor/a. Занятия: escuchar música (en vivo), bailar, ir a conciertos / festivales / karaokes, tocar un instrumento. Жанры: el pop, el rock, la salsa, la música electrónica, la música clásica, el jazz, el flamenco. Otros: el grupo de música.
        </p>
      </Rule>

      <Rule title="gustar / encantar">
        <T
          head={['', 'местоимение', '+ ед. ч. / инфинитив', '+ мн. ч.']}
          rows={[
            ['(a mí)', 'me', 'gusta el cine', 'gustan las películas'],
            ['(a ti)', 'te', 'gusta ir al cine', 'gustan los conciertos'],
            ['(a él / ella / usted)', 'le', 'gusta', 'gustan'],
            ['(a nosotros/as)', 'nos', 'gusta', 'gustan'],
            ['(a vosotros/as)', 'os', 'gusta', 'gustan'],
            ['(a ellos / ellas / ustedes)', 'les', 'gusta', 'gustan'],
          ]}
        />
        <p>Шкала: me encanta › me gusta mucho › me gusta bastante › no me gusta mucho › no me gusta › no me gusta nada.</p>
        <Warn>
          <b>encantar</b> без mucho / bastante: ✗ <s>me encanta mucho</s>.
        </Warn>
        <Warn>
          Артикль обязателен: me gusta <b>el</b> cine (✗ me gusta cine).
        </Warn>
        <p>
          <b>y + no = ni</b>: No me gusta el fútbol <b>ni</b> (tampoco) el tenis.
        </p>
        <T
          head={['фраза', 'согласен', 'не согласен']}
          rows={[
            ['Me encanta el golf.', 'A mí también.', 'A mí no.'],
            ['No me gusta nada el golf.', 'A mí tampoco.', 'A mí sí.'],
          ]}
        />
        <Ex ru="Какая музыка тебе нравится больше всего?">¿Qué tipo de música te gusta más?</Ex>
        <Ex ru="Какой твой любимый цвет?">¿Cuál es tu color favorito?</Ex>
        <Ex ru="Мне нравится ходить в кино, а ей очень нравятся походы.">A mí me gusta ir al cine, pero a ella le encanta ir de excursión.</Ex>
      </Rule>

      <Rule title="Притяжательные (posesivos)">
        <T
          head={['', 'ед. ч.', 'мн. ч.']}
          rows={[
            ['yo', 'mi padre / mi madre', 'mis hermanos / mis hermanas'],
            ['tú', 'tu padre / tu madre', 'tus hermanos / tus hermanas'],
            ['él / ella / usted', 'su padre / su madre', 'sus hermanos / sus hermanas'],
            ['nosotros/as', 'nuestro padre / nuestra madre', 'nuestros hermanos / nuestras hermanas'],
            ['vosotros/as', 'vuestro padre / vuestra madre', 'vuestros hermanos / vuestras hermanas'],
            ['ellos / ellas / ustedes', 'su padre / su madre', 'sus hermanos / sus hermanas'],
          ]}
        />
        <p>Согласуются с тем, <b>чем</b> владеют, а не с владельцем: Sara vive con <b>su</b> padre / con <b>sus</b> padres.</p>
        <Warn>Без артикля: mi amigo Luis (✗ <s>el mi</s> primo, ✗ <s>la tu</s> madre).</Warn>
      </Rule>

      <Rule title="Диакритические ударения">
        <T
          head={['без ударения', 'с ударением']}
          rows={[
            ['mi (мой): Mi madre.', 'mí (мне/меня): A mí me gusta. Es para mí.'],
            ['tu (твой): Tu madre.', 'tú (ты): ¿Tú te llamas Marcelo?'],
            ['te (тебе): ¿Te gusta?', 'té (чай): ¿Quieres té o café?'],
            ['el (артикль): El hijo de Juan.', 'él (он): Él es de Bélgica.'],
            ['que (что, который): ¿Es el cantante que te gusta?', 'qué (вопрос): ¿Qué quieres? No sé qué hora es.'],
            ['como (как, поскольку): Es alto como yo.', 'cómo (вопрос): ¿Cómo eres?'],
            ['porque (потому что): …porque me gusta.', 'por qué (почему?): ¿Por qué estudias español?'],
            ['si (если): Si quieres, vamos.', 'sí (да): —¿Te gusta? —Sí.'],
          ]}
        />
        <Warn>ti — всегда без ударения: a ti, para ti.</Warn>
      </Rule>
    </>
  );
}
