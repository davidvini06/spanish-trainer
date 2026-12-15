/**
 * Свои тексты для аудирования (A1), озвучка — speechSynthesis es-ES.
 * Вопросы: «вопрос => ответ || вариант» (синтаксис DSL: (необязательно), {a|b}); метка [time] / [num] / [prof] — «впиши, что услышал».
 * Верно/неверно: «утверждение | true|false».
 */
import { parseItem } from '../lib/dsl';
import type { Item, UnitId } from '../lib/types';

export interface ListeningLine {
  sp?: 'A' | 'B';
  text: string;
}

export interface Listening {
  id: string;
  unit: UnitId;
  title: string;
  lines: ListeningLine[];
  questions: (Item & { tag?: 'time' | 'num' | 'prof' })[];
  tf: { s: string; v: boolean }[];
}

function L(id: string, unit: UnitId, title: string, script: string, qs: string[], tf: string[]): Listening {
  const lines = script
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = /^([AB]): (.*)$/.exec(l);
      return m ? { sp: m[1] as 'A' | 'B', text: m[2] } : { text: l };
    });
  const questions = qs.map((q) => {
    const tm = /^\[(time|num|prof)\] /.exec(q);
    const item = parseItem(tm ? q.slice(tm[0].length) : q);
    return { ...item, tag: tm?.[1] as 'time' | 'num' | 'prof' | undefined };
  });
  return { id, unit, title, lines, questions, tf: tf.map((t) => { const [s, v] = t.split(' | '); return { s, v: v === 'true' }; }) };
}

