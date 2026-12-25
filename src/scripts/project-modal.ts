import type { Project, ContentBlock, Media } from '../data/projects';
import type { InfoPage } from '../data/legal';
import { ui } from '../i18n/client';
import { contact } from '../config/contact';
import { openShare } from './share-modal';
import { initZoom, openZoom } from './zoom-viewer';

/**
 * Modal dos projetos: abre pelo card (clique, toque, Enter/Espaço), fecha pelo X, ESC ou clique fora.
 * Usa o <dialog> nativo (foco preso dentro, fundo inerte para leitores de tela).
 * Enquanto aberto, a página de fundo não rola e mantém a posição; ao fechar, o foco volta ao card.
 * O conteúdo interno é montado na abertura: imagens internas só são baixadas nessa hora (e em sequência, com lazy).
 */
type Item = Project & { dateLabel: string; url: string };

const DURATION = 300;
let dialog: HTMLDialogElement | null = null;
let opener: HTMLElement | null = null;
let closing = 0;
let openedAt = 0;
/** Tempo em que cliques dentro da janela recém-aberta são ignorados (o 2º clique de um clique duplo no card). */
const SETTLE = 500;
let shown: Item | null = null;
let projects: Item[] = [];
let infoPages: InfoPage[] = [];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
/** Quadrada ou em pé: aparece inteira na altura da tela. */
const isFit = (m: Media) => m.width / m.height < 1.2;
const color = (p: Item, v?: string) => (!v ? '' : v in (p.palette ?? {}) ? `var(--p-${v})` : v);
const style = (p: Item, bg?: string, c?: string) => {
  const s = [bg && `--b-bg:${esc(color(p, bg))}`, c && `--b-color:${esc(color(p, c))}`].filter(Boolean).join(';');
  return s ? ` style="${s}"` : '';
};
// As 2 primeiras imagens de cada projeto carregam na hora e com prioridade; as demais, conforme a rolagem.
let imgCount = 0;
const SIZES = '(max-width: 1560px) 100vw, 1400px';
/** Arte que cabe na altura da tela é exibida bem menor que a janela: com a medida certa, o navegador baixa a versão leve. */
const sizesOf = (m: Media, fit: boolean) => (fit ? `min(100vw, max(680px, calc((100vh - 72px) * ${(m.width / m.height).toFixed(3)})))` : SIZES);
const img = (m: Media & { sm?: string }, cls = '', pos?: string, fit = false) => {
  const first = imgCount++ < 2;
  const src = m.sm ?? m.src;
  const set = m.sm ? ` srcset="${esc(m.sm)} 1400w, ${esc(m.src)} ${m.width}w" sizes="${sizesOf(m, fit)}"` : '';
  return `<img data-zoom="${esc(m.src)}"${cls ? ` class="${cls}"` : ''} src="${esc(src)}"${set} alt="${esc(m.alt)}" width="${m.width}" height="${m.height}"`
    + `${pos ? ` style="object-position:${esc(pos)}"` : ''} ${first ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};

/** Começa a baixar as primeiras imagens de um projeto antes do clique (mouse em cima, foco ou toque). */
const warmed = new Set<string>();
function warm(p?: Item) {
  if (!p || warmed.has(p.id)) return;
  warmed.add(p.id);
  const list: (Media & { sm?: string; fit?: boolean })[] = [];
  const add = (m?: Media, fit = false) => { if (m && list.length < 2) list.push({ ...m, fit }); };
  for (const b of p.contentBlocks ?? []) {
    if (b.type === 'image') add(b.image, !b.wide && isFit(b.image));
    else if (b.type === 'feature') add(b.image);
    else if (b.type === 'images' || b.type === 'shapes') b.images.forEach((m) => add(m));
    else if (b.type === 'pages') b.pages.forEach((m) => add(m, isFit(m)));
    else if (b.type === 'video' && b.poster) add({ src: b.poster, alt: '', width: 1, height: 1 });
  }
  (p.contentBlocks ? [] : p.gallery ?? []).forEach((m) => add(m, isFit(m)));
  for (const m of list) { const i = new Image(); i.decoding = 'async'; if (m.sm) { i.srcset = `${m.sm} 1400w, ${m.src} ${m.width}w`; i.sizes = sizesOf(m, !!m.fit); } i.src = m.sm ?? m.src; }
}

function linkButton(href: string, label: string, light = false, newTab = true) {
  // mesmo HTML de components/ui/AnimatedButton.astro
  return `<a class="fbtn fbtn--${light ? 'light' : 'dark'}" data-icon="external" href="${esc(href)}"${newTab ? ' target="_blank" rel="noopener noreferrer"' : ''}>`
    + '<svg class="fbtn__star" viewBox="0 0 96 107" aria-hidden="true" focusable="false"><path d="M48 0C53 34 62 46 96 53.5C62 61 53 73 48 107C43 73 34 61 0 53.5C34 46 43 34 48 0Z"/></svg>'
    + `<span class="fbtn__label">${esc(label)}</span>`
    + '<span class="fbtn__go" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M7 17 17 7M7 7h10v10"/></svg></span>'
    + `<span class="visually-hidden">${newTab ? ui().newTab : ui().contactOpts}</span></a>`;
}

function block(p: Item, b: ContentBlock): string {
  switch (b.type) {
    case 'image':
      return `<figure class="pb pb-image${b.inset ? ' pb-image--inset' : ''}${!b.wide && isFit(b.image) ? ' pb-image--fit' : ''}" style="--nw:${b.image.width};--ar:${b.image.width / b.image.height}${b.bg ? `;--b-bg:${esc(color(p, b.bg))}` : ''}">${img(b.image, '', undefined, !b.wide && isFit(b.image))}${b.caption ? `<figcaption class="pb-caption">${esc(b.caption)}</figcaption>` : ''}</figure>`;
    case 'images':
      return `<figure class="pb"${style(p, b.bg)}><div class="pb-images pb-images--${b.layout}">${b.images.map((m) => img(m)).join('')}</div>${b.caption ? `<figcaption class="pb-caption">${esc(b.caption)}</figcaption>` : ''}</figure>`;
    case 'shapes': {
      const label = b.label ? `<p class="pb-kicker">${esc(b.label)}</p>` : '';
      return `<div class="pb pb-shapes${b.layout === 'collage' ? ' pb-shapes--collage' : ''}${b.rings ? ' pb-rings' : ''}"${style(p, b.bg, b.color)}>${label}${b.images.map((m, i) => img(m, `pb-shape--${b.shapes[i % b.shapes.length]}`, b.positions?.[i])).join('')}</div>`;
    }
    case 'feature': {
      const grad = b.titleGradient ? ` class="pb-grad" style="--g:linear-gradient(90deg, ${b.titleGradient.map(esc).join(', ')})"` : b.titleColor ? ` style="color:${esc(color(p, b.titleColor))}"` : '';
      return `<figure class="pb pb-feature${b.layout === 'split' ? ' pb-feature--split' : ''}"${style(p, b.bg, b.color)}>${img(b.image, 'pb-feature__img')}<figcaption>${b.kicker ? `<p class="pb-kicker">${esc(b.kicker)}</p>` : ''}<h3${grad}>${esc(b.title)}</h3>${b.body.map((t) => `<p>${esc(t)}</p>`).join('')}</figcaption></figure>`;
    }
    case 'band':
      return `<p class="pb pb-band" style="--g:linear-gradient(90deg, ${b.gradient.map(esc).join(', ')});${b.color ? `color:${esc(color(p, b.color))}` : ''}">${esc(b.text)}</p>`;
    case 'text':
      return `<div class="pb pb-text${b.align === 'center' ? ' pb-text--center' : ''}"${style(p, b.bg, b.color)}>${b.title ? `<h3>${esc(b.title)}</h3>` : ''}${b.body.map((t) => `<p>${esc(t)}</p>`).join('')}</div>`;
    case 'highlight':
      return `<p class="pb pb-highlight"${style(p, b.bg, b.color)}>${esc(b.text)}</p>`;
    case 'pages':
      return `<div class="pb pb-pages">${b.title ? `<p class="pb-pages__title">${esc(b.title)}</p>` : ''}${b.pages.map((m) => img(m)).join('')}${b.download ? `<div class="pb-pages__dl"><a href="${esc(b.download.href)}" download>${esc(b.download.label)}</a></div>` : ''}</div>`;
    case 'video':
      if (b.embed) {
        // o player externo só carrega quando a pessoa clica (nada do YouTube/Instagram é baixado antes disso)
        const inner = b.poster
          ? `<img src="${esc(b.poster)}" alt="" loading="eager" fetchpriority="high" decoding="async"><span class="pb-video__icon" aria-hidden="true"></span>`
          : `<span class="pb-video__icon" aria-hidden="true"></span><span class="pb-video__hint">${ui().tapVideo}</span>`;
        const frame = `<button type="button" class="pb-video__play${b.poster ? '' : ' pb-video__play--plain'}" data-embed="${esc(b.embed)}" data-title="${esc(b.title)}" aria-label="${esc(ui().playVideo + b.title)}">${inner}</button>`;
        const watch = b.watch ? `<a class="pb-video__watch" href="${esc(b.watch)}" target="_blank" rel="noopener noreferrer">${esc(b.watchLabel ?? ui().watchYouTube)}</a>` : '';
        const tall = (b.height ?? 9) > (b.width ?? 16);
        return `<div class="pb pb-video${tall ? ' pb-video--tall' : ''}"${style(p, b.bg)}><div class="pb-video__frame" style="--ar:${b.width ?? 16} / ${b.height ?? 9}">${frame}</div>${watch}</div>`;
      }
      // vídeo próprio; com width, fica no tamanho original e centralizado (timelapses de 576 px não esticam)
      return `<div class="pb pb-video${b.width ? ' pb-video--fit' : ''}"${style(p, b.bg)}><video controls playsinline preload="none"${b.width ? ` style="--vw:${b.width}px"` : ''}${b.poster ? ` poster="${esc(b.poster)}"` : ''} src="${esc(b.src ?? '')}" aria-label="${esc(b.title)}"></video></div>`;
    case 'quote': {
      const card = b.card ? `;--q-card:${esc(color(p, b.card))}` : '';
      const acc = b.accent ? `;--q-acc:${esc(color(p, b.accent))}` : '';
      const st = style(p, b.bg, b.color).replace(/"$/, `${card}${acc}"`) || ` style="${(card + acc).slice(1)}"`;
      return `<figure class="pb pb-quote"${st}><div class="pb-quote__card"><blockquote><p>“${esc(b.text)}”</p></blockquote>`
        + `<figcaption><span class="pb-quote__avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5"/></svg></span>`
        + `<span><strong>${esc(b.author)}</strong>${b.role ? `<span>${esc(b.role)}</span>` : ''}</span></figcaption></div></figure>`;
    }
    case 'stats':
      return `<div class="pb pb-stats"${style(p, b.bg, b.color)}><div class="pb-stats__grid">${b.items.map((s) => `<p style="margin:0"><span class="pb-stats__v">${esc(s.value)}</span><span class="pb-stats__l">${esc(s.label)}</span></p>`).join('')}</div>${b.note ? `<p class="pb-stats__note">${esc(b.note)}</p>` : ''}</div>`;
    case 'link':
      return `<div class="pb pb-link"${style(p, b.bg)}>${linkButton(b.href, b.label, b.light)}</div>`;
  }
}

