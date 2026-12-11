import { FONT_SCALES, FONT_SCALE_MAX_PX, FONT_SCALE_UNITS, FONT_SCALE_LIMITS } from '../../config/a11y';

/**
 * Tamanho do texto. O site usa medidas em px e em proporção da tela (--u), então mudar o tamanho base
 * do documento não teria efeito: cada elemento com texto recebe o próprio tamanho multiplicado.
 * - Tamanhos sempre medidos a partir do original (as ampliações nunca se acumulam).
 * - Títulos de destaque (≥ FONT_SCALE_MAX_PX) já são grandes e ficam como estão.
 * - Remedido ao redimensionar a janela (as medidas em --u mudam) e quando entra conteúdo novo (modais).
 * - O painel (.a11y) fica de fora.
 */
let level = 0;
let scaled: HTMLElement[] = [];
let timer = 0;
let observer: MutationObserver | null = null;

const SKIP = 'script, style, noscript, template, svg, .a11y, .visually-hidden';

function textElements(): HTMLElement[] {
  const set = new Set<HTMLElement>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const p = n.parentElement;
    if (!p || p.closest(SKIP)) continue;
    const el = p.closest<HTMLElement>(FONT_SCALE_UNITS) ?? p;
    set.add(el);
  }
  return [...set];
}

function apply() {
  observer?.disconnect();
  // 1) volta tudo ao original
  scaled.forEach((el) => el.style.removeProperty('font-size'));
  scaled = [];
  const f = FONT_SCALES[level] ?? 1;
  if (f !== 1) {
    // 2) mede todos (leitura em lote) e 3) aplica (escrita em lote): sem recalcular o layout a cada elemento
    const els = textElements();
    const sizes = els.map((el) => parseFloat(getComputedStyle(el).fontSize) || 0);
    els.forEach((el, i) => {
      const px = sizes[i];
      if (!px || px >= FONT_SCALE_MAX_PX) return;
      const lim = FONT_SCALE_LIMITS.find(([sel]) => el.closest(sel))?.[1] ?? Infinity;
      el.style.setProperty('font-size', `${Math.min(px * Math.min(f, lim), FONT_SCALE_MAX_PX * 1.4)}px`);
      scaled.push(el);
    });
  }
  document.documentElement.toggleAttribute('data-a11y-font-size', f !== 1);
  if (f !== 1) document.documentElement.setAttribute('data-a11y-font-size', String(level));
  window.dispatchEvent(new Event('av:layout')); // medidas que dependem do texto (gatilhos, Sobre) se atualizam
  if (f !== 1) watch();
}

function schedule() {
  clearTimeout(timer);
  timer = window.setTimeout(apply, 160);
}

function watch() {
  observer ??= new MutationObserver((list) => {
    if (list.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && !(n as Element).closest?.('.a11y')))) schedule();
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

let resizeBound = false;
export function setTextSize(next: number) {
  level = Math.max(0, Math.min(FONT_SCALES.length - 1, next));
  if (!resizeBound) {
    resizeBound = true;
    let w = window.innerWidth;
    window.addEventListener('resize', () => {
      if (!level || window.innerWidth === w) return; // celular: barra de endereço muda só a altura
      w = window.innerWidth;
      schedule();
    });
    document.fonts?.ready.then(() => { if (level) apply(); });
  }
  apply();
}

export const textScalePercent = (l: number) => Math.round((FONT_SCALES[l] ?? 1) * 100);