export const LISTENING: Listening[] = [
  // ---------- Юнит 1 ----------
  L('u1-hola', 1, 'В языковой школе', `
A: Hola, buenos días. ¿Cómo te llamas?
B: Hola. Me llamo Lucía. ¿Y tú?
A: Yo me llamo Marco. Soy italiano, de Roma. ¿De dónde eres?
B: Soy de Valencia, soy española.
A: ¡Encantado!
`, ['¿Cómo se llama la chica? => (Se llama) Lucía', '¿De dónde es Marco? => (Es) de Roma || (Es) italiano', '¿De qué ciudad es Lucía? => (Es) de Valencia'], ['Marco es español. | false', 'Lucía es de Valencia. | true']),
  L('u1-datos', 1, 'Анкета: личные данные', `
A: Buenas tardes. ¿Su nombre, por favor?
B: Pedro Martín Ruiz.
A: ¿Cuántos años tiene?
B: Tengo treinta y cuatro años.
A: ¿Y su número de móvil?
B: Es el seis, uno, dos, cuarenta y cinco, setenta y ocho, noventa.
`, ['¿Cuál es el apellido de Pedro? => Martín (Ruiz) || Martín Ruiz', '[num] ¿Cuántos años tiene Pedro? => 34 || treinta y cuatro (años)'], ['Pedro tiene cuarenta y tres años. | false', 'La conversación es por la tarde. | true']),
  L('u1-trabajo', 1, 'Кем ты работаешь?', `
A: ¿A qué te dedicas, Ana?
B: Soy enfermera. Trabajo en un hospital. ¿Y tú?
A: Yo soy profesor de inglés en una escuela de lenguas.
B: ¡Qué bien! Mi hermano también es profesor.
`, ['[prof] ¿Qué es Ana? => (Es) enfermera', '¿Dónde trabaja Ana? => en un hospital', '[prof] ¿Qué es el chico? => (Es) profesor (de inglés)'], ['El chico trabaja en un banco. | false', 'El hermano de Ana es profesor. | true']),
  L('u1-numeros', 1, 'Номер телефона', `
A: Oye, ¿tienes el número de Carlos?
B: Sí, es el seis, cincuenta y dos, diecisiete, ochenta y ocho, catorce.
A: ¿Ochenta y ocho?
B: Sí, ochenta y ocho. Y su correo es carlos22 arroba gmail punto com.
`, ['[num] ¿Qué número repite la chica? => 88 || ochenta y ocho', '[num] ¿Qué número hay en el correo de Carlos? => 22 || veintidós'], ['Carlos no tiene correo electrónico. | false']),
  L('u1-presentacion', 1, 'Монолог: знакомство', `
¡Hola a todos! Me llamo Daniel y tengo diecinueve años. Soy ruso, de San Petersburgo, pero vivo en Madrid. Soy estudiante de periodismo y trabajo de camarero los fines de semana. Hablo ruso, inglés y un poco de español.
`, ['[num] ¿Cuántos años tiene Daniel? => 19 || diecinueve (años)', '¿Dónde vive Daniel? => en Madrid', '[prof] ¿Dónde trabaja Daniel los fines de semana? => de camarero || (en un) bar'], ['Daniel es de Moscú. | false', 'Daniel habla tres idiomas. | true']),
  L('u1-nacionalidades', 1, 'В общежитии', `
A: ¿Quiénes son tus compañeros de piso?
B: Son Emma y Lukas. Emma es francesa, de Lyon, y Lukas es alemán.
A: ¿Y qué hacen?
B: Emma es traductora y Lukas es estudiante de medicina.
`, ['¿De dónde es Emma? => (Es) francesa || (Es) de Lyon', '[prof] ¿Qué es Emma? => (Es) traductora', '¿Qué estudia Lukas? => medicina'], ['Lukas es francés. | false']),

  // ---------- Юнит 2 ----------
  L('u2-porque', 2, 'Почему ты учишь испанский?', `
A: Sofía, ¿por qué estudias español?
B: Estudio español por mi trabajo. Trabajo en una agencia de viajes. Y también porque quiero viajar por Latinoamérica.
A: ¿Y qué quieres hacer en clase?
B: Quiero hablar mucho y practicar la pronunciación.
`, ['¿Dónde trabaja Sofía? => en una agencia de viajes', '¿Dónde quiere viajar Sofía? => por Latinoamérica || a Latinoamérica', '¿Qué quiere practicar en clase? => la pronunciación'], ['Sofía estudia español por su novio. | false', 'Sofía quiere hablar mucho en clase. | true']),
  L('u2-finde', 2, 'Планы на выходные', `
A: ¿Qué queréis hacer este fin de semana?
B: Yo quiero ir al cine y salir a cenar.
A: Pues yo quiero ir a la playa y leer un libro.
B: ¿Y el domingo? ¿Vamos a un museo?
A: ¡Vale!
`, ['¿Adónde quiere ir el chico (B)? => al cine', '¿Qué quiere leer la chica (A)? => un libro', '¿Adónde van el domingo? => a un museo'], ['Los dos quieren ir a la playa. | false']),
  L('u2-actividades', 2, 'Монолог: мои занятия', `
En mi tiempo libre hago muchas cosas. Escucho pódcasts en español, veo series y juego al fútbol con mis amigos. También hago fotos de los pueblos y las ciudades. Quiero aprender a tocar la guitarra.
`, ['¿A qué juega con sus amigos? => al fútbol', '¿Qué escucha en español? => pódcasts', '¿Qué quiere aprender? => a tocar la guitarra'], ['Hace fotos de la naturaleza. | false', 'Ve series. | true']),
  L('u2-intercambio', 2, 'Языковой обмен', `
A: Hola, ¿tú haces el intercambio de español y alemán?
B: Sí. Yo hablo alemán y quiero practicar español.
A: Perfecto. Yo comprendo un poco de alemán, pero no hablo bien.
B: ¿Quedamos los jueves en el bar de la universidad?
`, ['¿Qué idioma habla B? => alemán', '¿Qué día quedan? => los jueves || el jueves', '¿Dónde quedan? => en el bar de la universidad'], ['A habla muy bien alemán. | false']),

  // ---------- Юнит 3 ----------
  L('u3-pais', 3, 'Страна: Коста-Рика', `
Costa Rica está en Centroamérica. Es un país pequeño, pero muy bonito. Hay muchos parques naturales, volcanes y playas. El clima es tropical: hace calor y llueve mucho. La capital es San José.
`, ['¿Dónde está Costa Rica? => en Centroamérica', '¿Cómo es el clima? => tropical', '¿Cuál es la capital? => San José'], ['En Costa Rica no hay volcanes. | false', 'Costa Rica es un país pequeño. | true']),
  L('u3-tiempo', 3, 'Погода', `
A: ¿Qué tiempo hace en Moscú?
B: Hace mucho frío y nieva. Estamos a menos diez.
A: Aquí en Sevilla hace sol y calor. Estamos a veinticinco grados.
`, ['¿Qué tiempo hace en Moscú? => (Hace) (mucho) frío (y nieva) || nieva', '[num] ¿Cuántos grados hay en Sevilla? => 25 || veinticinco (grados)'], ['En Sevilla llueve. | false']),
  L('u3-mexico', 3, 'Мексика', `
México es un país muy grande. En México hay muchas ciudades bonitas y muchos lugares de interés turístico. La lengua oficial es el español, pero también hay lenguas indígenas. Un plato típico son los tacos.
`, ['¿Cuál es la lengua oficial de México? => el español || español', '¿Qué plato típico menciona? => los tacos || tacos'], ['México es un país pequeño. | false', 'En México hay lenguas indígenas. | true']),

  // ---------- Юнит 4 ----------
  L('u4-tienda', 4, 'В магазине одежды', `
A: Hola, buenos días. ¿Qué desea?
B: Quería una camiseta para mi hermano.
A: Tenemos estas. ¿De qué color?
B: Azul o negra. ¿Cuánto cuesta esta?
A: Quince euros.
B: Pues me llevo la azul.
`, ['¿Para quién es la camiseta? => para su hermano', '[num] ¿Cuánto cuesta la camiseta? => 15 (euros) || quince (euros)', '¿Qué camiseta compra? => la azul'], ['Compra la camiseta negra. | false']),
  L('u4-ropa', 4, 'Монолог: что я ношу', `
Normalmente llevo ropa cómoda: unos vaqueros, una camiseta y unas zapatillas deportivas. Para el trabajo llevo una camisa blanca y unos pantalones negros. En invierno tengo que llevar un abrigo y una bufanda porque hace mucho frío.
`, ['¿De qué color es la camisa para el trabajo? => blanca', '¿Qué lleva en invierno? => un abrigo y una bufanda || un abrigo || una bufanda'], ['Para el trabajo lleva vaqueros. | false', 'Prefiere la ropa cómoda. | true']),
  L('u4-precio', 4, 'Сколько стоит?', `
A: Perdone, ¿cuánto cuestan estos zapatos?
B: Ochenta y cinco euros.
A: Son un poco caros, ¿no? ¿Tiene algo más barato?
B: Sí, estos son de sesenta euros.
A: Vale, me llevo estos.
`, ['[num] ¿Cuánto cuestan los primeros zapatos? => 85 (euros) || ochenta y cinco (euros)', '[num] ¿Cuánto cuestan los zapatos baratos? => 60 (euros) || sesenta (euros)'], ['El cliente compra los zapatos caros. | false']),

  // ---------- Юнит 5 ----------
  L('u5-familia', 5, 'Монолог: моя семья', `
En mi familia somos cinco. Mi padre se llama Antonio y es profesor. Mi madre, Carmen, es enfermera. Tengo dos hermanas, Elena y Rosa. Elena está casada y tiene un hijo, Pablo. Pablo es mi sobrino y tiene tres años.
`, ['[prof] ¿Qué es el padre? => (Es) profesor', '[prof] ¿Qué es la madre? => (Es) enfermera', '¿Cómo se llama el sobrino? => Pablo', '[num] ¿Cuántos años tiene el sobrino? => 3 || tres (años)'], ['Rosa tiene un hijo. | false', 'En la familia son cinco. | true']),
  L('u5-descripcion', 5, 'Как он выглядит?', `
A: ¿Cómo es tu nuevo compañero de piso?
B: Es bastante alto y delgado. Tiene el pelo corto y rizado y los ojos verdes. Tiene barba.
A: ¿Y de carácter?
B: Es muy simpático, pero un poco tímido.
`, ['¿Cómo tiene el pelo? => corto y rizado || rizado y corto', '¿De qué color tiene los ojos? => verdes', '¿Cómo es de carácter? => (muy) simpático (pero un poco tímido)'], ['Tiene bigote. | false', 'Es un poco tímido. | true']),
  L('u5-gustos', 5, 'Музыкальные вкусы', `
A: ¿Qué música te gusta?
B: Me encanta el rock y me gusta bastante el jazz. ¿Y a ti?
A: A mí no me gusta nada el rock. Prefiero la música clásica.
B: ¿Y el flamenco?
A: Me encanta.
B: ¡A mí también!
`, ['¿Qué música le encanta a B? => el rock || rock', '¿Qué música prefiere A? => la música clásica || música clásica', '¿Qué música les gusta a los dos? => el flamenco || flamenco'], ['A los dos les gusta el rock. | false', 'A B le gusta bastante el jazz. | true']),
  L('u5-novio', 5, 'Новый парень', `
A: Tengo novio nuevo. Se llama Iván.
B: ¿Ah, sí? ¿Cómo es?
A: Es moreno, tiene el pelo largo y los ojos marrones. Es músico: toca la guitarra en un grupo de rock.
B: ¿Y es simpático?
A: Sí, es muy divertido.
`, ['[prof] ¿A qué se dedica Iván? => (Es) músico', '¿Qué instrumento toca? => la guitarra', '¿Cómo tiene los ojos? => marrones'], ['Iván tiene el pelo corto. | false', 'Iván es divertido. | true']),
  L('u5-cuñada', 5, 'Семья подруги', `
A: ¿Quién es la chica de la foto?
B: Es Laura, mi cuñada. Es la mujer de mi hermano Jorge. Y estos son sus hijos, los gemelos Leo y Hugo.
A: ¡Qué guapos! ¿Cuántos años tienen?
B: Tienen seis años.
`, ['¿Quién es Laura? => (Es) la mujer de su hermano || (su) cuñada', '¿Cómo se llaman los gemelos? => Leo y Hugo || Hugo y Leo', '[num] ¿Cuántos años tienen? => 6 || seis (años)'], ['Laura es la hermana de B. | false']),
  L('u5-posesivos', 5, 'Монолог: мои друзья', `
Mis amigos se llaman Marta y Óscar. Su casa está cerca de la mía. Nuestro bar favorito es pequeño, pero tiene música en vivo los viernes. A nosotros nos encantan los conciertos. A Óscar le gusta mucho el jazz, pero a Marta no le gusta nada.
`, ['¿Qué hay en el bar los viernes? => música en vivo', '¿A quién le gusta el jazz? => a Óscar || Óscar'], ['A Marta le gusta mucho el jazz. | false', 'El bar es pequeño. | true']),
  L('u5-hermanos', 5, 'Монолог: мои брат и сестра', `
Tengo dos hermanos. Mi hermano mayor se llama Pablo: es alto, delgado y tiene barba. Mi hermana pequeña, Sara, es rubia y lleva gafas. Nuestros padres viven en Sevilla, pero nosotros vivimos en Madrid.
`, ['¿Cómo se llama el hermano mayor? => (Se llama) Pablo', '¿Quién lleva gafas? => Sara || su hermana (pequeña)', '¿Dónde viven sus padres? => en Sevilla || Sevilla'], ['Pablo tiene barba. | true', 'Los padres viven en Madrid. | false']),
  L('u5-caracter', 5, 'Коллеги по работе', `
A: ¿Cómo es tu nueva compañera de trabajo?
B: Es muy simpática y trabajadora, pero un poco tímida.
A: ¿Y tu jefe?
B: Uf, es antipático y bastante serio. No habla con nadie.
`, ['¿Cómo es el jefe? => (es) antipático (y bastante serio) || (es) serio', '¿Con quién habla el jefe? => con nadie || nadie'], ['La compañera es un poco tímida. | true', 'El jefe es muy simpático. | false']),
  L('u5-musica2', 5, 'Что слушает твоя девушка?', `
A: ¿Qué música os gusta a vosotros?
B: A mí me encanta el reguetón, pero a mi novia no le gusta nada.
A: ¿Y qué le gusta a ella?
B: Le gustan los cantantes de pop. Y toca el piano.
`, ['¿Qué música le encanta a B? => el reguetón || reguetón', '¿Qué instrumento toca la novia? => el piano || piano'], ['A la novia le gusta mucho el reguetón. | false', 'A la novia le gustan los cantantes de pop. | true']),
  // ---------- Юнит 6 ----------
  L('u6-rutina', 6, 'Монолог: мой день', `
Normalmente me despierto a las siete menos cuarto, pero me levanto a las siete. Primero me ducho y después me visto. Luego desayuno un café con tostadas. Salgo de casa a las ocho y empiezo a trabajar a las nueve. Vuelvo a casa a las seis y media de la tarde.
`, ['[time] ¿A qué hora se despierta? => a las siete menos cuarto || 6:45 || 06:45', '[time] ¿A qué hora empieza a trabajar? => a las nueve || 9:00 || 09:00', '¿Qué hace primero? => se ducha || (primero) se ducha', '[time] ¿A qué hora vuelve a casa? => a las seis y media (de la tarde) || 18:30'], ['Se levanta a las seis. | false', 'Desayuna café con tostadas. | true']),
  L('u6-hora', 6, 'Который час?', `
A: Perdona, ¿tienes hora?
B: Sí, son las cinco y veinte.
A: ¡Uf! Mi tren sale a las cinco y media.
B: Pues tienes diez minutos.
`, ['[time] ¿Qué hora es? => (son) las cinco y veinte || 5:20 || 17:20', '[time] ¿A qué hora sale el tren? => a las cinco y media || 5:30 || 17:30'], ['El tren sale a las seis. | false']),
  L('u6-frecuencia', 6, 'Как часто?', `
A: ¿Haces deporte?
B: Sí, voy al gimnasio tres veces a la semana: los lunes, los miércoles y los viernes.
A: Yo no voy casi nunca. Pero los domingos siempre juego al tenis con mi padre.
`, ['[num] ¿Cuántas veces a la semana va B al gimnasio? => 3 || tres (veces)', '¿Qué hace A los domingos? => juega al tenis (con su padre)'], ['B va al gimnasio los martes. | false', 'A va casi nunca al gimnasio. | true']),
  L('u6-horario', 6, 'Расписание', `
La clase de español empieza a las diez menos cuarto y termina a las once y media. Los martes y los jueves tenemos clase de conversación por la tarde, a las cuatro y cuarto. El viernes no hay clase.
`, ['[time] ¿A qué hora empieza la clase de español? => a las diez menos cuarto || 9:45 || 09:45', '[time] ¿A qué hora termina? => a las once y media || 11:30', '¿Qué días hay clase de conversación? => los martes y los jueves || martes y jueves'], ['El viernes hay clase. | false']),
  L('u6-cita', 6, 'Встреча', `
A: ¿Quieres ir al cine el sábado?
B: El sábado no puedo, tengo que trabajar. ¿Y el domingo?
A: Vale. La película empieza a las ocho y diez de la tarde.
B: Perfecto. ¿Quedamos a las ocho menos cuarto en la puerta?
`, ['¿Qué día van al cine? => el domingo || domingo', '[time] ¿A qué hora empieza la película? => a las ocho y diez (de la tarde) || 20:10', '[time] ¿A qué hora quedan? => a las ocho menos cuarto || 19:45'], ['B trabaja el domingo. | false']),
  L('u6-fin', 6, 'Монолог: выходные', `
Los fines de semana me levanto tarde, a las diez o a las once. No hago la cama. Desayuno tranquilamente y luego hago deporte. Por la tarde salgo con mis amigos y por la noche ceno en un restaurante. Me acuesto a la una o a las dos.
`, ['¿Qué hace después de desayunar? => (hace) deporte', '¿Qué hace por la tarde? => sale con sus amigos', '¿Hace la cama? => no'], ['Se acuesta a las once. | false', 'Por la noche cena en un restaurante. | true']),
  L('u6-verbos', 6, 'Режим сна', `
A: ¿Cuántas horas duermes?
B: Duermo seis horas. Me acuesto muy tarde, a las doce y media, y me despierto a las seis y media.
A: ¡Es poco! Yo duermo ocho horas. Prefiero acostarme a las once.
`, ['[num] ¿Cuántas horas duerme B? => 6 || seis (horas)', '[time] ¿A qué hora se acuesta B? => a las doce y media || 0:30 || 00:30', '¿A qué hora prefiere acostarse A? => a las once || 23:00'], ['A duerme seis horas. | false']),
  L('u6-restaurante', 6, 'В ресторане', `
A: ¿Qué pides normalmente aquí?
B: Siempre pido la paella. Aquí sirven una paella muy buena.
A: Yo prefiero el pescado. ¿A qué hora cierran?
B: A medianoche.
`, ['¿Qué pide B siempre? => la paella || paella', '¿Qué prefiere A? => el pescado || pescado', '[time] ¿A qué hora cierran? => a medianoche || a la medianoche || 0:00 || 00:00 || a las doce (de la noche)'], ['A prefiere la paella. | false']),
  L('u6-telefono', 6, 'Звонок маме', `
A: Hola, mamá. ¿Qué haces?
B: Hola, hija. Estoy en casa. Los martes por la mañana no trabajo. ¿Y tú?
A: Salgo de la universidad a la una y voy a comer con unos amigos.
B: ¿Vienes a cenar esta noche?
A: Sí, a las nueve.
`, ['¿Qué día de la semana es? => (el) martes', '[time] ¿A qué hora sale de la universidad la hija? => a la una || 13:00 || 1:00', '[time] ¿A qué hora va a cenar con su madre? => a las nueve || 21:00'], ['La madre trabaja los martes por la mañana. | false']),
  L('u6-semana', 6, 'Монолог: моя неделя', `
Mi semana es muy organizada. Los lunes y los miércoles voy a clase de inglés. Los jueves por la tarde nado en la piscina. Nunca trabajo los sábados, y los domingos siempre como con mis abuelos. A veces voy al cine el viernes por la noche.
`, ['¿Qué días va a clase de inglés? => los lunes y los miércoles || lunes y miércoles', '¿Con quién come los domingos? => con sus abuelos || con los abuelos', '¿Qué hace a veces el viernes por la noche? => va al cine'], ['Trabaja los sábados. | false', 'Los jueves nada en la piscina. | true']),
  L('u6-biblioteca', 6, 'Часы работы библиотеки', `
A: Perdone, ¿a qué hora abre la biblioteca?
B: Abre a las ocho y media de la mañana y cierra a las nueve de la noche.
A: ¿Y los sábados?
B: Los sábados cierra a las dos y cuarto. Los domingos está cerrada.
`, ['[time] ¿A qué hora abre la biblioteca? => a las ocho y media (de la mañana) || 8:30 || 08:30', '[time] ¿A qué hora cierra los sábados? => a las dos y cuarto (de la tarde) || 14:15 || 2:15'], ['La biblioteca abre los domingos. | false', 'Normalmente cierra a las nueve de la noche. | true']),
  L('u6-manana', 6, 'Монолог: наше утро', `
Por la mañana mi hermana y yo nos levantamos a las siete y diez. Primero ella se ducha y yo preparo el desayuno. Después desayunamos juntos. Antes de salir, nos lavamos los dientes. Luego vamos a la universidad en autobús.
`, ['[time] ¿A qué hora se levantan? => a las siete y diez || 7:10 || 07:10', '¿Qué hace la hermana primero? => se ducha', '¿Cómo van a la universidad? => en autobús'], ['Se lavan los dientes antes de salir. | true', 'Van a la universidad en metro. | false']),
  L('u6-fiesta', 6, 'Приглашение на вечеринку', `
A: ¿Vienes a la fiesta de Ana el viernes?
B: No puedo. El sábado tengo que trabajar y quiero dormir bien.
A: ¡Qué pena! ¿Y qué haces el domingo?
B: El domingo juego al fútbol y por la tarde vuelvo a casa de mis padres.
`, ['¿Por qué no va B a la fiesta? => (porque) tiene que trabajar (el sábado) || (porque) quiere dormir (bien)', '¿A qué juega B el domingo? => al fútbol || fútbol'], ['La fiesta es el sábado. | false', 'B juega al fútbol el domingo. | true']),
];

