/**
 * Свободное письмо: чек-лист обязательных конструкций (регулярки с учётом форм), поиск типичных ошибок,
 * счётчик предложений. Это НЕ полная проверка грамматики — после неё показываем образец и даём «засчитать себе».
 */
import type { UnitId } from '../lib/types';

export interface WritingCheck {
  id: string;
  label: string;
  re: RegExp;
  /** Сколько разных совпадений нужно (по умолчанию 1). */
  min?: number;
}

export interface WritingPrompt {
  id: string;
  unit: UnitId;
  title: string;
  task: string;
  minSentences: number;
  checks: WritingCheck[];
  sample: string;
}

const W = '[a-záéíóúñü]';
const ADJ_LOOK = '(alt|baj|guap|fe|delgad|gord|moren|rubi|castañ|calv)(o|a|os|as)';
const ADJ_CHAR = `(?:(divertid|aburrid|abiert|cerrad|seri|simpátic|tímid)(o|a|os|as)|(inteligente|alegre|agradable|sociable|interesante)s?)`;
const FREQ = '(siempre|casi siempre|todos los|todas las|normalmente|a menudo|a veces|casi nunca|nunca|veces a la|veces al|una vez a la|una vez al|los (lunes|martes|miércoles|jueves|viernes|sábados|domingos))';
const FAMILY = '(padre|madre|padres|hermano|hermana|hermanos|hermanas|abuelo|abuela|abuelos|tío|tía|tíos|primo|prima|primos|primas|sobrino|sobrina|hijo|hija|hijos|hijas|marido|mujer|nieto|nieta|suegro|suegra|cuñado|cuñada|novio|novia|pareja|gemelos|mellizos)';

