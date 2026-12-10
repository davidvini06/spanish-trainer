/**
 * Компактная запись заданий.
 *
 * Строка с пропусками:  "A mis padres no [les] [gusta] el rock. (gustar) // объяснение"
 *   [a|b]            — пропуск, допустимы a или b (первый — эталон)
 *   [mí :: mi/mí]    — пропуск с выбором из кнопок mi / mí
 * Строка с целой фразой: "Me encanta mucho bailar. => Me encanta bailar. || Me gusta mucho bailar. // объяснение"
 *
 * В вариантах ответа:  (слово) — необязательно,  {a|b} — любой из вариантов. Можно вкладывать.
 */
import type { Blank, Item } from './types';

type Node = { t: 'text'; v: string } | { t: 'opt'; v: Node[] } | { t: 'alt'; v: Node[][] };

function parseSeq(s: string, pos: { i: number }, stop: string): Node[] {
  const out: Node[] = [];
  let buf = '';
  const flush = () => {
    if (buf) out.push({ t: 'text', v: buf });
    buf = '';
  };
  while (pos.i < s.length) {
    const c = s[pos.i];
    if (stop.includes(c)) break;
    pos.i++;
    if (c === '(') {
      flush();
      const inner = parseSeq(s, pos, ')');
      pos.i++; // ')'
      out.push({ t: 'opt', v: inner });
    } else if (c === '{') {
      flush();
      const alts: Node[][] = [];
      for (;;) {
        alts.push(parseSeq(s, pos, '|}'));
        const ch = s[pos.i++];
        if (ch !== '|') break;
      }
      out.push({ t: 'alt', v: alts });
    } else buf += c;
  }
  flush();
  return out;
}

function gen(nodes: Node[]): string[] {
  let acc = [''];
  for (const n of nodes) {
    let parts: string[];
    if (n.t === 'text') parts = [n.v];
    else if (n.t === 'opt') parts = [...gen(n.v), ''];
    else parts = n.v.flatMap(gen);
    const next: string[] = [];
    for (const a of acc) for (const p of parts) next.push(a + p);
    acc = next;
    if (acc.length > 5000) throw new Error('Слишком много вариантов');
  }
  return acc;
}

const tidy = (s: string) => s.replace(/\s+/g, ' ').replace(/\s+([.,!?])/g, '$1').replace(/^\s+|\s+$/g, '');

/** Раскрывает шаблон ответа в список строк (без дубликатов, порядок: эталон первым). */
export function expand(pattern: string): string[] {
  const nodes = parseSeq(pattern, { i: 0 }, '');
  // эталон — вариант со всеми необязательными частями и первыми альтернативами
  const out = gen(nodes).map(tidy).filter(Boolean);
  return [...new Set(out)];
}

export function expandAll(patterns: readonly string[]): string[] {
  return [...new Set(patterns.flatMap(expand))];
}

/** Разбивает строку по разделителю на верхнем уровне (не внутри скобок). */
function splitTop(s: string, sep: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '{') depth++;
    if (c === ')' || c === '}') depth--;
    if (depth === 0 && s.startsWith(sep, i)) {
      parts.push(cur);
      cur = '';
      i += sep.length - 1;
      continue;
    }
    cur += c;
  }
  parts.push(cur);
  return parts.map((p) => p.trim());
}

/** Парсит строку задания. */
export function parseItem(line: string, topic?: string): Item {
  let body = line;
  let explain: string | undefined;
  const ex = body.indexOf(' // ');
  if (ex >= 0) {
    explain = body.slice(ex + 4).trim();
    body = body.slice(0, ex);
  }
  if (body.includes(' => ')) {
    const [prompt, ans] = body.split(' => ');
    const accept = expandAll(splitTop(ans, '||'));
    return { text: prompt.trim(), blanks: [{ accept, full: true }], explain, topic };
  }
  const blanks: Blank[] = [];
  const text = body.replace(/\[([^\]]+)\]/g, (_, inner: string) => {
    let ansPart = inner;
    let options: string[] | undefined;
    const sep = inner.indexOf('::');
    if (sep >= 0) {
      ansPart = inner.slice(0, sep);
      options = inner.slice(sep + 2).split('/').map((o) => o.trim());
    }
    blanks.push({ accept: expandAll(splitTop(ansPart, '|')), options });
    return '___';
  });
  if (blanks.length === 0) throw new Error(`Нет пропусков: ${line}`);
  return { text: text.trim(), blanks, explain, topic };
}

/** Заполняет пропуск k эталоном (для блоков КР, где второй пропуск дан). */
export function revealBlank(item: Item, k: number): Item {
  let n = -1;
  const text = item.text.replace(/___/g, (m) => {
    n++;
    return n === k ? item.blanks[k].accept[0] : m;
  });
  return { ...item, text, blanks: item.blanks.filter((_, i) => i !== k) };
}