function render(p: Item) {
  imgCount = 0;
  dialog!.classList.remove('pm--info');
  dialog!.querySelector<HTMLElement>('[data-pm-meta]')!.hidden = false;
  const q = (s: string) => dialog!.querySelector<HTMLElement>(s)!;
  q('[data-pm-date]').textContent = p.title;
  const time = q('[data-pm-time]');
  time.textContent = p.dateLabel;
  time.setAttribute('datetime', p.date);
  // o título já aparece no topo, junto do nome; aqui fica só para leitores de tela
  q('[data-pm-title]').textContent = p.title;
  q('[data-pm-title]').classList.add('visually-hidden');
  q('[data-pm-desc]').innerHTML = p.description.map((t) => `<p>${esc(t)}</p>`).join('');
  // Ferramentas e técnica (sem técnica informada, a categoria) em pílulas ligadas por linhas e estrelas, como as Habilidades do currículo.
  // "Cliente" e "Minha atuação" não aparecem mais na ficha (pedido do Armenson, 22/12): já costumam estar no texto.
  const star = `<span class="pm-chips__link" aria-hidden="true"><i></i><img src="${esc(dialog!.dataset.star ?? '')}" alt="" width="96" height="107"></span>`;
  const chips = (items: string[]) => `<ul class="pm-chips">${items.map((t, i) => `<li>${i ? star : ''}<span class="pm-chips__pill">${esc(t)}</span></li>`).join('')}</ul>`;
  const meta: string[] = [];
  if (p.tools?.length) meta.push(`<div class="pm-group"><p class="pm-group__t">${p.tools.length > 1 ? ui().tools : ui().tool}</p>${chips(p.tools)}</div>`);
  const cats = p.techniques ?? p.category.split(/\s+\/\s+/).filter(Boolean);
  meta.push(`<div class="pm-group"><p class="pm-group__t">${p.techniques ? ui().technique : ui().category}</p>${chips(cats)}</div>`);
  q('[data-pm-meta]').innerHTML = meta.join('');

  const blocks: ContentBlock[] = p.contentBlocks ?? (p.gallery ?? []).map((image) => ({ type: 'image', image }) as ContentBlock);
  // botões do projeto (case, feedback...): logo abaixo da ficha; blocos de link do conteúdo também vêm para cá
  const linkList = [...(p.links ?? [])];
  for (const bl of blocks) if (bl.type === 'link' && !linkList.some((l) => l.href === bl.href)) linkList.push({ href: bl.href, label: bl.label });
  const links = q('[data-pm-links]');
  links.innerHTML = linkList.map((l) => linkButton(l.href, l.label, true)).join('');
  links.hidden = !linkList.length;

  // Área das imagens: um bloco por imagem/vídeo, um embaixo do outro; páginas soltas viram uma imagem cada; a faixa de frase acompanha o bloco anterior
  const content = q('[data-pm-content]');
  const pal = p.palette ?? {};
  content.setAttribute('style', Object.entries(pal).map(([k, v]) => `--p-${k}:${esc(String(v))}`).join(';'));
  const slides: { html: string; media: boolean; bg?: string }[] = [];
  for (const bl of blocks) {
    if (bl.type === 'link') continue;
    if (bl.type === 'band' && slides.length) { slides[slides.length - 1].html += block(p, bl); slides[slides.length - 1].media = false; continue; }
    if (bl.type === 'pages') { bl.pages.forEach((m) => slides.push({ html: block(p, { type: 'image', image: m } as ContentBlock), media: true })); continue; }
    const media = bl.type === 'image' || (bl.type === 'video' && !bl.embed);
    slides.push({ html: block(p, bl), media, bg: 'bg' in bl ? (bl as { bg?: string }).bg : undefined });
  }
  for (const d of p.documents ?? []) slides.push({ html: `<div class="pb pb-pages__dl"><a href="${esc(d.href)}" download>${esc(d.label)}</a></div>`, media: false });
  // Só na prévia de aprovação (projetos ainda sem material): aviso neutro em vez de imagens inventadas
  if (!slides.length) slides.push({ html: `<p class="pb-pending">${ui().pending}</p>`, media: false });
  content.innerHTML = slides.map((sl) => `<div class="pm-slide${sl.media ? ' pm-slide--media' : ''}"${style(p, sl.bg)}>${sl.html}</div>`).join('');
  // só artes quadradas ou em pé (e timelapses): a janela acompanha a largura da arte
  const art = blocks.every((bl) => (bl.type === 'image' && !bl.wide && isFit(bl.image)) || (bl.type === 'video' && !bl.embed && !!bl.width))
    ? blocks.find((bl) => bl.type === 'image') : undefined;
  dialog!.classList.toggle('pm--art', !!art);
  if (art?.type === 'image') dialog!.style.setProperty('--art', String(art.image.width / art.image.height));
  q('[data-pm-media]').hidden = false;
}

