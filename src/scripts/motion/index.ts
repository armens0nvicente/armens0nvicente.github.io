import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { presets, type Opts } from './presets';
import { heroMotion as H, scrollMotion as S, MOTION_KEY } from '../../config/motion';
import { enterButton } from '../buttons';
import { initViewportFade, setViewportFade } from './viewport-fade';
import { startHeroAmbient, setHeroAmbient } from '../hero-ambient';

gsap.registerPlugin(ScrollTrigger);
// No celular, a barra de endereço que aparece/some muda a altura da janela: sem isto, cada mudança
// recalcularia todos os gatilhos no meio da rolagem (travadinhas).
ScrollTrigger.config({ ignoreMobileResize: true, limitCallbacks: true });
gsap.ticker.lagSmoothing(500, 33);

/**
 * Sistema de animações na rolagem.
 * - Marque um elemento com data-m="preset" (ver presets.ts): ele começa escondido e aparece enquanto sobe
 *   pela faixa de baixo da janela (100% → 72%), acompanhando a rolagem; estrelas (bounce) tocam por inteiro.
 * - data-m-group em um contêiner: os filhos data-m entram juntos, em sequência (data-m-stagger / data-m-at).
 * - Ao voltar acima do ponto de entrada, a animação faz o caminho inverso; voltando a descer, repete.
 * - data-m-scrub="0.6": a animação acompanha o progresso da rolagem (entre data-m-start e data-m-end).
 * - data-m-hero: elementos da primeira dobra, coreografados pela abertura (não pela rolagem).
 */
interface Unit { el: HTMLElement; tl: gsap.core.Timeline; st?: ScrollTrigger; }
const units: Unit[] = [];
let heroTl: gsap.core.Timeline | null = null;
let scrollStarted = false;

const root = document.documentElement;
export const motionOn = () => root.classList.contains('motion-on');
const isMobile = () => window.innerWidth < 768;
const num = (v?: string) => (v === undefined || v === '' ? undefined : Number(v));

function optsOf(el: HTMLElement): Opts {
  const m = isMobile();
  const dist = num(el.dataset.mDist) ?? 0;
  return {
    dur: num(el.dataset.mDur), ease: el.dataset.mEase, scale: num(el.dataset.mScale),
    dist: m && dist ? dist * S.mobileFactor : dist, mobile: m,
  };
}
function build(el: HTMLElement) {
  const make = presets[el.dataset.m ?? ''] ?? presets['fade-up'];
  const o = optsOf(el);
  // em telas pequenas os deslocamentos padrão também diminuem
  if (o.mobile && !o.dist) o.dist = ({ 'fade-up': 24, 'fade-down': 16, 'slide-left': 40, 'slide-right': 40, 'star-large': 90, 'image-reveal': 60, card: 48, pop: 12 } as Record<string, number>)[el.dataset.m ?? ''] * S.mobileFactor || 0;
  return make(el, o);
}

/** Timeline de um grupo: filhos em sequência. */
function groupTimeline(group: HTMLElement) {
  const t = gsap.timeline({ paused: true });
  const stagger = (num(group.dataset.mStagger) ?? 0.1) * (isMobile() ? 0.8 : 1);
  const kids = [...group.querySelectorAll<HTMLElement>('[data-m]')].filter((k) => k.closest('[data-m-group]') === group);
  kids.forEach((k, i) => {
    const at = num(k.dataset.mAt) ?? i * stagger;
    t.add(build(k).play(), at + (num(k.dataset.mDelay) ?? 0));
  });
  return t;
}

/** Presets que tocam por inteiro ao entrar (não acompanham a rolagem). */
const TOGGLE = new Set(['bounce', 'pop', 'star-pop']);

/** Um grupo só toca por inteiro (sem acompanhar a rolagem) quando todos os filhos são desse tipo, ex.: estrelas. */
function isToggle(el: HTMLElement) {
  if (!el.hasAttribute('data-m-group')) return TOGGLE.has(el.dataset.m ?? '');
  const kids = [...el.querySelectorAll<HTMLElement>('[data-m]')].filter((k) => k.closest('[data-m-group]') === el);
  return kids.length > 0 && kids.every((k) => TOGGLE.has(k.dataset.m ?? ''));
}

function register(el: HTMLElement, t: gsap.core.Timeline) {
  const toggle = isToggle(el);
  const scrub = num(el.dataset.mScrub) ?? (toggle ? undefined : S.scrub);
  const unit: Unit = { el, tl: t };
  const delay = num(el.dataset.mDelay) ?? 0;
  unit.st = ScrollTrigger.create({
    // data-m-trigger: outro elemento define o momento (ancestral mais próximo ou, se não houver, o primeiro na página)
    trigger: el.dataset.mTrigger ? el.closest<HTMLElement>(el.dataset.mTrigger) ?? document.querySelector<HTMLElement>(el.dataset.mTrigger) ?? el : el,
    start: el.dataset.mStart ?? (toggle ? S.toggleStart : S.start),
    end: el.dataset.mEnd ?? S.end,
    invalidateOnRefresh: el.dataset.m === 'star-large' || el.dataset.m === 'edge-in',
    onToggle: (self) => el.classList.toggle('m-live', self.isActive),
    ...(scrub !== undefined
      ? { animation: t, scrub }
      : {
          onEnter: () => { t.timeScale(1); delay ? gsap.delayedCall(delay, () => t.play()) : t.play(); },
          onLeaveBack: () => { gsap.killTweensOf(t.play); t.timeScale(S.reverseSpeed).reverse(); },
        }),
  });
  units.push(unit);
}

