import { parseWords } from '../words';
import { numberToWords } from '../../gen/numbers';

const NUMS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 26, 30, 31, 40, 50, 60, 70, 80, 90, 100]
  .map((n) => `${numberToWords(n)} = ${n}`)
  .join('\n');

export const WORDS_U1 = parseWords(
  1,
  `
# Приветствия
buenos días = доброе утро, добрый день
buenas tardes = добрый день, добрый вечер
buenas noches = добрый вечер, спокойной ночи
¡hola! || hola = привет
hola, ¿qué tal? || qué tal || ¿qué tal? = привет, как дела?, как дела
hola, ¿cómo estás? || cómo estás || ¿cómo estás? = привет, как ты?, как ты
¡adiós! || adiós = пока, до свидания
¡hasta luego! || hasta luego = до скорого, пока, до встречи
# Числа
${NUMS}
# Профессии
el científico / la científica || el científico || la científica = учёный
el cocinero / la cocinera || el cocinero || la cocinera = повар
el / la estudiante || el estudiante || la estudiante = студент, студентка
el diseñador / la diseñadora de moda || el diseñador de moda || la diseñadora de moda = модельер, дизайнер одежды
el / la periodista || el periodista || la periodista = журналист
el profesor / la profesora || el profesor || la profesora = преподаватель, учитель
el traductor / la traductora || el traductor || la traductora = переводчик
el enfermero / la enfermera || el enfermero || la enfermera = медбрат, медсестра
el camarero / la camarera || el camarero || la camarera = официант, официантка
el secretario / la secretaria || el secretario || la secretaria = секретарь
el / la deportista || el deportista || la deportista = спортсмен, спортсменка
el / la comercial || el comercial || la comercial = торговый представитель, менеджер по продажам
el juez / la jueza || el juez || la jueza = судья
el / la policía || el policía || la policía = полицейский
el / la chófer || el chófer || la chófer = водитель
# Места работы
una universidad = университет
un gimnasio = спортзал
un laboratorio = лаборатория
un hospital = больница
un periódico = газета
un bar = бар
un restaurante = ресторан
un taller = мастерская
un banco = банк
una empresa = компания, фирма
un despacho = кабинет, контора, офис
una agencia de viajes = туристическое агентство, турагентство
una tienda = магазин
un supermercado = супермаркет
una escuela = школа
# Личные данные
el nombre = имя
el apellido = фамилия
la edad = возраст
el móvil = мобильный, мобильный телефон
el correo electrónico = электронная почта, имейл
el número de teléfono = номер телефона
# Национальности
italiano / italiana || italiano || italiana = итальянец, итальянка, итальянский
brasileño / brasileña || brasileño || brasileña = бразилец, бразильянка
argentino / argentina || argentino || argentina = аргентинец, аргентинка
alemán / alemana || alemán || alemana = немец, немка, немецкий
inglés / inglesa || inglés || inglesa = англичанин, англичанка, английский
francés / francesa || francés || francesa = француз, француженка, французский
portugués / portuguesa || portugués || portuguesa = португалец, португалка
español / española || español || española = испанец, испанка, испанский
ruso / rusa || ruso || rusa = русский, русская
belga = бельгиец, бельгийка
marroquí = марокканец, марокканка
estadounidense = американец, американка (из США)
canadiense = канадец, канадка
`,
);

export const WORDS_U2 = parseWords(
  2,
  `
# Культура
la historia = история
la comida = еда, кухня
la música = музыка
la literatura = литература
la naturaleza = природа
los pueblos y las ciudades = сёла и города
el arte = искусство
el cine = кино, кинотеатр
la vida nocturna = ночная жизнь
# Досуг
ir a un concierto = пойти на концерт
ir a un museo = пойти в музей
ir a una exposición = пойти на выставку
ir a la playa = пойти на пляж
ir al cine = пойти в кино
ir al teatro = пойти в театр
ir de compras = ходить по магазинам
ir de excursión = пойти в поход, поехать на экскурсию
salir a cenar = пойти поужинать (вне дома)
salir de noche = гулять вечером, тусоваться
salir con amigos = гулять с друзьями
hacer fotos = фотографировать
hacer un intercambio = заниматься языковым обменом
ver la televisión = смотреть телевизор
ver una serie = смотреть сериал
ver una película = смотреть фильм
escuchar la radio = слушать радио
escuchar un pódcast = слушать подкаст
leer el periódico = читать газету
leer una revista = читать журнал
leer un libro = читать книгу
escribir un mensaje = писать сообщение
escribir un diario = вести дневник
hablar con nativos = говорить с носителями
visitar lugares históricos = посещать исторические места
practicar la pronunciación = тренировать произношение
jugar a videojuegos = играть в видеоигры
jugar al fútbol = играть в футбол
jugar al tenis = играть в теннис
aprender idiomas = учить языки
aprender a tocar la guitarra = учиться играть на гитаре
# Языки
el inglés = английский язык, английский
el francés = французский язык, французский
el alemán = немецкий язык, немецкий
el chino = китайский язык, китайский
el ruso = русский язык, русский
el árabe = арабский язык, арабский
el italiano = итальянский язык, итальянский
el español = испанский язык, испанский
# Слова-исключения
la mano = рука, кисть руки
la foto = фото, фотография
la moto = мотоцикл
el idioma = язык
el pijama = пижама
el sofá = диван
el clima = климат
el sistema = система
la gente = люди
# Глаголы
hablar = говорить
comprender = понимать
escribir = писать
hacer = делать
querer = хотеть
viajar = путешествовать
vivir = жить
estudiar = учиться, изучать
trabajar = работать
`,
);