/**
 * Pílulas: a que abre uma linha nova perde a ligação (linha + estrela) da frente e ganha uma quebra fixa antes dela.
 * Sem a quebra fixa, esconder a ligação deixava a pílula caber de novo na linha de cima, e a seguinte é que ficava solta.
 */
function fixChips() {
  dialog!.querySelectorAll('.pm-chips').forEach((ul) => {
    ul.querySelectorAll('.pm-chips__br').forEach((br) => br.remove());
    let top = -1;
    ul.querySelectorAll<HTMLElement>('li:not(.pm-chips__br)').forEach((li) => {
      li.classList.remove('is-wrap');
      const t = li.getBoundingClientRect().top;
      if (top >= 0 && t > top + 4) {
        li.classList.add('is-wrap');
        const br = document.createElement('li');
        br.className = 'pm-chips__br';
        br.setAttribute('role', 'none');
        li.before(br);
      }
      top = li.getBoundingClientRect().top;
    });
  });
}

/** Imagem que mais ocupa a tela neste momento (é ela que a lupa amplia); null quando só o texto está à vista. */
function imageInView(): HTMLImageElement | null {
  const view = dialog!.querySelector<HTMLElement>('[data-pm-scroll]')!.getBoundingClientRect();
  let best: HTMLImageElement | null = null;
  let most = 0;
  dialog!.querySelectorAll<HTMLImageElement>('img[data-zoom]').forEach((el) => {
    const r = el.getBoundingClientRect();
    const h = Math.min(r.bottom, view.bottom) - Math.max(r.top, view.top);
    if (h > 80 && h * r.width > most) { most = h * r.width; best = el; }
  });
  return best;
}

