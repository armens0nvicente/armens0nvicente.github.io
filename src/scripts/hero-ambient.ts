import { gsap } from 'gsap';
import { wordCycle as W } from '../config/motion';
import { cubicBezier } from './cubic-bezier';

/**
 * Palavras do título em Fade Through, em loop infinito, sem pausas automáticas (decisão do autor).
 * Uma única linha do tempo por vez, encadeada pelo relógio do GSAP (não setInterval):
 * - nunca começa uma troca antes da anterior terminar;
 * - com a aba em segundo plano o relógio para e não acumula trocas atrasadas
 *   (antes, ao voltar para a aba, várias trocas rodavam juntas e as palavras se sobrepunham);
 * - a cada troca todas as outras palavras são zeradas, então só uma fica visível.
 */
const enterEase = cubicBezier(W.enterEase);
const exitEase = cubicBezier(W.exitEase);

let words: HTMLElement[] = [];
let index = 0;
let started = false;
let tl: gsap.core.Timeline | null = null;

function show(i: number) {
  words.forEach((w, k) => {
    gsap.killTweensOf(w);
    if (k === i) { w.setAttribute('data-active', ''); gsap.set(w, { opacity: 1, y: 0, scale: 1, filter: 'none' }); }
    else { w.removeAttribute('data-active'); gsap.set(w, { opacity: 0, y: 0, scale: 1, filter: 'none' }); }
  });
}

function next() {
  tl?.kill();
  show(index); // estado limpo: só a palavra atual visível
  const cur = words[index];
  index = (index + 1) % words.length;
  const nxt = words[index];
  tl = gsap.timeline({ onComplete: () => { tl = null; gsap.delayedCall(W.interval / 1000, next); } })
    .to(cur, { opacity: 0, y: W.exitY, duration: W.exit / 1000, ease: exitEase })
    .call(() => { cur.removeAttribute('data-active'); nxt.setAttribute('data-active', ''); })
    .fromTo(nxt, { opacity: 0, y: W.enterY, scale: W.scaleFrom, filter: `blur(${W.blur}px)` },
      { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: W.enter / 1000, ease: enterEase })
    .set(nxt, { filter: 'none' }); // tira o filtro no fim: o texto parado não fica em uma camada de desfoque
}

export function initHeroAmbient() {
  words = [...document.querySelectorAll<HTMLElement>('[data-rotator] .rot__w')];
  // segurança: se a abertura não chamar o início, começa sozinho
  window.setTimeout(startHeroAmbient, 9000);
}

/** Chamado ao fim da montagem do topo: a partir daqui as palavras alternam para sempre. */
export function startHeroAmbient() {
  if (started || words.length < 2) return;
  started = true;
  gsap.delayedCall(W.interval / 1000, next);
}

/** Mantido para o controle "Reduzir animações": o topo continua animado mesmo assim. */
export function setHeroAmbient(_on: boolean) {
  startHeroAmbient();
}
