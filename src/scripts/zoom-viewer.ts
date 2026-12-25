/**
 * Lupa dos projetos: mostra uma imagem do projeto em tela cheia, com zoom e arraste.
 * A imagem é posicionada só com transform (x, y e escala); escala 1 = imagem inteira na tela.
 */
let dialog: HTMLDialogElement | null = null;
let stage: HTMLElement;
let img: HTMLImageElement;
let list: HTMLImageElement[] = [];
let index = 0;
let first = 0;
let opener: HTMLElement | null = null;
let timer = 0;
// tamanho da imagem inteira na tela, posição e escala atuais
let fw = 0, fh = 0, x = 0, y = 0, s = 1, max = 4;

const BAR = 88; // espaço dos botões, embaixo
const STEP = 1.5;
const q = <T extends HTMLElement>(sel: string) => dialog!.querySelector<T>(sel)!;
const natural = (el: HTMLImageElement) => ({ w: Number(el.getAttribute('width')), h: Number(el.getAttribute('height')) });

function draw(smooth = false) {
  const W = stage.clientWidth, H = stage.clientHeight;
  const w = fw * s, h = fh * s;
  // menor que a tela: centralizada; maior: nunca descola das bordas (embaixo sobra o espaço dos botões)
  x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, x));
  y = h <= H - BAR ? (H - BAR - h) / 2 : Math.min(0, Math.max(H - BAR - h, y));
  img.classList.toggle('is-smooth', smooth);
  img.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  stage.classList.toggle('is-zoomed', s > 1.01);
  q('[data-zv-level]').textContent = `${Math.round(s * 100)}%`;
  q('[data-zv-out]').setAttribute('aria-disabled', String(s <= 1.001));
  q('[data-zv-in]').setAttribute('aria-disabled', String(s >= max - 0.001));
}

/** Muda a escala mantendo parado o ponto (px, py) da tela. */
function zoomTo(next: number, px = stage.clientWidth / 2, py = (stage.clientHeight - BAR) / 2, smooth = true) {
  next = Math.min(max, Math.max(1, next));
  x = px - ((px - x) * next) / s;
  y = py - ((py - y) * next) / s;
  s = next;
  draw(smooth);
}

/** Calcula o tamanho da imagem inteira na tela. */
function fit() {
  const n = natural(list[index]);
  const k = Math.min(stage.clientWidth / n.w, (stage.clientHeight - BAR) / n.h, 1.35);
  fw = n.w * k;
  fh = n.h * k;
  max = Math.max(4, 2 / k);
  img.style.width = `${fw}px`;
  img.style.height = `${fh}px`;
}

function load(i: number) {
  index = i;
  const from = list[i];
  const full = from.dataset.zoom!;
  img.alt = from.alt;
  // mostra na hora a versão já baixada e troca pela original quando ela chegar
  img.src = from.currentSrc || from.src;
  const big = new Image();
  big.src = full;
  big.decode().then(() => { if (dialog!.open && list[index] === from) img.src = full; }).catch(() => { /* fica a versão menor */ });
  q('[data-zv-count]').textContent = `${i + 1} / ${list.length}`;
  q('[data-zv-prev]').setAttribute('aria-disabled', String(i === 0));
  q('[data-zv-next]').setAttribute('aria-disabled', String(i === list.length - 1));
  fit();
}

/** Outra imagem do projeto, no mesmo zoom e centralizada. */
function go(d: number) {
  const i = index + d;
  if (i < 0 || i >= list.length) return;
  load(i);
  s = Math.min(s, max);
  x = (stage.clientWidth - fw * s) / 2;
  y = (stage.clientHeight - BAR - fh * s) / 2;
  draw();
}