function updateZoomButton() {
  dialog!.querySelector('[data-pm-zoom]')?.classList.toggle('is-off', !imageInView());
}

function initZoomButton() {
  const btn = dialog!.querySelector<HTMLElement>('[data-pm-zoom]');
  if (!btn) return;
  initZoom();
  const all = () => [...dialog!.querySelectorAll<HTMLImageElement>('img[data-zoom]')];
  btn.addEventListener('click', () => { const el = imageInView(); if (el) openZoom(all(), el, btn); });
  // clique na própria imagem: amplia no ponto clicado
  dialog!.addEventListener('click', (e) => {
    const el = e.target as HTMLElement;
    if (el.matches('img[data-zoom]')) openZoom(all(), el as HTMLImageElement, btn, { x: e.clientX, y: e.clientY });
  });
  let frame = 0;
  const later = () => { frame ||= requestAnimationFrame(() => { frame = 0; if (dialog!.open) updateZoomButton(); }); };
  dialog!.querySelector('[data-pm-scroll]')!.addEventListener('scroll', later, { passive: true });
  window.addEventListener('resize', later, { passive: true });
}

function lockPage(on: boolean) {
  const root = document.documentElement;
  if (on) {
    root.dataset.scrollY = String(window.scrollY);
    root.style.background = '#171717'; // a faixa reservada para a barra de rolagem escurece junto
    root.style.overflow = 'hidden'; // a barra de rolagem mantém o espaço (scrollbar-gutter), nada se mexe
  } else {
    root.style.overflow = '';
    root.style.background = '';
    const y = Number(root.dataset.scrollY ?? window.scrollY);
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
  }
}

