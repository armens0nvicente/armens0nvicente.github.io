/**
 * Janela de recursos arrastável (computador): segurando o topo, o painel vai para qualquer lugar da tela.
 * Posição inicial: à direita. O deslocamento usa a propriedade translate (não mexe no layout) e nunca deixa
 * a janela sair da tela, nem ao redimensionar. Volta à direita ao recarregar a página.
 * No celular o painel continua subindo de baixo, sem arrastar. Mover a janela é opcional: tudo funciona sem isso.
 */
const desktop = () => matchMedia('(min-width: 768px)').matches;

export function initPanelDrag(panel: HTMLElement) {
  const handle = panel.querySelector<HTMLElement>('[data-a11y-drag]');
  if (!handle) return;
  let dx = 0, dy = 0;
  let start: { x: number; y: number; dx: number; dy: number; rect: DOMRect } | null = null;

  const set = (x: number, y: number) => {
    dx = x; dy = y;
    panel.style.translate = dx || dy ? `${dx}px ${dy}px` : '';
  };
  // mantém a janela inteira dentro da tela (margem de 8 px)
  const clamp = (x: number, y: number, rect: DOMRect, baseX: number, baseY: number) => {
    const m = 8;
    const left0 = rect.left - baseX, top0 = rect.top - baseY; // posição sem deslocamento
    const minX = m - left0, maxX = window.innerWidth - m - rect.width - left0;
    const minY = m - top0, maxY = window.innerHeight - m - rect.height - top0;
    return [Math.min(maxX, Math.max(minX, x)), Math.min(maxY, Math.max(minY, y))];
  };

  handle.addEventListener('pointerdown', (e) => {
    if (!desktop() || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    start = { x: e.clientX, y: e.clientY, dx, dy, rect: panel.getBoundingClientRect() };
    handle.setPointerCapture(e.pointerId);
    panel.classList.add('is-dragging');
  });
  handle.addEventListener('pointermove', (e) => {
    if (!start) return;
    const [x, y] = clamp(start.dx + e.clientX - start.x, start.dy + e.clientY - start.y, start.rect, start.dx, start.dy);
    set(x, y);
  });
  const end = (e: PointerEvent) => {
    if (!start) return;
    start = null;
    panel.classList.remove('is-dragging');
    if (handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId);
  };
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);

  // tela redimensionada (ou passou para o layout do celular): a janela volta para dentro da tela
  window.addEventListener('resize', () => {
    if (!desktop()) return set(0, 0);
    if (panel.hidden || (!dx && !dy)) return;
    const rect = panel.getBoundingClientRect();
    const [x, y] = clamp(dx, dy, rect, dx, dy);
    set(x, y);
  });
}
