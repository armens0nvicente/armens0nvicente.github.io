/** Filtros da galeria: mostra só os projetos da categoria, sem recarregar. Estado lembrado na sessão. */
const KEY = 'av-gallery-filter';

export function initGallery() {
  const group = document.querySelector<HTMLElement>('[data-filters]');
  const items = [...document.querySelectorAll<HTMLElement>('[data-gallery] .work')];
  const empty = document.querySelector<HTMLElement>('[data-gallery-empty]');
  const status = document.querySelector<HTMLElement>('[data-gallery-status]');
  if (!group || !items.length) return;
  const buttons = [...group.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  let timer = 0;

  const apply = (filter: string, animate = true) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    const show = (el: HTMLElement) => filter === 'todos' || (el.dataset.categories ?? '').split(' ').includes(filter);
    const count = items.filter(show).length;
    const label = buttons.find((b) => b.dataset.filter === filter)?.textContent?.trim() ?? '';
    if (status) status.textContent = count ? `${count} ${count === 1 ? 'projeto' : 'projetos'} em ${label}` : `Nenhum projeto em ${label}`;
    try { sessionStorage.setItem(KEY, filter); } catch { /* sem storage */ }

    // lido a cada troca: "Pausar animações" pode ser ligado/desligado a qualquer momento
    const reduce = !document.documentElement.classList.contains('motion-on');
    window.clearTimeout(timer);
    const swap = () => {
      items.forEach((el) => {
        el.classList.remove('is-hiding');
        el.hidden = !show(el);
        if (!el.hidden && animate && !reduce) el.classList.add('is-entering');
      });
      if (empty) empty.hidden = count > 0;
      window.dispatchEvent(new Event('av:layout')); // recalcula as animações de rolagem
      if (animate && !reduce) requestAnimationFrame(() => requestAnimationFrame(() =>
        items.forEach((el) => el.classList.remove('is-entering'))));
    };
    if (!animate || reduce) return swap();
    items.forEach((el) => { if (!el.hidden) el.classList.add('is-hiding'); });
    timer = window.setTimeout(swap, 200);
  };

  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter ?? 'todos')));
  let saved = 'todos';
  try { saved = sessionStorage.getItem(KEY) ?? 'todos'; } catch { /* sem storage */ }
  if (saved !== 'todos' && buttons.some((b) => b.dataset.filter === saved)) apply(saved, false);
}