/**
 * Endereço da barra do navegador: com o projeto aberto, é o link dele; ao fechar, volta ao da página inicial.
 * (A prévia de aprovação retira data-pm-home: lá os arquivos são soltos e o endereço não pode mudar.)
 */
function setAddress(p: Item | null) {
  const home = dialog!.dataset.pmHome;
  if (home) history.replaceState(history.state, '', p ? new URL(p.url).pathname : home);
}

export function openProject(id: string, from?: HTMLElement) {
  const p = projects.find((x) => x.id === id);
  if (!dialog || !p) return;
  render(p);
  shown = p;
  setAddress(p);
  show(from);
}

/** Política de Privacidade / Acessibilidade: mesmo modal (mesmo fechamento, foco e bloqueio da página), só com texto. */
export function openInfo(id: string, from?: HTMLElement) {
  const page = infoPages.find((x) => x.id === id);
  if (!dialog || !page) return;
  const q = (s: string) => dialog!.querySelector<HTMLElement>(s)!;
  dialog.classList.add('pm--info');
  dialog.classList.remove('pm--art');
  const time = q('[data-pm-date]');
  time.textContent = page.updated;
  q('[data-pm-title]').textContent = page.title;
  q('[data-pm-title]').classList.remove('visually-hidden');
  q('[data-pm-desc]').innerHTML = page.sections.map((sec) =>
    (sec.title ? `<h3>${esc(sec.title)}</h3>` : '')
    + (sec.paragraphs ?? []).map((t) => `<p>${esc(t)}</p>`).join('')
    + (sec.list ? `<ul>${sec.list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '')).join('');
  const meta = q('[data-pm-meta]');
  meta.innerHTML = '';
  meta.hidden = true;
  const links = q('[data-pm-links]');
  links.innerHTML = linkButton(contact.mailto, ui().contactBtn, false, false);
  links.hidden = false;
  const content = q('[data-pm-content]');
  content.removeAttribute('style');
  content.innerHTML = '';
  q('[data-pm-media]').hidden = true;
  show(from);
}

function show(from?: HTMLElement) {
  if (!dialog) return;
  window.clearTimeout(closing);
  // reaberto durante a animação de fechamento: cancela o fechamento por completo
  // (sem isto o modal ficava preso, sem fechar pelo X nem pelo ESC)
  dialog.classList.remove('is-closing');
  opener = from ?? null;
  if (!dialog.open) {
    lockPage(true);
    dialog.showModal();
    openedAt = performance.now();
  }
  // sempre no topo. Só funciona com o modal já visível: fechado (display: none), o navegador ignora
  // o scrollTop e, ao reabrir, devolve a rolagem do projeto anterior
  const scroller = dialog.querySelector<HTMLElement>('[data-pm-scroll]')!;
  scroller.scrollTop = 0;
  // foco na área que rola: setas, espaço e Page Down já funcionam ao abrir
  scroller.classList.add('is-auto'); // foco automático: sem contorno até a pessoa navegar
  scroller.focus({ preventScroll: true });
  scroller.addEventListener('blur', () => scroller.classList.remove('is-auto'), { once: true });
  updateZoomButton();
  fixChips();
  requestAnimationFrame(() => requestAnimationFrame(() => dialog!.classList.add('is-open')));
}

export function closeProject() {
  if (!dialog?.open || dialog.classList.contains('is-closing')) return;
  dialog.classList.remove('is-open');
  dialog.classList.add('is-closing');
  const reduce = !document.documentElement.classList.contains('motion-on');
  closing = window.setTimeout(() => dialog!.close(), reduce ? 0 : DURATION); // o resto acontece em onClosed
}

/**
 * Arrumação depois que o modal fecha, por qualquer caminho: X, ESC, clique fora ou o próprio navegador
 * (o botão/gesto "voltar" do Android e um segundo ESC rápido podem fechar o <dialog> direto, sem passar
 * pela animação). Sem isto, nesses casos a página de fundo ficava travada, sem rolar.
 */
function onClosed() {
  window.clearTimeout(closing);
  dialog!.classList.remove('is-open', 'is-closing');
  // para qualquer vídeo que esteja tocando
  dialog!.querySelectorAll('.pb-video iframe, .pb-video video').forEach((v) => v.remove());
  lockPage(false);
  if (shown) setAddress(null);
  shown = null;
  opener?.focus({ preventScroll: true });
  opener = null;
}

export function initProjectModal() {
  dialog = document.querySelector<HTMLDialogElement>('[data-pm]');
  const data = document.getElementById('project-data');
  if (!dialog || !data) return;
  try { projects = JSON.parse(data.textContent || '[]'); } catch { projects = []; }
  try { infoPages = JSON.parse(document.getElementById('info-data')?.textContent || '[]'); } catch { infoPages = []; }

  document.querySelectorAll<HTMLElement>('[data-project]').forEach((card) => {
    card.addEventListener('click', () => openProject(card.dataset.project!, card));
    const pre = () => warm(projects.find((x) => x.id === card.dataset.project));
    card.addEventListener('pointerenter', pre, { passive: true });
    card.addEventListener('touchstart', pre, { passive: true });
    card.addEventListener('focus', pre);
  });
  // Primeiro de todos os cliques da janela (fase de captura):
  dialog.addEventListener('click', (e) => {
    if (!e.detail) return; // teclado
    if (dialog!.classList.contains('is-closing')) {
      // a janela ainda está sumindo e o clique já foi em outro card: abre esse projeto em vez de perder o clique
      e.preventDefault();
      e.stopPropagation();
      const top = document.querySelector('[data-nav]')?.getBoundingClientRect().bottom ?? 0;
      const card = e.clientY > top && [...document.querySelectorAll<HTMLElement>('[data-project]')].find((c) => {
        const r = c.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      if (card) { openedAt = performance.now(); openProject(card.dataset.project!, card); }
    } else if (performance.now() - openedAt < SETTLE) {
      // clique duplo no card: o 2º clique caía na janela e a fechava, ampliava a imagem ou abria um link
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  dialog.querySelector('[data-pm-close]')?.addEventListener('click', closeProject);
  dialog.querySelector<HTMLElement>('[data-pm-share]')?.addEventListener('click', (e) => {
    if (shown) openShare({ title: shown.title, url: shown.url }, e.currentTarget as HTMLElement);
  });
  dialog.addEventListener('close', onClosed);
  // largura do texto mudou (fonte carregou, tela girou): refaz as ligações das pílulas
  let metaW = 0;
  const meta = dialog.querySelector<HTMLElement>('[data-pm-meta]');
  if (meta && 'ResizeObserver' in window) new ResizeObserver(([e]) => {
    const w = Math.round(e.contentRect.width);
    if (w && w !== metaW) { metaW = w; fixChips(); }
  }).observe(meta);
  document.fonts?.ready.then(() => { if (dialog!.open) fixChips(); });
  // tela girada/redimensionada: refaz as ligações das pílulas
  window.addEventListener('resize', () => { if (dialog!.open) fixChips(); }, { passive: true });
  // ESC: fecha com a mesma animação
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); closeProject(); });
  // clique no fundo escuro (fora da caixa)
  dialog.addEventListener('click', (e) => {
    const el = e.target as HTMLElement;
    const side = el.matches('[data-pm-scroll]') && e.clientX < el.getBoundingClientRect().left + el.clientLeft + el.clientWidth; // fora da barra de rolagem
    if (el === dialog || (side && !dialog!.classList.contains('pm--info'))) closeProject();
  });
  initZoomButton();
  // vídeo externo: troca a capa pelo player só depois do clique
  dialog.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.pb-video__play');
    if (!btn) return;
    const f = document.createElement('iframe');
    f.src = btn.dataset.embed + (btn.dataset.embed!.includes('?') ? '&' : '?') + 'autoplay=1';
    f.title = btn.dataset.title || '';
    f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    btn.replaceWith(f);
    f.focus();
  });
  // Endereço próprio do projeto (/projetos/<id>/): já abre com ele. Ao fechar, a pessoa fica na galeria, no card dele.
  const first = dialog.dataset.pmOpen;
  if (first) {
    const card = document.querySelector<HTMLElement>(`[data-project="${first}"]`);
    openProject(first, card ?? undefined);
    dialog.addEventListener('close', () => {
      const target = card?.offsetParent ? card : document.getElementById('projetos');
      target?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: target === card ? 'center' : 'start' });
    }, { once: true });
  }
}
