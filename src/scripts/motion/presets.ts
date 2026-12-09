import { gsap } from 'gsap';

/**
 * Presets de movimento. Cada um devolve uma timeline (pausada pelo chamador) que vai do estado
 * inicial (escondido) ao estado final aprovado. As transformações usam variáveis próprias
 * (--m-x, --m-y, --m-s, --m-r, --m-sx), aplicadas por motion.css nas propriedades independentes
 * `translate`/`scale`/`rotate`: nunca sobrescrevem transforms existentes (hover, centralização etc.).
 *
 * Ajustes por elemento (atributos): data-m-dur, data-m-delay, data-m-ease, data-m-dist, data-m-scale,
 * data-m-origin (center: linhas que crescem do meio), data-m-at (posição no grupo), data-m-start / data-m-end / data-m-scrub (gatilho).
 */
export interface Opts { dur?: number; ease?: string; dist: number; scale?: number; mobile: boolean; }

const px = (n: number) => `${n}px`;
type Builder = (el: HTMLElement, o: Opts) => gsap.core.Timeline;

const tl = () => gsap.timeline({ paused: true });

/** Quanto falta para a borda direita do elemento ficar fora da tela pela esquerda (ignora o deslocamento atual). */
function offRight(el: HTMLElement) {
  const shift = parseFloat(getComputedStyle(el).getPropertyValue('--m-x')) || 0;
  return Math.max(0, el.getBoundingClientRect().right - shift) + 8;
}

/** Envolve o conteúdo em uma máscara (a linha sobe por trás de um recorte). */
function wrapMask(el: HTMLElement, byWords: boolean): HTMLElement[] {
  if (el.dataset.mWrapped) return [...el.querySelectorAll<HTMLElement>('.m-in')];
  el.dataset.mWrapped = '1';
  const text = el.textContent ?? '';
  const parts = byWords ? text.trim().split(/\s+/) : [text.trim()];
  el.textContent = '';
  parts.forEach((w, i) => {
    if (i) el.append(' ');
    const clip = document.createElement('span');
    clip.className = 'm-clip';
    const inner = document.createElement('span');
    inner.className = 'm-in';
    inner.textContent = w;
    clip.append(inner);
    el.append(clip);
  });
  return [...el.querySelectorAll<HTMLElement>('.m-in')];
}

const fade = (axis: 'x' | 'y', sign: 1 | -1, base: number, dur = 0.9, ease = 'power3.out'): Builder =>
  (el, o) => tl().fromTo(el,
    { opacity: 0, [`--m-${axis}`]: px(sign * (o.dist || base)) },
    { opacity: 1, [`--m-${axis}`]: '0px', duration: o.dur ?? dur, ease: o.ease ?? ease });

