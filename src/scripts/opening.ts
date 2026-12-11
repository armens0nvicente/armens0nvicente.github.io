import { gsap } from 'gsap';
import { opening as T, easings, INTRO_KEY } from '../config/motion';
import { cubicBezier } from './cubic-bezier';
import { enterButton, enterManualButtons, resetButton } from './buttons';
import { heroTimeline, motionOn, startScrollMotion } from './motion';
import { MOTION_EVENT } from '../config/a11y';

/** Evento que reinicia a abertura (usado pela prévia de aprovação). */
export const REPLAY_EVENT = 'av:replay-intro';

/** Abertura: lua (bounce + pulsação) → fade → split reveal → "Seja muito" → escrita de "Bem vindo" → botão → estrelas. */
export function initOpening() {
  const root = document.documentElement;
  const splash = document.querySelector<HTMLElement>('[data-splash]');
  if (!splash) return;

  const moon = splash.querySelector<HTMLElement>('[data-moon]');
  const top = splash.querySelector<HTMLElement>('[data-panel-top]');
  const bottom = splash.querySelector<HTMLElement>('[data-panel-bottom]');
  const skip = splash.querySelector<HTMLButtonElement>('[data-skip]');
  const light = splash.querySelector<HTMLElement>('[data-light]');
  const btn = document.querySelector<HTMLElement>('[data-hero-btn]');
  const curtain = cubicBezier(easings.curtain);

  let tl: gsap.core.Timeline | null = null;
  let running = false;

  const finish = (moveFocus = false) => {
    if (!running) return;
    running = false;
    tl?.kill();
    tl = null;
    heroTimeline().progress(1);
    enterButton(btn);
    startScrollMotion();
    root.classList.add('intro-done'); // .splash → display: none (sem cliques, foco ou rolagem)
    document.removeEventListener('keydown', onKey);
    if (moveFocus) document.getElementById('conteudo')?.focus({ preventScroll: true });
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(true); };

  const run = () => {
    running = true;
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch { /* sem storage */ }
    gsap.set([top, bottom], { yPercent: 0 });
    gsap.set(skip, { autoAlpha: 1 });
    gsap.set(light, { opacity: 1 });
    const hero = heroTimeline();
    hero.pause(0);
    resetButton(btn);

    tl = gsap.timeline({ onComplete: () => finish(false) });

    if (moon) {
      const { fromScale, overshoot, duration } = T.moonIn;
      tl.fromTo(moon, { opacity: 0, scale: fromScale },
        { opacity: 1, scale: overshoot, duration: duration * 0.62, ease: 'power2.out' }, T.moonIn.start)
        .to(moon, { scale: 1, duration: duration * 0.38, ease: 'sine.inOut' });

      // Dois ciclos suaves de pulsação, sem saltos
      const p = T.pulse, q = p.duration / 4;
      tl.to(moon, { keyframes: [
        { scale: p.max, duration: q, ease: 'sine.inOut' },
        { scale: p.min, duration: q, ease: 'sine.inOut' },
        { scale: p.max, duration: q, ease: 'sine.inOut' },
        { scale: 1, duration: q, ease: 'sine.inOut' },
      ] }, p.start);

      tl.to(moon, { opacity: 0, duration: T.moonOut.duration, ease: 'power1.inOut' }, T.moonOut.start);
    }

    tl.to(skip, { autoAlpha: 0, duration: T.moonOut.duration }, T.moonOut.start)
      .to(top, { yPercent: -100, duration: T.panels.duration, ease: curtain }, T.panels.start)
      .to(bottom, { yPercent: 100, duration: T.panels.duration, ease: curtain }, T.panels.start)
      .to(light, { opacity: 0, duration: T.light.duration, ease: 'power2.inOut' }, T.light.start)
      // Título, botão e estrelas: coreografia da hero (scripts/motion)
      .call(() => { hero.play(0); }, undefined, T.title.start)
      // gatilhos da rolagem montados com a tela ainda preta (lua), longe da transição para o topo
      .call(startScrollMotion, undefined, Math.min(0.7, T.moonOut.start))
      // mantém a timeline viva até o fim da coreografia
      .to({}, { duration: hero.duration() }, T.title.start);

    document.addEventListener('keydown', onKey);
  };

  // Só começa quando a página está visível (evita "perder" a abertura numa aba em segundo plano)
  const start = () => {
    if (document.visibilityState === 'visible') return run();
    const onVis = () => {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', onVis);
      if (!root.classList.contains('intro-done')) run();
    };
    document.addEventListener('visibilitychange', onVis);
  };

  skip?.addEventListener('click', () => finish(true));
  // "Pausar animações" ativado durante a abertura: ela termina na hora (página no estado final)
  document.addEventListener(MOTION_EVENT, (e) => { if ((e as CustomEvent).detail?.still) finish(false); });

  document.addEventListener(REPLAY_EVENT, () => {
    finish(false);
    window.scrollTo(0, 0);
    root.classList.add('intro-play');
    root.classList.remove('intro-done');
    run();
  });

  if (root.classList.contains('intro-play') && !root.classList.contains('intro-done')) start();
  else if (motionOn()) gsap.delayedCall(0.15, () => heroTimeline().play(0)); // sem abertura: a hero se monta ao carregar
  else enterManualButtons();
}