export const WORDS_U3 = parseWords(
  3,
  `
# Погода и климат
hace calor = жарко
hace frío = холодно
hace viento = ветрено, дует ветер
llueve = идёт дождь
nieva = идёт снег
está nublado = облачно, пасмурно
hay nubes = облачно, есть облака
el clima = климат
templado = умеренный
tropical = тропический
seco = сухой
húmedo = влажный
cálido = тёплый, жаркий
árido = засушливый
# Данные о стране
la capital = столица
la lengua oficial = официальный язык, государственный язык
la moneda = валюта, монета
la población = население
el plato típico = типичное блюдо, национальное блюдо
el lugar de interés turístico = достопримечательность
# Стороны света
el norte = север
el sur = юг
el este = восток
el oeste = запад
# Времена года
el invierno = зима
la primavera = весна
el verano = лето
el otoño = осень
# География
el volcán = вулкан
la montaña = гора
la cordillera = горный хребет, горная цепь
el desierto = пустыня
el río = река
el lago = озеро
la selva = джунгли, сельва, тропический лес
el bosque = лес
la costa = побережье, берег
la península = полуостров
la isla = остров
la catarata = водопад
el océano = океан
# Грамматика
hay = есть, имеется
estar = находиться
mucho = много
muy = очень
`,
);

export const WORDS_U4 = parseWords(
  4,
  `
# Цвета
blanco / blanca || blanco || blanca = белый
amarillo / amarilla || amarillo || amarilla = жёлтый
rojo / roja || rojo || roja = красный
negro / negra || negro || negra = чёрный
naranja = оранжевый
rosa = розовый
lila = сиреневый
verde = зелёный
azul = синий, голубой
gris = серый
marrón = коричневый
beis = бежевый
# Одежда
un jersey = свитер
un bolso = сумка
unos vaqueros = джинсы
unas zapatillas deportivas = кроссовки
una camiseta = футболка
una pulsera = браслет
unos pantalones = брюки
unos zapatos = туфли, ботинки
un vestido = платье
una bufanda = шарф
un gorro = шапка
una camisa = рубашка
una falda = юбка
un abrigo = пальто
unas botas = сапоги, ботинки
unas sandalias = сандалии, босоножки
unas gafas = очки
una chaqueta = куртка, пиджак
un cinturón = ремень, пояс
# Описание одежды
caro / cara || caro || cara = дорогой
barato / barata || barato || barata = дешёвый
bonito / bonita || bonito || bonita = красивый
elegante = элегантный
informal = неформальный, повседневный
cómodo / cómoda || cómodo || cómoda = удобный
de manga corta = с коротким рукавом
de manga larga = с длинным рукавом
de rayas = в полоску
de cuadros = в клетку
# Числа
cien = сто
ciento uno = сто один
doscientos = двести
quinientos = пятьсот
setecientos = семьсот
novecientos = девятьсот
mil = тысяча
dos mil = две тысячи
un millón = миллион
# Глаголы и выражения
llevar = носить, нести
llevarse = брать, покупать (выбрать)
tener que = быть должным, нужно
preferir = предпочитать
ir = идти, ехать
¿cuánto cuesta? || cuánto cuesta = сколько стоит?
¿cuánto cuestan? || cuánto cuestan = сколько стоят?
este / esta / estos / estas || este || esta = этот, эта, эти
`,
);