/** Cria os gatilhos de rolagem (depois que a primeira dobra terminou de se montar). */
export function startScrollMotion() {
  if (scrollStarted || !motionOn()) return;
  scrollStarted = true;
  document.querySelectorAll<HTMLElement>('[data-m-group]').forEach((g) => {
    if (g.closest('[data-m-hero]')) return;
    register(g, groupTimeline(g));
  });
  document.querySelectorAll<HTMLElement>('[data-m]').forEach((el) => {
    if (el.closest('[data-m-group]') || el.closest('[data-m-hero]')) return;
    if (el.dataset.m === 'card') cardStagger(el);
    register(el, build(el));
  });
  ScrollTrigger.refresh();
}

/** Capas na mesma linha: a da direita começa um pouco depois da esquerda. */
function cardStagger(el: HTMLElement) {
  const prev = el.previousElementSibling as HTMLElement | null;
  // ao acompanhar a rolagem, o atraso vira uma faixa de ativação um pouco mais alta
  if (prev && Math.abs(prev.offsetTop - el.offsetTop) < 4) { el.dataset.mStart = 'top 93%'; el.dataset.mEnd = 'top 69%'; }
  else { delete el.dataset.mStart; delete el.dataset.mEnd; }
}

/** Coreografia da primeira dobra: menu, "O design deve ter" + "Acessibilidade", botão e estrelas. */
export function heroTimeline() {
  if (heroTl) return heroTl;
  const t = gsap.timeline({ paused: true });
  const navItems = [...document.querySelectorAll<HTMLElement>('.site-nav [data-m-hero]')];
  navItems.forEach((li, i) => t.add(build(li).play(), H.nav.at + i * H.nav.stagger));
  // linha "Armenson Vicente · Designer Gráfico & Ilustrador": entra junto com "O design deve ter"
  const who = document.querySelector<HTMLElement>('.hero__who');
  if (who) t.add(build(who).play(), H.line1.at);
  const l1 = document.querySelector<HTMLElement>('.hero__l1');
  if (l1) t.add(build(l1).play(), H.line1.at);
  const l2 = document.querySelector<HTMLElement>('.hero__l2');
  if (l2) t.add(build(l2).play(), H.word.at);
  const btn = document.querySelector<HTMLElement>('[data-hero-btn]');
  t.call(() => enterButton(btn), undefined, H.button.at);
  const stars = document.querySelector<HTMLElement>('.site-header [data-m-group]');
  if (stars) t.add(groupTimeline(stars).play(), H.stars.at);
  // Outras páginas (Currículo): o topo [data-page-intro] entra em sequência ao carregar, como a primeira dobra
  const intro = document.querySelector<HTMLElement>('[data-page-intro]');
  if (intro) {
    [...intro.querySelectorAll<HTMLElement>('[data-m-hero]')].forEach((el, i) => {
      const at = num(el.dataset.mAt) ?? i * 0.12;
      t.add((el.hasAttribute('data-m-group') ? groupTimeline(el) : build(el)).play(), at);
    });
  }
  t.call(startScrollMotion, undefined, H.stars.at);
  // o ciclo das palavras só começa depois que o topo terminou de se montar
  t.call(startHeroAmbient, undefined, t.duration());
  heroTl = t;
  return t;
}

/** Desliga tudo e mostra os estados finais (preferência do visitante). */
function disable() {
  heroTl?.progress(1);
  setHeroAmbient(false);
  units.forEach((u) => { u.st?.kill(); u.tl.progress(1); });
  units.length = 0;
  scrollStarted = false;
  root.classList.remove('motion-on');
  setViewportFade(false);
  document.querySelectorAll('.fbtn[data-enter]').forEach(enterButton);
}
function enable() {
  root.classList.add('motion-on');
  heroTimeline().progress(1); // a primeira dobra já está montada
  setHeroAmbient(true);
  setViewportFade(true);
  startScrollMotion();
}

export function initMotion() {
  initViewportFade(motionOn());
  initMotionToggle();
  if (!motionOn()) return;

  // Teclado: um elemento que recebe foco aparece imediatamente
  document.addEventListener('focusin', (e) => {
    const target = e.target as HTMLElement;
    units.forEach((u) => { if (u.el.contains(target)) u.tl.progress(1); });
  });
  // Mudanças de layout (fontes, filtros, medidas do Sobre) recalculam os pontos de ativação
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  window.addEventListener('load', refresh);
  window.addEventListener('av:layout', () => requestAnimationFrame(refresh));
}

/** Controle discreto "Reduzir animações" (lembrado no navegador). */
function initMotionToggle() {
  const btn = document.querySelector<HTMLButtonElement>('[data-motion-toggle]');
  if (!btn) return;
  const sync = () => {
    const off = !motionOn();
    btn.setAttribute('aria-pressed', String(off));
    btn.textContent = off ? 'Ativar animações' : 'Reduzir animações';
  };
  sync();
  btn.addEventListener('click', () => {
    const off = motionOn();
    try { localStorage.setItem(MOTION_KEY, off ? 'off' : 'on'); } catch { /* sem storage */ }
    off ? disable() : enable();
    sync();
  });
}
