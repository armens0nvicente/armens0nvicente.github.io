/**
 * Leitura de texto em voz alta, com a voz em português do próprio navegador/sistema (Web Speech API).
 * Sem serviço externo e sem envio de texto para fora do navegador.
 * - Clique/toque em um texto: lê o parágrafo, título ou item inteiro.
 * - Texto selecionado: lê só a seleção.
 * - Teclado: ao focar um link ou botão, lê o nome dele.
 * - Partes ocultas para leitores de tela (aria-hidden) não são lidas; textos só para eles (visually-hidden) são.
 */
const BLOCK = 'p, h1, h2, h3, h4, h5, h6, li, blockquote, figcaption, dd, dt, td, th, label, button, a, [role="button"]';
const supported = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

let active = false;
let speaking: HTMLElement | null = null;
let voice: SpeechSynthesisVoice | null = null;

function pickVoice() {
  const voices = speechSynthesis.getVoices();
  voice = voices.find((v) => v.lang === 'pt-BR' || v.lang === 'pt_BR')
    ?? voices.find((v) => v.lang.toLowerCase().startsWith('pt')) ?? null;
}

function textOf(el: Element): string {
  const aria = el.getAttribute('aria-label');
  if (aria && el.matches('a, button, [role="button"]')) return aria;
  const clone = el.cloneNode(true) as Element;
  clone.querySelectorAll('[aria-hidden="true"], script, style, svg').forEach((n) => n.remove());
  clone.querySelectorAll('img[alt]').forEach((img) => img.replaceWith(` ${img.getAttribute('alt')} `));
  return (clone.textContent || '').replace(/\s+/g, ' ').trim();
}

function mark(el: HTMLElement | null) {
  speaking?.classList.remove('a11y-speaking');
  speaking = el;
  el?.classList.add('a11y-speaking');
}

export function speak(text: string, el: HTMLElement | null = null) {
  if (!supported() || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.slice(0, 4000));
  u.lang = 'pt-BR';
  if (voice) u.voice = voice;
  u.rate = 1;
  u.onend = u.onerror = () => { if (speaking === el) mark(null); };
  mark(el);
  speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (supported()) speechSynthesis.cancel();
  mark(null);
}

const onClick = (e: MouseEvent) => {
  const t = e.target as HTMLElement;
  if (!active || !t || t.closest('.a11y')) return;
  const sel = window.getSelection()?.toString().trim();
  if (sel) return speak(sel);
  const img = t.closest('img[alt]') as HTMLImageElement | null;
  if (img && img.alt) return speak(img.alt, img);
  const block = t.closest<HTMLElement>(BLOCK);
  if (block) speak(textOf(block), block);
};
const onFocus = (e: FocusEvent) => {
  const t = e.target as HTMLElement;
  if (!active || !t?.matches?.('a, button, [role="button"], input, select, textarea, summary') || t.closest('.a11y')) return;
  // só por teclado: no clique, o próprio clique já lê
  if (!t.matches(':focus-visible')) return;
  speak(textOf(t), t);
};
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && speaking) stopSpeaking(); };

export function setSpeech(on: boolean) {
  if (on === active) return;
  active = on;
  const m = on ? 'addEventListener' : 'removeEventListener';
  document[m]('click', onClick as EventListener, true);
  document[m]('focusin', onFocus as EventListener);
  document[m]('keydown', onKey as EventListener);
  if (on && supported()) {
    pickVoice();
    speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
  }
  if (!on) stopSpeaking();
}

export const speechSupported = supported;
