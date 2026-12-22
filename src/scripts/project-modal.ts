import type { Project, ContentBlock, Media } from '../data/projects';
import type { InfoPage } from '../data/legal';
import { ui } from '../i18n/client';
import { contact } from '../config/contact';

/**
 * Modal dos projetos: abre pelo card (clique, toque, Enter/Espaço), fecha pelo X, ESC ou clique fora.
 * Usa o <dialog> nativo (foco preso dentro, fundo inerte para leitores de tela).
 * Enquanto aberto, a página de fundo não rola e mantém a posição; ao fechar, o foco volta ao card.
 * O conteúdo interno é montado na abertura: imagens internas só são baixadas nessa hora (e em sequência, com lazy).
 */
type Item = Project & { dateLabel: string };

const DURATION = 300;
let dialog: HTMLDialogElement | null = null;
let opener: HTMLElement | null = null;
let closing = 0;
let projects: Item[] = [];
let infoPages: InfoPage[] = [];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const color = (p: Item, v?: string) => (!v ? '' : v in (p.palette ?? {}) ? `var(--p-${v})` : v);
const style = (p: Item, bg?: string, c?: string) => {
  const s = [bg && `--b-bg:${esc(color(p, bg))}`, c && `--b-color:${esc(color(p, c))}`].filter(Boolean).join(';');
  return s ? ` style="${s}"` : '';
};
// As 2 primeiras imagens de cada projeto carregam na hora e com prioridade; as demais, conforme a rolagem.
let imgCount = 0;
const SIZES = '(max-width: 639px) 100vw, 680px';
const img = (m: Media & { sm?: string }, cls = '', pos?: string) => {
  const first = imgCount++ < 2;
  const src = m.sm ?? m.src;
  const set = m.sm ? ` srcset="${esc(m.sm)} 1400w, ${esc(m.src)} ${m.width}w" sizes="${SIZES}"` : '';
  return `<img${cls ? ` class="${cls}"` : ''} src="${esc(src)}"${set} alt="${esc(m.alt)}" width="${m.width}" height="${m.height}"`
    + `${pos ? ` style="object-position:${esc(pos)}"` : ''} ${first ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};

/** Começa a baixar as primeiras imagens de um projeto antes do clique (mouse em cima, foco ou toque). */
const warmed = new Set<string>();
function warm(p?: Item) {
  if (!p || warmed.has(p.id)) return;
  warmed.add(p.id);
  const list: (Media & { sm?: string })[] = [];
  const add = (m?: Media) => { if (m && list.length < 2) list.push(m); };
  for (const b of p.contentBlocks ?? []) {
    if (b.type === 'image' || b.type === 'feature') add(b.image);
    else if (b.type === 'images' || b.type === 'shapes') b.images.forEach(add);
    else if (b.type === 'pages') b.pages.forEach(add);
    else if (b.type === 'video' && b.poster) add({ src: b.poster, alt: '', width: 1, height: 1 });
  }
  (p.contentBlocks ? [] : p.gallery ?? []).forEach(add);
  for (const m of list) { const i = new Image(); i.decoding = 'async'; if (m.sm) { i.srcset = `${m.sm} 1400w, ${m.src} ${m.width}w`; i.sizes = SIZES; } i.src = m.sm ?? m.src; }
}

const arrow = (d: string) => `<svg class="fbtn__arr %" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
function linkButton(href: string, label: string, light = false, newTab = true) {
  const d = 'M7 17 17 7M7 7h10v10';
  return `<a class="fbtn fbtn--${light ? 'light' : 'dark'} is-in is-done" href="${esc(href)}"${newTab ? ' target="_blank" rel="noopener noreferrer"' : ''}>`
    + arrow(d).replace('%', 'fbtn__arr--in')
    + `<span class="fbtn__lw"><span class="fbtn__label">${esc(label)}</span></span><span class="fbtn__circle" aria-hidden="true"></span>`
    + arrow(d).replace('%', 'fbtn__arr--out')
    + `<span class="visually-hidden">${newTab ? ui().newTab : ui().contactOpts}</span></a>`;
}

function block(p: Item, b: ContentBlock): string {
  switch (b.type) {
    case 'image':
      return `<figure class="pb pb-image${b.inset ? ' pb-image--inset' : ''}"${style(p, b.bg)}>${img(b.image)}${b.caption ? `<figcaption class="pb-caption">${esc(b.caption)}</figcaption>` : ''}</figure>`;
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
  const time = q('[data-pm-date]');
  time.textContent = p.dateLabel;
  time.setAttribute('datetime', p.date);
  q('[data-pm-title]').textContent = p.title;
  q('[data-pm-desc]').innerHTML = p.description.map((t) => `<p>${esc(t)}</p>`).join('');
  // Categoria e ferramentas em pílulas ligadas por linhas e estrelas, como as Habilidades do currículo.
  // "Cliente" e "Minha atuação" não aparecem mais na ficha (pedido do Armenson, 22/12): já costumam estar no texto.
  const star = `<span class="pm-chips__link" aria-hidden="true"><i></i><img src="${esc(dialog!.dataset.star ?? '')}" alt="" width="96" height="107"></span>`;
  const chips = (items: string[]) => `<ul class="pm-chips">${items.map((t, i) => `<li>${i ? star : ''}<span class="pm-chips__pill">${esc(t)}</span></li>`).join('')}</ul>`;
  const meta: string[] = [];
  const cats = p.category.split(/\s+\/\s+/).filter(Boolean);
  meta.push(`<div class="pm-group"><p class="pm-group__t">${ui().category}</p>${chips(cats)}</div>`);
  if (p.tools?.length) meta.push(`<div class="pm-group"><p class="pm-group__t">${p.tools.length > 1 ? ui().tools : ui().tool}</p>${chips(p.tools)}</div>`);
  q('[data-pm-meta]').innerHTML = meta.join('');

  const blocks: ContentBlock[] = p.contentBlocks ?? (p.gallery ?? []).map((image) => ({ type: 'image', image }) as ContentBlock);
  // botões do projeto (case, feedback...): logo abaixo da ficha; blocos de link do conteúdo também vêm para cá
  const linkList = [...(p.links ?? [])];
  for (const bl of blocks) if (bl.type === 'link' && !linkList.some((l) => l.href === bl.href)) linkList.push({ href: bl.href, label: bl.label });
  const links = q('[data-pm-links]');
  links.innerHTML = linkList.map((l) => linkButton(l.href, l.label)).join('');
  links.hidden = !linkList.length;

  // Carrossel: cada imagem ou vídeo vira um slide; páginas soltas viram um slide cada; a faixa de frase acompanha o slide anterior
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
  const total = slides.length;
  content.innerHTML = slides.map((sl, i) => `<div class="pm-slide${sl.media ? ' pm-slide--media' : ''}" role="group" aria-roledescription="slide" aria-label="${ui().slideOf(i + 1, total)}"${style(p, sl.bg)}>${sl.html}</div>`).join('');
  const media = q('[data-pm-media]');
  media.hidden = false;
  media.classList.toggle('is-single', total < 2);
  q('[data-pm-dots]').innerHTML = total > 1 ? slides.map(() => '<i></i>').join('') : '';
  const first = blocks.find((bl) => bl.type === 'image' || bl.type === 'video');
  const fw = first?.type === 'image' ? first.image.width : first?.type === 'video' ? first.width ?? 16 : 1;
  const fh = first?.type === 'image' ? first.image.height : first?.type === 'video' ? first.height ?? 9 : 1;
  media.style.setProperty('--ar', String(Math.min(1.25, Math.max(0.5236, fh / fw))));
  content.scrollLeft = 0;
  slideTo(0, false);
  q('[data-pm-intro]').scrollTop = 0;
  q('[data-pm-scroll]').scrollTop = 0;
}

/** Pílulas: a que abre uma linha nova esconde a ligação (linha + estrela) da frente. */
function fixChips() {
  dialog!.querySelectorAll('.pm-chips').forEach((ul) => {
    let top = -1;
    ul.querySelectorAll('li').forEach((li) => {
      li.classList.remove('is-wrap');
      const t = (li.querySelector('.pm-chips__pill') as HTMLElement).offsetTop;
      if (top >= 0 && t > top + 4) li.classList.add('is-wrap');
      top = t;
    });
  });
}

/* ---------- Carrossel (rolagem horizontal com encaixe; setas e pontos acompanham) ---------- */
let current = 0;
const track = () => dialog!.querySelector<HTMLElement>('[data-pm-content]')!;
const slideCount = () => track().children.length;
function mark(i: number) {
  current = i;
  const n = slideCount();
  dialog!.querySelectorAll('[data-pm-dots] i').forEach((d, k) => d.classList.toggle('is-on', k === i));
  dialog!.querySelector<HTMLButtonElement>('[data-pm-prev]')!.hidden = i <= 0;
  dialog!.querySelector<HTMLButtonElement>('[data-pm-next]')!.hidden = i >= n - 1;
  dialog!.querySelector<HTMLElement>('[data-pm-count]')!.textContent = n > 1 ? ui().slideOf(i + 1, n) : '';
  // pausa os vídeos que saíram da tela
  Array.from(track().children).forEach((sl, k) => { if (k !== i) sl.querySelectorAll('video').forEach((v) => v.pause()); });
}
function slideTo(i: number, smooth = true) {
  const t = track();
  const n = slideCount();
  if (!n) return;
  i = Math.max(0, Math.min(n - 1, i));
  const reduce = !document.documentElement.classList.contains('motion-on');
  t.scrollTo({ left: i * t.clientWidth, behavior: smooth && !reduce ? 'smooth' : ('instant' as ScrollBehavior) });
  mark(i);
}
let scrollRaf = 0;
function onTrackScroll() {
  cancelAnimationFrame(scrollRaf);
  scrollRaf = requestAnimationFrame(() => {
    const t = track();
    const i = Math.round(t.scrollLeft / Math.max(1, t.clientWidth));
    if (i !== current) mark(i);
  });
}

function lockPage(on: boolean) {
  const root = document.documentElement;
  if (on) {
    root.dataset.scrollY = String(window.scrollY);
    root.style.overflow = 'hidden'; // a barra de rolagem mantém o espaço (scrollbar-gutter), nada se mexe
  } else {
    root.style.overflow = '';
    const y = Number(root.dataset.scrollY ?? window.scrollY);
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
  }
}

export function openProject(id: string, from?: HTMLElement) {
  const p = projects.find((x) => x.id === id);
  if (!dialog || !p) return;
  render(p);
  show(from);
}

/** Política de Privacidade / Acessibilidade: mesmo modal (mesmo fechamento, foco e bloqueio da página), só com texto. */
export function openInfo(id: string, from?: HTMLElement) {
  const page = infoPages.find((x) => x.id === id);
  if (!dialog || !page) return;
  const q = (s: string) => dialog!.querySelector<HTMLElement>(s)!;
  dialog.classList.add('pm--info');
  const time = q('[data-pm-date]');
  time.textContent = page.updated;
  time.removeAttribute('datetime');
  q('[data-pm-title]').textContent = page.title;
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
  q('[data-pm-scroll]').scrollTop = 0;
  q('[data-pm-intro]').scrollTop = 0;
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
  }
  dialog.querySelector<HTMLElement>('[data-pm-close]')?.focus({ preventScroll: true });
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
  dialog.querySelector('[data-pm-close]')?.addEventListener('click', closeProject);
  dialog.addEventListener('close', onClosed);
  dialog.querySelector('[data-pm-prev]')?.addEventListener('click', () => slideTo(current - 1));
  dialog.querySelector('[data-pm-next]')?.addEventListener('click', () => slideTo(current + 1));
  track().addEventListener('scroll', onTrackScroll, { passive: true });
  // setas do teclado trocam a imagem (fora de campos e do player de vídeo)
  dialog.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (dialog!.classList.contains('pm--info') || (e.target as HTMLElement).closest('video, iframe, input, textarea')) return;
    e.preventDefault();
    slideTo(current + (e.key === 'ArrowRight' ? 1 : -1));
  });
  // tela girada/redimensionada: mantém o slide atual encaixado
  window.addEventListener('resize', () => { if (dialog!.open && !dialog!.classList.contains('pm--info')) { slideTo(current, false); fixChips(); } }, { passive: true });
  // ESC: fecha com a mesma animação
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); closeProject(); });
  // clique no fundo escuro (fora da caixa)
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeProject(); });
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
}