export const WRITING: WritingPrompt[] = [
  {
    id: 'personaje',
    unit: 5,
    title: 'Опиши вымышленного персонажа',
    task: 'Опишите вымышленного персонажа: 3 предложения. Используйте ser + прилагательное, tener el pelo / los ojos и хотя бы одно слово о характере. Не описывайте одногруппников без их согласия.',
    minSentences: 3,
    checks: [
      { id: 'ser', label: 'ser + прилагательное внешности (es alto, es muy rubia…)', re: new RegExp(`\\b(es|son|soy|eres)\\s+(muy\\s+|bastante\\s+|un poco\\s+)?(un chico\\s+|una chica\\s+|un hombre\\s+|una mujer\\s+|una persona\\s+)?(${ADJ_LOOK}|normal(es)?)\\b`) },
      { id: 'tener', label: 'tener el pelo … / tener los ojos …', re: /\b(tiene|tienen|tengo|tienes)\s+(el pelo|los ojos)\s+\S+/ },
      { id: 'char', label: 'черта характера (simpático, tímida, inteligente…)', re: new RegExp(`\\b${ADJ_CHAR}\\b`) },
    ],
    sample: 'Mi personaje se llama Leo. Es bastante alto y un poco gordo. Tiene el pelo corto y rizado y los ojos verdes. Es muy simpático, pero parece un poco tímido.',
  },
  {
    id: 'manana',
    unit: 6,
    title: 'Моё обычное утро',
    task: 'Напишите 4 предложения о своём обычном утре. Используйте primero, después, luego, один оборот antes de / después de + инфинитив и одно выражение частотности.',
    minSentences: 4,
    checks: [
      { id: 'primero', label: 'primero', re: /\bprimero\b/ },
      { id: 'despues', label: 'después (как «потом»)', re: /\bdespués\b(?!\s+de\b)/ },
      { id: 'luego', label: 'luego', re: /\bluego\b/ },
      { id: 'antesde', label: `antes de / después de + инфинитив`, re: new RegExp(`\\b(antes|después) de ${W}+(ar|er|ir)(me|te|se|nos|os)?\\b`) },
      { id: 'freq', label: 'выражение частотности (siempre, a veces, los lunes…)', re: new RegExp(`\\b${FREQ}\\b`) },
      { id: 'refl', label: 'возвратный глагол с местоимением (me levanto, me ducho…)', re: /\b(me|te|se|nos|os)\s+(levant|duch|vist|despiert|acuest|lav)\w*/ },
    ],
    sample: 'Normalmente me despierto a las siete. Primero me levanto y hago la cama. Después me ducho y me visto. Luego desayuno café con tostadas y siempre me lavo los dientes antes de salir de casa.',
  },
  {
    id: 'musica',
    unit: 5,
    title: 'Мои музыкальные вкусы',
    task: 'Напишите 3–4 предложения о своих музыкальных вкусах. Используйте gustar / encantar с местоимением, отрицание или реакцию (no me gusta… ni…, a mí también / tampoco) и названия жанров.',
    minSentences: 3,
    checks: [
      { id: 'gustar', label: 'gustar / encantar с местоимением (me gusta, me encantan…)', re: /\b(me|te|le|nos|os|les)\s+(gusta|gustan|encanta|encantan)\b/ },
      { id: 'neg', label: 'отрицание или реакция (no me gusta, ni, también, tampoco)', re: /\b(no (me|te|le|nos|os|les) (gusta|gustan)|ni|también|tampoco)\b/ },
      { id: 'genre', label: 'жанр с артиклем (el jazz, la música clásica…)', re: /\b(el|la) (pop|rock|salsa|jazz|flamenco|música (clásica|electrónica))\b/ },
    ],
    sample: 'Me encanta la música. Me gusta mucho el rock y me encantan los conciertos en vivo. No me gusta nada el reguetón ni la música electrónica. Mi grupo favorito es Vetusta Morla.',
  },
  {
    id: 'familia',
    unit: 5,
    title: 'Моя семья',
    task: 'Напишите 3–4 предложения о своей (или вымышленной) семье. Используйте притяжательные (mi, mis, nuestro…), минимум два слова родства и описание с ser / tener.',
    minSentences: 3,
    checks: [
      { id: 'poss', label: 'притяжательное (mi / mis / nuestro…)', re: /\b(mi|mis|tu|tus|su|sus|nuestro|nuestra|nuestros|nuestras)\b/ },
      { id: 'fam', label: 'минимум два разных слова родства', re: new RegExp(`\\b${FAMILY}\\b`, 'g'), min: 2 },
      { id: 'desc', label: 'описание: es / son / tiene / tienen', re: /\b(es|son|tiene|tienen)\b/ },
    ],
    sample: 'En mi familia somos cuatro. Mi padre se llama Pablo y es bastante alto. Mi madre tiene el pelo largo y rizado. Tengo un hermano, Dani: es muy divertido y le encanta el fútbol.',
  },
  {
    id: 'presentate',
    unit: 1,
    title: 'Представься',
    task: 'Напишите 3–4 предложения о себе: имя (llamarse), откуда вы (ser de), возраст (tener … años), профессия или учёба.',
    minSentences: 3,
    checks: [
      { id: 'llamarse', label: 'me llamo … / se llama …', re: /\b(me|se|te) llam(o|a|as)\b/ },
      { id: 'serde', label: 'soy de … / es de …', re: /\b(soy|es|eres) de\s+\S+/ },
      { id: 'anos', label: 'tengo … años', re: /\b(tengo|tiene|tienes)\s+\S+(\s+\S+){0,2}\s+años\b/ },
      { id: 'prof', label: 'профессия: soy estudiante / trabajo en … / trabajo de …', re: /\b(soy|es)\s+(estudiante|profesora?|cocinera?|camarera?|periodista|enfermera?|traductora?|secretaria?|deportista|científica?|comercial|médica?)\b|\btrabaj(o|a) (en|de|como)\b/ },
    ],
    sample: 'Hola, me llamo Daniel. Soy de Moscú, soy ruso. Tengo diecinueve años. Soy estudiante y trabajo de camarero en un bar.',
  },
  {
    id: 'porque',
    unit: 2,
    title: 'Почему я учу испанский',
    task: 'Напишите 3 предложения: почему вы учите испанский и что хотите делать. Используйте querer + инфинитив, porque и para / por.',
    minSentences: 3,
    checks: [
      { id: 'querer', label: 'querer + инфинитив (quiero viajar…)', re: /\b(quiero|quieres|quiere|queremos|queréis|quieren)\s+[a-záéíóúñ]+(ar|er|ir)\b/ },
      { id: 'porque', label: 'porque + глагол', re: /\bporque\s+\S+/ },
      { id: 'para', label: 'para + инфинитив или por + существительное', re: /\bpara\s+[a-záéíóúñ]+(ar|er|ir)\b|\bpor\s+(mi|tu|su|el|la|los|las)\b/ },
    ],
    sample: 'Estudio español porque me gusta la cultura latina. También lo estudio por mi trabajo. Quiero viajar por Latinoamérica y quiero hablar con hispanohablantes.',
  },
  {
    id: 'pais',
    unit: 3,
    title: 'Опиши страну',
    task: 'Напишите 3–4 предложения о стране или регионе: hay, estar (где находится), ser + прилагательное, климат.',
    minSentences: 3,
    checks: [
      { id: 'hay', label: 'hay (+ un / muchos / mucha…)', re: /\bhay\b/ },
      { id: 'estar', label: 'está / están en …', re: /\b(está|están)\s+en\b/ },
      { id: 'clima', label: 'климат или погода (el clima es…, hace calor…)', re: /\b(el clima es|hace (calor|frío|viento|sol)|llueve|nieva)\b/ },
    ],
    sample: 'Cuba es una isla muy bonita. Está en el mar Caribe. El clima es tropical y en verano hace mucho calor. En Cuba hay muchas playas y la capital es La Habana.',
  },
  {
    id: 'ropa',
    unit: 4,
    title: 'Что я ношу',
    task: 'Напишите 3 предложения о своей одежде: что вы обычно носите (llevar), цвета с согласованием, какую вещь предпочитаете.',
    minSentences: 3,
    checks: [
      { id: 'llevar', label: 'llevar (llevo / lleva…)', re: /\b(llevo|llevas|lleva|llevamos|lleváis|llevan)\b/ },
      { id: 'color', label: 'цвет (rojo, azules, negra…)', re: /\b(blanc|amarill|roj|negr)(o|a|os|as)\b|\b(naranja|rosa|lila|verde|azul|gris|marrón|beis|verdes|azules|grises|marrones)\b/ },
      { id: 'pref', label: 'prefiero / me gusta(n) / me encanta(n)', re: /\b(prefiero|prefieres|prefiere|me gusta|me gustan|me encanta|me encantan)\b/ },
    ],
    sample: 'Normalmente llevo vaqueros y una camiseta blanca. En invierno llevo un abrigo negro y unas botas marrones. Prefiero la ropa cómoda y me encantan las zapatillas deportivas.',
  },
];

