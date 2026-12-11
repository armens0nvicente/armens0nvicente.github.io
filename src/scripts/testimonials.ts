/**
 * Faixa infinita das recomendações (equivalente ao InfiniteMovingCards original):
 * move a faixa para a esquerda a 44 px/s; quando anda o tamanho de uma lista inteira, volta ao início
 * sem emenda (a segunda lista é uma cópia). Pausa com o mouse em cima ou com foco dentro,
 * e fica parada fora da tela. Com as animações desligadas no painel de acessibilidade, não se move.
 *
 * O movimento é uma animação CSS (não um cálculo a cada quadro em JavaScript): o navegador a executa
 * fora do processamento principal da página, então ela continua lisa mesmo enquanto a página rola,
 * carrega imagens ou abre um projeto. Aqui só se mede a largura e se liga/pausa a animação.
 */
const SPEED = 44; // px por segundo ("normal" no componente original)

export function initTestimonials() {
  const vp = document.querySelector<HTMLElement>('[data-marquee]');
  const track = vp?.querySelector<HTMLElement>('[data-marquee-track]');
  if (!vp || !track) return;

  let hovered = false, visible = false, setW = 0;
  const motionOn = () => document.documentElement.classList.contains('motion-on');
  const measure = () => {
    const cards = track.children;
    const half = cards.length / 2;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    // largura de uma lista = posição do primeiro card da cópia
    let w = half ? (cards[half] as HTMLElement).offsetLeft - (cards[0] as HTMLElement).offsetLeft : 0;
    if (!w) w = track.scrollWidth / 2 + gap / 2;
    if (Math.abs(w - setW) < 0.5) return;
    setW = w;
    track.style.setProperty('--mq-w', `${w}px`);
    track.style.setProperty('--mq-dur', `${w / SPEED}s`);
  };
  const sync = () => {
    track.classList.toggle('is-running', motionOn() && setW > 0);
    track.classList.toggle('is-paused', hovered || !visible);
  };

  measure();
  new ResizeObserver(() => { measure(); sync(); }).observe(track);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { rootMargin: '100px 0px' }).observe(vp);

  const hold = (v: boolean) => { hovered = v; sync(); };
  vp.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold(true); });
  vp.addEventListener('pointerleave', () => hold(false));
  // no celular: encostar o dedo segura a faixa; ela volta a andar 2,5 s depois de soltar
  let resume = 0;
  vp.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { clearTimeout(resume); hold(true); } }, { passive: true });
  const release = (e: PointerEvent) => { if (e.pointerType !== 'mouse') { clearTimeout(resume); resume = window.setTimeout(() => hold(false), 2500); } };
  vp.addEventListener('pointerup', release, { passive: true });
  vp.addEventListener('pointercancel', release, { passive: true });
  vp.addEventListener('focusin', () => hold(true));
  vp.addEventListener('focusout', () => hold(false));

  // ao desligar as animações, a faixa volta ao começo e fica parada (sem a classe, a animação é removida)
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  sync();
}