// ---------- Задания из текстов ----------
import { Rng } from '../lib/random';
import type { Task } from '../lib/types';

const STOP = new Set('el la los las un una unos unas de del al a y o en con por para que es son me te se le nos os les mi tu su no sí si pero muy más yo tú él ella'.split(' '));

export const fullText = (l: Listening) => l.lines.map((x) => x.text).join(' ');

/** Пропуски: в каждой реплике (до 6 штук всего) убираем одно значимое слово. */
export function gapTask(l: Listening, seed: number): Task {
  const rng = new Rng(seed);
  const lines = l.lines.map((x) => x.text);
  const cand: { li: number; wi: number }[] = [];
  lines.forEach((t, li) =>
    t.split(' ').forEach((w, wi) => {
      const core = w.replace(/^[¿¡«]+|[.,!?;:»…]+$/g, '');
      if (/^[a-záéíóúñü]{4,}$/i.test(core) && !STOP.has(core.toLowerCase())) cand.push({ li, wi });
    }),
  );
  const picked = new Set(rng.shuffle(cand).slice(0, 6).map((c) => `${c.li}:${c.wi}`));
  const items = lines.flatMap((t, li) =>
    ![...picked].some((k) => k.startsWith(`${li}:`)) ? [] : parseItem(
      (l.lines[li].sp ? `${l.lines[li].sp}: ` : '') +
        t
          .split(' ')
          .map((w, wi) => {
            if (!picked.has(`${li}:${wi}`)) return w;
            const m = /^([¿¡«]*)(.*?)([.,!?;:»…]*)$/.exec(w)!;
            return `${m[1]}[${m[2]}]${m[3]}`;
          })
          .join(' '),
    ),
  );
  return { id: `au2-${l.id}`, type: 'au2', unit: l.unit, items };
}

