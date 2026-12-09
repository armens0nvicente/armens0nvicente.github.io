/** Linha do tempo da abertura (segundos). Parâmetros iniciais do briefing, seção 11. */
export const opening = {
  moonIn: { start: 0, duration: 0.55, fromScale: 0.65, overshoot: 1.08 },
  pulse: { start: 0.55, duration: 2.0, min: 0.96, max: 1.04 },
  moonOut: { start: 2.55, duration: 0.4 },
  panels: { start: 2.8, duration: 0.9 },
  /** camada branca entre painéis e header: some enquanto os painéis se afastam */
  light: { start: 2.95, duration: 0.7 },
  /** Início da coreografia do título (ver hero dentro de `heroMotion`). */
  title: { start: 3.0, duration: 0.75 },
  button: { start: 3.55, duration: 0.75 },
  /** Tempo máximo antes de liberar a página mesmo se algo falhar. */
  failsafeMs: 9000,
} as const;

/** Coreografia da hero (segundos, relativos ao início do título). */
export const heroMotion = {
  nav: { at: 0.05, stagger: 0.08 },
  line1: { at: 0, duration: 1.1 },
  /** primeira palavra ("Acessibilidade") entra junto com a linha de cima, durante a revelação */
  word: { at: 0.12 },
  button: { at: 0.55 },
  stars: { at: 0.75 },
} as const;

/**
 * Rolagem. A janela tem duas regiões: leitura (75% de cima, tudo estável) e revelação (25% de baixo).
 * As animações acompanham a posição do elemento nessa região: começam quando ele entra pela borda
 * de baixo (start) e terminam quando ele chega ao limite da região de leitura (end).
 * Estrelas e sequências curtas (bounce/pop/grupos) disparam dentro da região e tocam com duração própria.
 */
export const scrollMotion = {
  start: 'top 100%',   // começa quando o topo do elemento entra pela borda de baixo da janela
  end: 'top 72%',      // termina quando ele chega a ~28% acima da borda de baixo
  scrub: 0.9,
  toggleStart: 'top 90%', // estrelas (bounce) disparam já dentro da faixa de baixo, e voltam ao sair por ela
  reverseSpeed: 1.6,
  mobileFactor: 0.6,
} as const;

export const easings = {
  curtain: [0.77, 0, 0.18, 1],
  standard: [0.65, 0, 0.35, 1],
} as const;

/** Palavras do topo — Fade Through (ms / px). */
export const wordCycle = {
  interval: 2500, exit: 260, enter: 420,
  enterY: 6, exitY: -4, blur: 2, scaleFrom: 0.99,
  enterEase: [0.2, 0, 0, 1], exitEase: [0.4, 0, 1, 1],
} as const;

export const INTRO_KEY = 'av-intro-seen';
export const MOTION_KEY = 'av-motion';
