/**
 * Tradução para Libras com o VLibras (ferramenta oficial e gratuita do Governo Federal).
 * Documentação: https://vlibras.gov.br/doc/widget/installation/webpageintegration.html
 *
 * Como funciona aqui:
 * - O script oficial (vlibras-plugin.js) só é carregado quando o visitante pede a tradução, ou logo depois
 *   da abertura do site se ele deixou o VLibras aberto na página anterior (o próprio VLibras lembra disso).
 *   Assim o site não paga o peso da ferramenta para quem não usa.
 * - A configuração é a oficial: new window.VLibras.Widget({ rootPath, position }).
 * - O VLibras cria um botão flutuante próprio. Como o site já tem o botão "Tradução para Libras", esse
 *   botão oficial fica escondido (só com CSS, em a11y.css) e é acionado pelo nosso, através do elemento que a
 *   documentação expõe para isso (window.VLibrasWidget.initBtn). Os dois caminhos (botão flutuante e opção do
 *   painel) chamam a mesma função, então existe uma única janela, um único script e um único avatar.
 * - A janela do VLibras (avatar, controles, créditos) fica como a ferramenta oficial entrega: ela vive num
 *   "shadow root" isolado, que o site não consegue nem deve reestilizar.
 */
const SRC = 'https://vlibras.gov.br/app/vlibras-plugin.js';
const ROOT = 'https://vlibras.gov.br/app';
const APP_ID = 'vlibras-app-root';

interface VLibrasWidgetGlobal { initBtn?: HTMLButtonElement; open?: () => void; access?: HTMLElement }
declare global {
  interface Window {
    VLibras?: { Widget: new (opts: Record<string, string>) => unknown };
    VLibrasWidget?: VLibrasWidgetGlobal;
  }
}

let loading: Promise<boolean> | null = null;
let triggers: HTMLElement[] = [];
let onStateChange: (open: boolean) => void = () => {};

/** Carrega o script oficial uma única vez e inicia o VLibras com a configuração do site. */
function load(): Promise<boolean> {
  if (loading) return loading;
  loading = new Promise<boolean>((resolve) => {
    const s = document.createElement('script');
    s.src = SRC;
    s.async = true;
    s.onload = () => {
      try {
        // janela à esquerda: do lado direito ficam os botões de acessibilidade e o painel do site
        if (window.VLibras?.Widget) new window.VLibras.Widget({ rootPath: ROOT, position: 'L' });
      } catch { /* o próprio script também se inicia sozinho */ }
      waitFor(() => !!window.VLibrasWidget?.initBtn, 4000).then((ok) => { if (ok) watchApp(); resolve(ok); });
    };
    s.onerror = () => { loading = null; resolve(false); };
    document.body.appendChild(s);
  });
  return loading;
}

function waitFor(test: () => boolean, ms: number) {
  return new Promise<boolean>((resolve) => {
    const t0 = performance.now();
    const tick = () => {
      if (test()) return resolve(true);
      if (performance.now() - t0 > ms) return resolve(false);
      setTimeout(tick, 50);
    };
    tick();
  });
}

const appRoot = () => document.getElementById(APP_ID);
/**
 * Estado real da janela. Atenção: o atributo data-active da janela NÃO volta para "false" quando o visitante
 * fecha pelo X (o VLibras só muda o estado interno). O sinal confiável é o botão oficial (escondido pelo
 * site): o próprio VLibras o esconde (display: none) enquanto a janela está aberta e o mostra (flex) ao fechar.
 */
export const librasOpen = () => !!appRoot() && window.VLibrasWidget?.access?.style.display === 'none';

/** Acompanha a janela do VLibras: avisa os botões e, ao fechar, devolve o foco para quem abriu. */
let watching = false;
let lastTrigger: HTMLElement | null = null;
function watchApp() {
  const access = window.VLibrasWidget?.access;
  if (watching || !access) return;
  watching = true;
  let was = librasOpen();
  const check = () => {
    const now = librasOpen();
    if (now === was) return;
    was = now;
    triggers.forEach((b) => b.setAttribute('aria-expanded', String(now)));
    onStateChange(now);
    // fechou com o foco dentro da janela (ou perdido no corpo da página): volta para o botão que abriu
    if (!now) {
      const a = document.activeElement;
      if (!a || a === document.body || a === appRoot()) (lastTrigger ?? triggers[0])?.focus({ preventScroll: true });
    }
  };
  new MutationObserver(check).observe(access, { attributes: true, attributeFilter: ['style'] });
  check();
}

/** Abre a tradução (pelos dois caminhos). Devolve false se o VLibras não pôde ser carregado. */
export async function openLibras(from?: HTMLElement | null): Promise<boolean> {
  if (from) lastTrigger = from;
  triggers.forEach((b) => b.setAttribute('aria-busy', 'true'));
  const ok = await load();
  triggers.forEach((b) => b.removeAttribute('aria-busy'));
  if (!ok) return false;
  if (librasOpen()) return true;
  const w = window.VLibrasWidget!;
  // initBtn é o elemento oficial exposto pela documentação; open() é o mesmo atalho usado por ele.
  // Ele reabre a janela também depois de fechada pelo X (o VLibras reage a cada novo aviso de "ativo").
  if (w.initBtn) w.initBtn.click(); else w.open?.();
  return true;
}

/**
 * Liga os botões do site ao VLibras.
 * Se o visitante deixou a tradução aberta na página anterior, o VLibras é carregado depois da abertura
 * do site e reabre sozinho (comportamento oficial da ferramenta).
 */
export function initLibras(buttons: HTMLElement[], onChange: (open: boolean) => void) {
  triggers = buttons;
  onStateChange = onChange;
  let remembered = false;
  try { remembered = !!localStorage.getItem('@vlibras-widget')?.includes('"isOpen":true'); } catch { /* sem armazenamento */ }
  if (!remembered) return;
  const html = document.documentElement;
  const go = () => { load(); };
  if (!html.classList.contains('intro-play') || html.classList.contains('intro-done')) go();
  else {
    const mo = new MutationObserver(() => { if (html.classList.contains('intro-done')) { mo.disconnect(); go(); } });
    mo.observe(html, { attributes: true, attributeFilter: ['class'] });
  }
}