export const questionsTask = (l: Listening): Task => ({ id: `au3-${l.id}`, type: 'au3', unit: l.unit, items: l.questions.map((q) => ({ ...q, blanks: q.blanks.map((b) => ({ ...b, full: true })) })) });

export const tfTask = (l: Listening): Task => ({
  id: `au4-${l.id}`,
  type: 'au4',
  unit: l.unit,
  items: l.tf.map((t) => parseItem(`${t.s} — [${t.v ? 'verdadero' : 'falso'} :: verdadero/falso]`)),
});

export const listeningFor = (units: readonly UnitId[]) => LISTENING.filter((l) => units.includes(l.unit));

/** Свободно лицензированные записи носителей — только ссылки, ничего не скачиваем. */
export const LIVE_RECORDINGS = [
  {
    title: 'Lingua Libre: произношение испанских слов (≈19 000 записей)',
    url: 'https://commons.wikimedia.org/wiki/Category:Lingua_Libre_pronunciation-spa',
    author: 'Участники Lingua Libre; имя диктора — в названии и на странице каждого файла',
    license: 'Обычно CC0 / CC BY-SA — точная лицензия на странице файла',
  },
  {
    title: 'Пример: «a» (Lingua Libre)',
    url: 'https://commons.wikimedia.org/wiki/File:LL-Q1321_(spa)-Rodrigo5260-a.wav',
    author: 'Rodrigo5260',
    license: 'CC0 1.0',
  },
  {
    title: 'Wikimedia Commons: Spanish pronunciation',
    url: 'https://commons.wikimedia.org/wiki/Category:Spanish_pronunciation',
    author: 'Разные авторы — указаны на странице файла',
    license: 'Свободные лицензии (CC0, CC BY, CC BY-SA) — см. страницу файла',
  },
  {
    title: 'Пример: «a» в латиноамериканском испанском',
    url: 'https://commons.wikimedia.org/wiki/File:Es-am-lat-a.ogg',
    author: 'Andrés Samael Cortina Ramírez',
    license: 'CC0 1.0',
  },
];

