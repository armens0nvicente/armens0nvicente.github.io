/**
 * Faixa infinita das recomendações (equivalente ao InfiniteMovingCards original):
 * move a faixa para a esquerda a 44 px/s; quando anda o tamanho de uma lista inteira, volta ao início
 * sem emenda (a segunda lista é uma cópia). Pausa com o mouse em cima ou com foco dentro,
 * e fica parada fora da tela (não gasta processamento). Com "Reduzir animações" ligado, não se move.
 */
const SPEED = 44; // px por segundo ("normal" no componente original)

export function initTestimonials() {
  const vp = document.querySelector<HTMLElement>('[data-marquee]');
  const track = vp?.querySelector<HTMLElement>('[data-marquee-track]');
  if (!vp || !track) return;

  let x = 0, last = 0, raf = 0, setW = 0, hovered = false, visible = false;
  const motionOn = () => document.documentElement.classList.contains('motion-on');
  const measure = () => {
    const cards = track.children;
    const half = cards.length / 2;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    // largura de uma lista = posição do primeiro card da cópia
    setW = half ? (cards[half] as HTMLElement).offsetLeft - (cards[0] as HTMLElement).offsetLeft : 0;
    if (!setW) setW = track.scrollWidth / 2 + gap / 2;
  };
  const frame = (t: number) => {
    raf = 0;
    const dt = last ? Math.min(64, t - last) : 0;
    last = t;
    if (!hovered && motionOn() && setW > 0) {
      x -= SPEED * (dt / 1000);
      if (x <= -setW) x += setW;
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    }
    loop();
  };
  const loop = () => { if (visible && !raf) raf = requestAnimationFrame(frame); };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; };

  measure();
  new ResizeObserver(() => measure()).observe(track);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? loop() : stop(); }, { rootMargin: '100px 0px' }).observe(vp);

  vp.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovered = true; });
  vp.addEventListener('pointerleave', () => { hovered = false; });
  // no celular: encostar o dedo segura a faixa; ela volta a andar 2,5 s depois de soltar
  let resume = 0;
  vp.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { clearTimeout(resume); hovered = true; } }, { passive: true });
  const release = (e: PointerEvent) => { if (e.pointerType !== 'mouse') { clearTimeout(resume); resume = window.setTimeout(() => { hovered = false; }, 2500); } };
  vp.addEventListener('pointerup', release, { passive: true });
  vp.addEventListener('pointercancel', release, { passive: true });
  vp.addEventListener('focusin', () => { hovered = true; });
  vp.addEventListener('focusout', () => { hovered = false; });

  // ao desligar as animações, a faixa volta ao começo e fica parada
  new MutationObserver(() => {
    if (!motionOn()) { x = 0; track.style.transform = ''; }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