export interface FoundError {
  match: string;
  msg: string;
}

/** Типичные ошибки (как в типе 11). Ищем в тексте в нижнем регистре. */
export const COMMON_ERRORS: { re: RegExp; msg: string }[] = [
  { re: /\btiene(n)? (su|sus|mi|mis) (pelo|ojos)\b/g, msg: 'Не «tiene su pelo», а «tiene el pelo / los ojos».' },
  { re: /\b(es|son) (pelo|ojos)\b/g, msg: 'Волосы и глаза — с tener: «tiene el pelo…».' },
  { re: /\btiene(n)? (pelo|ojos)\b/g, msg: 'Нужен артикль: «tiene el pelo…», «tiene los ojos…».' },
  { re: /\bencanta(n)? (mucho|bastante|muy)\b/g, msg: 'encantar не сочетается с mucho / bastante.' },
  { re: /\b(me|te|le|nos|os|les) gusta(n)? (cine|rock|pop|jazz|salsa|flamenco|música|fútbol|tenis|deporte|gatos|perros|películas|canciones|conciertos)\b/g, msg: 'После gustar нужен артикль: «me gusta el cine».' },
  { re: /\b(el|la|los|las) (mi|tu|su|mis|tus|sus)\b/g, msg: 'Перед притяжательным артикль не ставится: «mi primo», не «el mi primo».' },
  { re: /\bun poco (guap|alt|simpátic|inteligent|divertid|agradabl|sociabl|interesant|alegr)\w*/g, msg: '«un poco» — только с «негативными» прилагательными (un poco tímido / gordo).' },
  { re: /\bmi (padres|hermanos|hermanas|abuelos|amigos|amigas|primos|primas|hijos|hijas|tíos)\b/g, msg: 'Мн. ч. → mis: «mis padres».' },
  { re: /\bmis (padre|madre|hermano|hermana|abuelo|abuela|amigo|amiga|primo|prima|hijo|hija|tío|tía)\b/g, msg: 'Ед. ч. → mi: «mi padre».' },
  { re: /\bson la una\b/g, msg: '1 час — «es la una».' },
  { re: /\bes las (dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/g, msg: 'Кроме часа — «son las…».' },
  { re: /\ba la (dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/g, msg: '«a las dos», а не «a la dos».' },
  { re: /\b(antes|después) de (desayuno|comida|cena|ducha)\b/g, msg: 'antes de / después de + инфинитив: «antes de desayunar».' },
  { re: /\byo (levanto|ducho|visto|acuesto|despierto|lavo)\b/g, msg: 'Возвратный глагол: «yo me levanto».' },
  { re: /\b(dormo|volvo|podo|salo|haco|pono|teno|empezo|quero|vesto|pedo|acosto)\b/g, msg: 'Неправильная форма: duermo, vuelvo, puedo, salgo, hago, pongo, tengo, empiezo, quiero, (me) visto, pido, (me) acuesto.' },
  { re: /\bnunca no\b/g, msg: '«nunca» перед глаголом — без «no»: «nunca bebo café».' },
  { re: /\ba mi me\b/g, msg: '«A mí me…» — mí с ударением.' },
  { re: /\btu eres\b/g, msg: '«Tú eres» — местоимение tú с ударением.' },
  { re: /\bme encantan? mucho\b/g, msg: 'encantar без mucho.' },
];

export function countSentences(text: string): number {
  return text
    .split(/[.!?…]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).filter(Boolean).length >= 2).length;
}

export interface WritingReport {
  sentences: number;
  enough: boolean;
  checks: { id: string; label: string; ok: boolean; found?: string }[];
  errors: FoundError[];
}

export function analyzeWriting(prompt: WritingPrompt, raw: string): WritingReport {
  // промпт мог прийти из localStorage (RegExp там теряется) — берём живой по id
  const p = WRITING.find((w) => w.id === prompt.id) ?? prompt;
  const text = raw.toLowerCase().normalize('NFC').replace(/[¿¡]/g, ' ');
  const sentences = countSentences(raw);
  const checks = p.checks.map((c) => {
    if (c.min && c.min > 1) {
      const all = [...text.matchAll(new RegExp(c.re.source, 'g'))].map((m) => m[0]);
      const uniq = [...new Set(all)];
      return { id: c.id, label: c.label, ok: uniq.length >= c.min, found: uniq.join(', ') || undefined };
    }
    const m = c.re.exec(text);
    return { id: c.id, label: c.label, ok: !!m, found: m?.[0] };
  });
  const errors: FoundError[] = [];
  for (const e of COMMON_ERRORS) for (const m of text.matchAll(new RegExp(e.re.source, 'g'))) errors.push({ match: m[0], msg: e.msg });
  return { sentences, enough: sentences >= p.minSentences, checks, errors };
}

export const writingFor = (units: readonly UnitId[]) => WRITING.filter((w) => units.includes(w.unit));
