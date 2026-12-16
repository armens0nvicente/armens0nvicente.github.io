/**
 * Barra de navegação fixa: menu do celular, item ativo (página inicial), troca suave entre páginas
 * e chegada em uma seção vinda da outra página (ex.: Currículo → Projetos) sem repetir a abertura.
 */
import { ui } from '../i18n/client';

export const NAV_KEY = 'av-nav-internal';

const mark = () => { try { sessionStorage.setItem(NAV_KEY, String(Date.now())); } catch { /* sem storage */ } };

export function initSiteNav() {
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  if (!nav) return;
  const root = document.documentElement;

  // ---------- Menu do celular ----------
  const toggle = nav.querySelector<HTMLButtonElement>('[data-nav-toggle]');
  const label = nav.querySelector<HTMLElement>('[data-nav-toggle-label]');
  const menu = nav.querySelector<HTMLElement>('[data-nav-menu]');
  const setOpen = (open: boolean, focusToggle = false) => {
    nav.classList.toggle('is-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? ui().menuClose : ui().menuOpen;
    if (!open && focusToggle) toggle?.focus();
  };
  toggle?.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) setOpen(false, true);
  });
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('is-open') && !nav.contains(e.target as Node)) setOpen(false);
  });
  menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  matchMedia('(min-width: 768px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });

  // ---------- Seletor de idioma: a escolha fica salva e vale nas próximas visitas ----------
  nav.querySelectorAll<HTMLAnchorElement>('[data-lang]').forEach((a) =>
    a.addEventListener('click', () => { try { localStorage.setItem('av-lang', a.dataset.lang!); } catch { /* sem storage */ } }));

  // ---------- Troca entre páginas: leve fade, sem repetir a abertura ----------
  document.querySelectorAll<HTMLAnchorElement>('a[data-xpage]').forEach((a) =>
    a.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      mark();
      root.classList.add('page-leave');
      window.setTimeout(() => { location.href = a.href; }, 220);
    }));
  // Voltando pelo botão "voltar" (página guardada na memória do navegador): tira o fade de saída
  window.addEventListener('pageshow', (e) => { if (e.persisted) root.classList.remove('page-leave'); });

  // ---------- Item ativo conforme a seção visível (página inicial) ----------
  const spies = [...nav.querySelectorAll<HTMLAnchorElement>('[data-spy]')];
  if (spies.length && 'IntersectionObserver' in window) {
    const visible = new Map<string, boolean>();
    const update = () => {
      const order = ['contato', 'projetos', 'sobre']; // a última seção visível na ordem da página vence
      const on = order.find((id) => visible.get(id)) ?? 'home'; // no topo (nenhuma seção no meio da tela): Home
      spies.forEach((a) => {
        const active = a.dataset.spy === on;
        a.classList.toggle('is-active', active);
        if (active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => visible.set((en.target as HTMLElement).id, en.isIntersecting));
      update();
    }, { rootMargin: '-45% 0px -50% 0px' });
    spies.forEach((a) => { const t = document.getElementById(a.dataset.spy!); if (t) io.observe(t); });
    update();
  }

  // ---------- Chegada com âncora (ex.: /#projetos vindo do Currículo) ----------
  const hash = decodeURIComponent(location.hash.slice(1));
  const target = hash ? document.getElementById(hash) : null;
  if (target && target.id !== 'conteudo') {
    // espera fontes e medidas (a foto do Sobre ajusta a altura) e reposiciona sem animação
    // (se a pessoa já rolou por conta própria, não mexe mais)
    let last = -1;
    const go = () => {
      if (last >= 0 && Math.abs(window.scrollY - last) > 4) return;
      target.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
      last = window.scrollY;
    };
    requestAnimationFrame(go);
    document.fonts?.ready.then(() => requestAnimationFrame(go));
    window.addEventListener('load', () => requestAnimationFrame(go), { once: true });
  }
}

/** Página do currículo: ao sair dela (link interno, voltar/avançar), a página inicial abre sem a abertura. */
export function markInternalOnLeave() {
  window.addEventListener('pagehide', mark);
}
