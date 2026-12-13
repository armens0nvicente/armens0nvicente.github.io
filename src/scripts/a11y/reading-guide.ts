/**
 * Régua e máscara de leitura: acompanham o ponteiro (mouse), o dedo (toque) e o foco do teclado.
 * Só transform (sem recalcular layout); um único quadro de animação por movimento; desligadas = nenhum evento.
 */
let ruler: HTMLElement | null = null;
let mask: HTMLElement | null = null;
let on = { ruler: false, mask: false };
let y = window.innerHeight / 2;
let raf = 0;
let bound = false;

const paint = () => {
  raf = 0;
  if (on.ruler && ruler) ruler.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
  if (on.mask && mask) mask.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
};
const move = (ny: number) => { y = ny; if (!raf) raf = requestAnimationFrame(paint); };

const onPointer = (e: PointerEvent) => move(e.clientY);
const onFocus = (e: FocusEvent) => {
  const t = e.target as HTMLElement;
  // só foco por teclado (um toque/clique já posiciona pelo ponteiro)
  if (!t?.getBoundingClientRect || t.closest('.a11y, #vlibras-app-root, #vlibras-access-wrapper') || !t.matches(':focus-visible')) return;
  const r = t.getBoundingClientRect();
  // espera a rolagem que o navegador faz ao focar
  requestAnimationFrame(() => { const r2 = t.getBoundingClientRect(); move(r2.top + Math.min(r2.height, 60) / 2 || r.top); });
};

function bind(state: boolean) {
  if (state === bound) return;
  bound = state;
  const m = state ? 'addEventListener' : 'removeEventListener';
  window[m]('pointermove', onPointer as EventListener, { passive: true } as AddEventListenerOptions);
  window[m]('pointerdown', onPointer as EventListener, { passive: true } as AddEventListenerOptions);
  document[m]('focusin', onFocus as EventListener);
}

export function setReadingGuide(next: { ruler: boolean; mask: boolean }) {
  ruler ??= document.querySelector<HTMLElement>('[data-a11y-guide="ruler"]');
  mask ??= document.querySelector<HTMLElement>('[data-a11y-guide="mask"]');
  on = next;
  bind(next.ruler || next.mask);
  paint();
}