export const presets: Record<string, Builder> = {
  'fade-up': fade('y', 1, 24),
  'fade-down': fade('y', -1, 16, 0.8),
  'slide-left': fade('x', 1, 40, 1),   // entra vindo da direita
  'slide-right': fade('x', -1, 40, 1), // entra vindo da esquerda
  'fade-in': (el, o) => tl().fromTo(el, { opacity: 0 }, { opacity: 1, duration: o.dur ?? 1, ease: o.ease ?? 'power1.out' }),

  /** Estrelas pequenas: escala 0 → 1,15 → 1, com um giro curto. */
  bounce: (el, o) => tl()
    .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.18, ease: 'none' }, 0)
    .fromTo(el, { '--m-s': 0, '--m-r': '-25deg' },
      { '--m-s': 1, '--m-r': '0deg', duration: o.dur ?? 0.55, ease: o.ease ?? 'back.out(2.6)' }, 0),

  /** Filtros e pequenos blocos: sobe com uma escala leve. */
  pop: (el, o) => tl().fromTo(el,
    { opacity: 0, '--m-y': px(o.dist || 12), '--m-s': o.scale ?? 0.9 },
    { opacity: 1, '--m-y': '0px', '--m-s': 1, duration: o.dur ?? 0.6, ease: o.ease ?? 'back.out(1.5)' }),

  /** Estrela grande: começa inteira fora da tela à esquerda e desliza até a posição aprovada.
   *  Só deslocamento horizontal (sem giro, escala ou opacidade); distância medida na hora. */
  'star-large': (el, o) => tl().fromTo(el,
    { opacity: 1, '--m-x': () => px(-offRight(el)) },
    { opacity: 1, '--m-x': '0px', duration: 1, ease: o.ease ?? 'power3.out' }),

  /** Estrelas pequenas ao lado da estrela grande: escala ~0 → 1,12 → 1 com opacidade, sem giro. */
  'star-pop': (el) => tl()
    .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' }, 0)
    .fromTo(el, { '--m-s': 0.02 }, { '--m-s': 1.12, duration: 0.32, ease: 'power2.out' }, 0)
    .to(el, { '--m-s': 1, duration: 0.22, ease: 'power1.inOut' }, 0.32),

  /** Fotografias: máscara de baixo para cima + leve subida. */
  'image-reveal': (el, o) => tl()
    .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'none' }, 0)
    .fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: o.dur ?? 1.4, ease: o.ease ?? 'power4.inOut' }, 0)
    .fromTo(el, { '--m-y': px(o.dist || 60) }, { '--m-y': '0px', duration: (o.dur ?? 1.4) + 0.2, ease: 'power3.out' }, 0),

  /** Foto do Sobre: só sobe e aparece (sem máscara, que obriga a redesenhar a imagem a cada quadro). */
  'photo-rise': (el, o) => tl().fromTo(el, { opacity: 0, '--m-y': px(o.dist || 40) },
    { opacity: 1, '--m-y': '0px', duration: 1.2, ease: 'power3.out' }),

  /** Títulos: a linha sobe por trás de uma máscara. */
  'mask-up': (el, o) => {
    const inner = wrapMask(el, false);
    return tl().set(el, { opacity: 1 })
      .fromTo(inner, { '--m-y': '110%' }, { '--m-y': '0%', duration: o.dur ?? 1.05, ease: o.ease ?? 'power4.out' });
  },
  /** Nome: cada palavra sobe por trás da sua própria máscara. */
  words: (el, o) => {
    const inner = wrapMask(el, true);
    return tl().set(el, { opacity: 1 })
      .fromTo(inner, { '--m-y': '115%' },
        { '--m-y': '0%', duration: o.dur ?? 1.2, ease: o.ease ?? 'power4.out', stagger: 0.14 });
  },

  /** Linhas: expansão horizontal (a largura real não muda). */
  'line-expand': (el, o) => tl().set(el, { opacity: 1 })
    .fromTo(el, { '--m-sx': 0 }, { '--m-sx': 1, duration: o.dur ?? 1.1, ease: o.ease ?? 'power3.inOut' }),

  /** Linha em "L" do Sobre: desenha o traço horizontal e depois desce pelo vertical. */
  'l-draw': (el, o) => tl().set(el, { opacity: 1 })
    .fromTo(el, { '--lx': 0 }, { '--lx': 1, duration: (o.dur ?? 1.5) * 0.45, ease: 'power2.inOut' })
    .fromTo(el, { '--ly': 0 }, { '--ly': 1, duration: (o.dur ?? 1.5) * 0.55, ease: 'power2.out' }, '-=0.12'),

  /** Formas pretas das bordas (Currículo): entram deslizando a partir da borda da janela (data-m-from="right" para a direita). */
  'edge-in': (el, o) => {
    const right = el.dataset.mFrom === 'right';
    const dist = () => {
      const r = el.getBoundingClientRect();
      const shift = parseFloat(getComputedStyle(el).getPropertyValue('--m-x')) || 0;
      return px(right ? Math.max(0, window.innerWidth - (r.left - shift)) + 8 : -(Math.max(0, r.right - shift) + 8));
    };
    return tl().fromTo(el, { opacity: 1, '--m-x': dist }, { opacity: 1, '--m-x': '0px', duration: o.dur ?? 1.1, ease: o.ease ?? 'power3.out' });
  },

  /** Linhas das seções do Currículo: traço horizontal curto sob o título e depois a vertical acompanhando a rolagem. */
  'sec-draw': (el) => tl().set(el, { opacity: 1 })
    .fromTo(el, { '--lx': 0 }, { '--lx': 1, duration: 0.18, ease: 'power2.out' })
    .fromTo(el, { '--ly': 0 }, { '--ly': 1, duration: 0.82, ease: 'none' }),

  /** Capa de projeto: o card inteiro sobe e aparece (uma única camada, sem máscara nem zoom: mais leve). */
  card: (el, o) => tl().fromTo(el.querySelector<HTMLElement>('.work__link') ?? el, { opacity: 0, '--m-y': px(o.dist || 40) },
    { opacity: 1, '--m-y': '0px', duration: 1, ease: 'power3.out' }),
};
