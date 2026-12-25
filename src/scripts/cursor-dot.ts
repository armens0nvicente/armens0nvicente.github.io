/**
 * Bolinha preta no lugar da seta do mouse (TESTE).
 * Para desligar: apague o <script> que importa este arquivo no BaseLayout.astro.
 *
 * - Só com mouse: no toque nada muda.
 * - Fica exatamente na posição do ponteiro, sem atraso, para não atrapalhar o clique.
 * - Preta; sobre os fundos Tinta (#171717) vira branca, senão sumiria. Em fotos fica preta com fio branco.
 * - Sobre links e botões vira um anel, para não cobrir o texto.
 * - Campos de texto e vídeos externos usam o cursor normal, e "Cursor ampliado" (painel) vale mais que a bolinha.
 * - É um popover para aparecer também por cima das janelas (<dialog>) e do vídeo em tela cheia.
 */
import '../styles/cursor-dot.css';

const CLICKABLE = 'a[href], button, [role="button"], label, summary, select, input, img[data-zoom]'; // imagem de projeto: clicar amplia
const NATIVE = 'iframe, textarea, input:is([type="text"], [type="email"], [type="search"], [type="url"], [type="tel"], :not([type]))';

/** A primeira cor de fundo sólida por trás do elemento é escura? */
function onDark(el: Element | null): boolean {
  for (let n = el; n; n = n.parentElement) {
    if (n.matches('img, video') && !n.closest('.nav, .foot, .splash')) return false; // foto ou vídeo
    const [r, g, b, a = 1] = (getComputedStyle(n).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
    if (a > 0.5) return (r + g + b) / 3 < 90;
    if (n instanceof HTMLDialogElement) return true; // atrás das janelas o fundo é sempre #171717
  }
  return false;
}

const root = document.documentElement;
const dot = document.createElement('div');

if (typeof dot.showPopover === 'function') {
  dot.className = 'cursor-dot';
  dot.setAttribute('popover', 'manual');
  dot.setAttribute('aria-hidden', 'true');
  document.body.append(dot);

  const raise = () => {
    // reabrir coloca a bolinha por cima da última janela aberta
    if (dot.matches(':popover-open')) dot.hidePopover();
    dot.showPopover();
  };
  const off = () => root.classList.remove('has-cursor-dot');

  let last: Element | null = null;
  const update = (e: PointerEvent) => {
    const el = e.target instanceof Element ? e.target : null;
    if (e.pointerType !== 'mouse' || root.hasAttribute('data-a11y-cursor') || el?.closest(NATIVE)) return off();
    dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    if (el !== last || e.type === 'pointerover') {
      last = el;
      dot.classList.toggle('is-link', !!el?.closest(CLICKABLE));
      dot.classList.toggle('on-dark', onDark(el));
    }
    if (!root.classList.contains('has-cursor-dot')) {
      if (!dot.matches(':popover-open')) raise();
      root.classList.add('has-cursor-dot');
    }
  };

  document.addEventListener('pointermove', update, { passive: true });
  document.addEventListener('pointerover', update, { passive: true }); // a página rola e o que está sob o mouse muda
  document.addEventListener('pointerdown', update, { passive: true });
  root.addEventListener('pointerleave', off);
  window.addEventListener('blur', off);

  document.addEventListener('fullscreenchange', raise);
  new MutationObserver((list) => {
    if (list.some((m) => m.target instanceof HTMLDialogElement && m.target.open)) raise();
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
}
