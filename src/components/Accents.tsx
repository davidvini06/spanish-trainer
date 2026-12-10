import { useEffect, useRef } from 'react';

/**
 * Экранная панель á é í ó ú ñ ü ¿ ¡ и сочетания с ⌥ (Option).
 * ⌥A/E/I/O/U → á é í ó ú, ⌥N → ñ, ⌥Y → ü, ⌥/ → ¿, ⌥1 → ¡; с Shift — заглавные.
 * Ловим по event.code: так работает и в русской раскладке, и вместо «мёртвых» клавиш macOS.
 */
const KEYMAP: Record<string, [string, string]> = {
  KeyA: ['á', 'Á'], KeyE: ['é', 'É'], KeyI: ['í', 'Í'], KeyO: ['ó', 'Ó'], KeyU: ['ú', 'Ú'],
  KeyN: ['ñ', 'Ñ'], KeyY: ['ü', 'Ü'], Slash: ['¿', '¿'], Digit1: ['¡', '¡'],
};
export const ACCENT_CHARS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'];
const HINT: Record<string, string> = { á: '⌥A', é: '⌥E', í: '⌥I', ó: '⌥O', ú: '⌥U', ñ: '⌥N', ü: '⌥Y', '¿': '⌥/', '¡': '⌥1' };

let lastField: HTMLInputElement | HTMLTextAreaElement | null = null;

const isField = (el: Element | null): el is HTMLInputElement | HTMLTextAreaElement =>
  !!el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && ['text', 'search', ''].includes((el as HTMLInputElement).type)));

export function insertText(el: HTMLInputElement | HTMLTextAreaElement, text: string) {
  el.focus();
  // execCommand сохраняет undo и вызывает input-событие, которое видит React
  const ok = document.execCommand?.('insertText', false, text);
  if (!ok) {
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, el.value.slice(0, start) + text + el.value.slice(end));
    el.setSelectionRange(start + text.length, start + text.length);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

/** Подключается один раз в App. */
export function useAccentHotkeys() {
  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      if (isField(e.target as Element)) lastField = e.target as HTMLInputElement;
    };
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || e.metaKey || e.ctrlKey) return;
      const pair = KEYMAP[e.code];
      const el = document.activeElement;
      if (!pair || !isField(el)) return;
      e.preventDefault();
      insertText(el, e.shiftKey ? pair[1] : pair[0]);
    };
    document.addEventListener('focusin', onFocus);
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('focusin', onFocus);
      window.removeEventListener('keydown', onKey, true);
    };
  }, []);
}

export function AccentBar() {
  const upper = useRef(false);
  return (
    <div className="accent-bar" role="toolbar" aria-label="Испанские буквы">
      {ACCENT_CHARS.map((c) => (
        <button
          key={c}
          type="button"
          className="accent-key"
          title={`${c} (${HINT[c]})`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            const el = isField(document.activeElement) ? document.activeElement : lastField;
            if (el) insertText(el, e.shiftKey || upper.current ? c.toUpperCase() : c);
          }}
        >
          {c}
        </button>
      ))}
      <span className="muted small accent-hint">⌥ + буква · Shift — заглавная</span>
    </div>
  );
}
