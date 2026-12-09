/**
 * Desfoque progressivo na parte de baixo da janela (~15% no computador, ~10% no celular).
 * Camadas fixas com backdrop-filter, cada uma recortada por um degradê: o desfoque é maior na borda
 * de baixo e some gradualmente para cima, sem linha de corte e sem cor por cima (a textura do papel
 * continua a mesma, só fica desfocada). Não captura cliques nem rolagem; some no fim da página
 * para o último conteúdo ficar nítido. Desligado com "reduzir animações"/movimento reduzido.
 */
let layer: HTMLElement | null = null;
let on = false;
let raf = 0;
// medidas guardadas: ler a altura da página a cada quadro da rolagem força o navegador a recalcular o layout
let maxScroll = 0, fadeH = 1, lastOp = -1;
function measure() {
  if (!layer) return;
  maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  // some aos poucos durante a metade final do rodapé, para que ele fique sempre nítido no fim da página
  const foot = document.querySelector<HTMLElement>('footer.foot');
  fadeH = Math.max(layer.offsetHeight * 1.5, foot ? foot.offsetHeight * 0.55 : 0) || 1;
}

function update() {
  raf = 0;
  if (!layer || !on) return;
  const op = Math.round(Math.max(0, Math.min(1, (maxScroll - window.scrollY) / fadeH)) * 100) / 100;
  if (op !== lastOp) { lastOp = op; layer.style.opacity = String(op); }
}
const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };

export function setViewportFade(v: boolean) {
  on = v;
  if (layer) layer.hidden = !v;
  if (v) schedule();
}

export function initViewportFade(enabled: boolean) {
  layer = document.querySelector('[data-vfade]');
  if (!layer) return;
  measure();
  window.addEventListener('scroll', schedule, { passive: true });
  const remeasure = () => { measure(); schedule(); };
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  new ResizeObserver(remeasure).observe(document.body);
  setViewportFade(enabled);
}
