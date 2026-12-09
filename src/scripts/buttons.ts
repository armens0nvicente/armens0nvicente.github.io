/** Entrada dos botões. 'view' entra ao aparecer na tela; 'manual' é disparado por outra timeline. */
const timers = new WeakMap<Element, number>();

export function enterButton(el: Element | null) {
  if (!el) return;
  el.classList.add('is-in');
  window.clearTimeout(timers.get(el));
  // depois da entrada, remove o recorte para o hover poder mudar os cantos
  timers.set(el, window.setTimeout(() => el.classList.add('is-done'), 800));
}

export function resetButton(el: Element | null) {
  if (!el) return;
  window.clearTimeout(timers.get(el));
  el.classList.remove('is-in', 'is-done');
}

export function initButtons() {
  const buttons = document.querySelectorAll<HTMLElement>('.fbtn[data-enter="view"]');
  const reduce = !document.documentElement.classList.contains('motion-on');
  if (reduce || !('IntersectionObserver' in window)) {
    buttons.forEach(enterButton);
    return;
  }
  // Observa o elemento pai: o recorte inicial do botão (largura zero) impediria a detecção.
  const owner = new Map<Element, HTMLElement[]>();
  buttons.forEach((b) => {
    const host = b.parentElement ?? b;
    owner.set(host, [...(owner.get(host) ?? []), b]);
  });
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) owner.get(e.target)?.forEach(enterButton);
      // voltando para cima (o botão sai por baixo da tela): recolhe, para expandir de novo depois
      else if (e.boundingClientRect.top > (e.rootBounds?.bottom ?? window.innerHeight)
        && document.documentElement.classList.contains('motion-on')) owner.get(e.target)?.forEach(resetButton);
    }
  }, { rootMargin: '0px 0px -15% 0px' });
  owner.forEach((_, host) => io.observe(host));
}

/** Botões 'manual' que ficaram sem gatilho (ex.: abertura já vista) entram imediatamente. */
export function enterManualButtons() {
  document.querySelectorAll('.fbtn[data-enter="manual"]:not(.is-in)').forEach(enterButton);
}
