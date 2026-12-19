/**
 * Leitura de texto em voz alta, com a voz em português do próprio navegador/sistema (Web Speech API).
 * Sem serviço externo e sem envio de texto para fora do navegador.
 * - Clique/toque em um texto: lê o parágrafo, título ou item inteiro.
 * - Texto selecionado: lê só a seleção.
 * - Teclado: ao focar um link ou botão, lê o nome dele.
 * - Partes ocultas para leitores de tela (aria-hidden) não são lidas; textos só para eles (visually-hidden) são.
 */
import { pageLang } from '../../i18n/client';

/** Idioma da voz = idioma da página (pt-BR, en, es). */
const VOICE_LANG = { pt: 'pt-br', en: 'en-us', es: 'es-es' } as const;
const NAMES = {
  pt: /francisca|thalita|antonio|luciana|fernanda|felipe/,
  en: /aria|jenny|guy|samantha|ava|allison|google us/,
  es: /elvira|alvaro|dalia|jorge|monica|paulina|google espa/,
};

const BLOCK = 'p, h1, h2, h3, h4, h5, h6, li, blockquote, figcaption, dd, dt, td, th, label, button, a, [role="button"]';
const supported = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

let active = false;
let speaking: HTMLElement | null = null;
let voice: SpeechSynthesisVoice | null = null;

/**
 * Escolhe a voz mais natural que o aparelho do visitante oferece em português.
 * A voz vem do navegador/sistema (não do site): Edge tem as vozes "Natural" (Francisca, Thalita, Antonio),
 * Chrome tem a do Google, iPhone/Mac têm as versões "aprimoradas" (Luciana etc.). Sem nenhuma delas,
 * fica a primeira voz em português, como antes.
 */
function score(v: SpeechSynthesisVoice) {
  const lang = v.lang.replace('_', '-').toLowerCase();
  const n = v.name.toLowerCase();
  const pl = pageLang();
  let s = lang === VOICE_LANG[pl] ? 100 : lang.startsWith(pl) ? 60 : -1000;
  if (/natural|neural|online/.test(n)) s += 40;
  if (/premium|enhanced|aprimorad|siri/.test(n)) s += 35;
  if (/google/.test(n)) s += 30;
  if (NAMES[pl].test(n)) s += 20;
  if (/espeak|desktop|\bmaria\b|\bdaniel\b|heloisa/.test(n) && !/natural|online/.test(n)) s -= 20;
  return s;
}

function pickVoice() {
  const voices = speechSynthesis.getVoices().filter((v) => score(v) > 0);
  voice = voices.sort((a, b) => score(b) - score(a))[0] ?? null;
}

/** Divide em frases (até ~220 caracteres): a entonação fica mais natural e o Chrome não corta leituras longas. */
function chunks(text: string): string[] {
  // só quebra depois de pontuação seguida de espaço (números como 63.672.055 ficam inteiros).
  // Sem "lookbehind" (?<=…) na expressão: iPhones com iOS 16.0–16.3 não entendem essa sintaxe e,
  // por causa dela, o script inteiro do painel de acessibilidade (e do botão de Libras) deixava de funcionar.
  const parts = (text.match(/[^]*?[.!?…;:](?=\s|$)|[^]+$/g) ?? [text]).map((p) => p.trim() + ' ').filter((p) => p.trim());
  const out: string[] = [];
  let cur = '';
  for (const p of parts) {
    if ((cur + p).length > 220 && cur) { out.push(cur.trim()); cur = ''; }
    cur += p;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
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
  const list = chunks(text.slice(0, 4000));
  mark(el);
  list.forEach((t, i) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = voice?.lang ?? document.documentElement.lang ?? 'pt-BR';
    if (voice) u.voice = voice;
    u.rate = 1;
    if (i === list.length - 1) u.onend = () => { if (speaking === el) mark(null); };
    u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled' && speaking === el) mark(null); };
    speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (supported()) speechSynthesis.cancel();
  mark(null);
}

const onClick = (e: MouseEvent) => {
  const t = e.target as HTMLElement;
  if (!active || !t || t.closest('.a11y, #vlibras-app-root, #vlibras-access-wrapper')) return;
  const sel = window.getSelection()?.toString().trim();
  if (sel) return speak(sel);
  const img = t.closest('img[alt]') as HTMLImageElement | null;
  if (img && img.alt) return speak(img.alt, img);
  const block = t.closest<HTMLElement>(BLOCK);
  if (block) speak(textOf(block), block);
};
const onFocus = (e: FocusEvent) => {
  const t = e.target as HTMLElement;
  if (!active || !t?.matches?.('a, button, [role="button"], input, select, textarea, summary') || t.closest('.a11y, #vlibras-app-root, #vlibras-access-wrapper')) return;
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