/** Abre já ampliado em relação ao tamanho visto na janela do projeto, no ponto clicado (ou no centro do que está à vista). */
export function openZoom(images: HTMLImageElement[], el: HTMLImageElement, from: HTMLElement, at?: { x: number; y: number }) {
  if (!dialog) return;
  window.clearTimeout(timer);
  list = images;
  opener = from;
  first = images.indexOf(el);
  dialog.classList.toggle('is-one', images.length < 2);
  const r = el.getBoundingClientRect();
  if (!dialog.open) dialog.showModal();
  load(first);
  const W = stage.clientWidth, H = stage.clientHeight - BAR;
  const mid = at ?? { x: W / 2, y: (Math.max(r.top, 0) + Math.min(r.bottom, stage.clientHeight)) / 2 };
  const u = Math.min(1, Math.max(0, (mid.x - r.left) / r.width));
  const v = Math.min(1, Math.max(0, (mid.y - r.top) / r.height));
  s = Math.min(max, Math.max(1.5, (r.width * 1.6) / fw));
  x = W / 2 - u * fw * s;
  y = H / 2 - v * fh * s;
  draw();
  q('[data-zv-in]').focus({ preventScroll: true });
  requestAnimationFrame(() => dialog!.classList.add('is-open'));
}

function close() {
  if (!dialog?.open) return;
  dialog.classList.remove('is-open');
  timer = window.setTimeout(() => dialog!.close(), document.documentElement.classList.contains('motion-on') ? 200 : 0);
}

export function initZoom() {
  dialog = document.querySelector<HTMLDialogElement>('[data-zv]');
  if (!dialog) return;
  stage = q('[data-zv-stage]');
  img = q<HTMLImageElement>('[data-zv-img]');
  const d = dialog;

  q('[data-zv-in]').addEventListener('click', () => zoomTo(s * STEP));
  q('[data-zv-out]').addEventListener('click', () => zoomTo(s / STEP));
  q('[data-zv-reset]').addEventListener('click', () => zoomTo(1));
  q('[data-zv-prev]').addEventListener('click', () => go(-1));
  q('[data-zv-next]').addEventListener('click', () => go(1));
  q('[data-zv-close]').addEventListener('click', close);
  d.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  d.addEventListener('close', () => {
    window.clearTimeout(timer);
    d.classList.remove('is-open');
    // trocou de imagem na lupa: a apresentação volta na imagem que a pessoa estava vendo
    if (index !== first) list[index]?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
    img.removeAttribute('src');
    pointers.clear();
    opener?.focus({ preventScroll: true });
    opener = null;
  });

  d.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; // zoom do próprio navegador continua valendo
    const zoomed = s > 1.01;
    const pan = (dx: number, dy: number) => { x += dx; y += dy; draw(true); };
    if (e.key === '+' || e.key === '=') zoomTo(s * STEP);
    else if (e.key === '-') zoomTo(s / STEP);
    else if (e.key === '0') zoomTo(1);
    else if (e.key === 'PageDown') go(1);
    else if (e.key === 'PageUp') go(-1);
    else if (e.key === 'ArrowRight') zoomed ? pan(-120, 0) : go(1);
    else if (e.key === 'ArrowLeft') zoomed ? pan(120, 0) : go(-1);
    else if (e.key === 'ArrowDown') pan(0, -120);
    else if (e.key === 'ArrowUp') pan(0, 120);
    else return;
    e.preventDefault();
  });

  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    zoomTo(s * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY, false);
  }, { passive: false });

  // Arrastar (um dedo ou mouse) e pinça (dois dedos). Clique ou toque sem arrastar alterna entre inteira e ampliada.
  const pointers = new Map<number, { x: number; y: number }>();
  let moved = 0;
  let pinched = false;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    if (!pointers.size) { moved = 0; pinched = false; }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size > 1) pinched = true;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('is-drag');
  });
  stage.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const now = { x: e.clientX, y: e.clientY };
    const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const before = Math.hypot(p.x - other.x, p.y - other.y) || 1;
      const after = Math.hypot(now.x - other.x, now.y - other.y);
      x += (now.x - p.x) / 2;
      y += (now.y - p.y) / 2;
      zoomTo((s * after) / before, (now.x + other.x) / 2, (now.y + other.y) / 2, false);
    } else {
      moved += Math.hypot(now.x - p.x, now.y - p.y);
      x += now.x - p.x;
      y += now.y - p.y;
      if (moved > 6) draw();
    }
    pointers.set(e.pointerId, now);
  });
  const up = (e: PointerEvent) => {
    if (!pointers.delete(e.pointerId) || pointers.size) return;
    stage.classList.remove('is-drag');
    if (e.type === 'pointerup' && moved <= 6 && !pinched) zoomTo(s > 1.01 ? 1 : 2, e.clientX, e.clientY);
  };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);

  window.addEventListener('resize', () => { if (d.open) { fit(); draw(); } }, { passive: true });
}