/** Темы контрольной (юниты 5–6) и тексты, где они звучат. */
export interface KrListeningTopic {
  id: string;
  title: string;
  /** На что обращать внимание при прослушивании. */
  focus: string;
  texts: string[];
}

export const KR_LISTENING_TOPICS: KrListeningTopic[] = [
  { id: 'look', title: 'Внешность и характер', focus: 'pelo, ojos, alto / bajo, barba, gafas; simpático, tímido, serio…', texts: ['u5-descripcion', 'u5-novio', 'u5-caracter', 'u5-hermanos'] },
  { id: 'family', title: 'Семья и притяжательные', focus: 'hermano, cuñada, sobrino, gemelos; mi / su / nuestro', texts: ['u5-familia', 'u5-cuñada', 'u5-hermanos', 'u5-posesivos'] },
  { id: 'music', title: 'Музыка, gustar / encantar', focus: 'a mí me gusta, a ella le encanta, no… nada; инструменты', texts: ['u5-gustos', 'u5-musica2', 'u5-posesivos', 'u5-novio'] },
  { id: 'days', title: 'Дни недели и частотность', focus: 'los lunes, el domingo; siempre, a veces, nunca, tres veces a la semana', texts: ['u6-frecuencia', 'u6-semana', 'u6-telefono', 'u6-cita'] },
  { id: 'time', title: 'Время', focus: 'y cuarto, y media, menos cuarto; de la mañana / tarde / noche', texts: ['u6-hora', 'u6-horario', 'u6-biblioteca', 'u6-cita', 'u6-verbos'] },
  { id: 'routine', title: 'Распорядок дня и коннекторы', focus: 'me levanto, me ducho; primero, después, luego, antes de', texts: ['u6-rutina', 'u6-manana', 'u6-fin'] },
  { id: 'irr', title: 'Неправильные глаголы', focus: 'duermo, juego, vuelvo, quiero, puedo, pido, salgo, hago', texts: ['u6-verbos', 'u6-restaurante', 'u6-fiesta', 'u6-fin'] },
];

export const topicTexts = (t: KrListeningTopic) => t.texts.map((id) => LISTENING.find((l) => l.id === id)!).filter(Boolean);
