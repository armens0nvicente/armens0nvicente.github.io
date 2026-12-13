/**
 * Ferramenta de acessibilidade (botões pretos de Recursos assistivos e de Libras + painel). Fonte única dos recursos, categorias e níveis.
 * As preferências ficam no localStorage (chave A11Y_KEY) e viram atributos data-a11y-* no <html>
 * (ex.: data-a11y-contrast="dark"), lidos pelo CSS em src/styles/a11y.css.
 * O script do <head> (BaseLayout) aplica esses atributos antes da primeira pintura: sem "piscar".
 */
export const A11Y_KEY = 'av-a11y';
/** Evento disparado quando "Pausar animações" muda (detail.still = true: parar). Escutado por scripts/motion, opening e hero-ambient. */
export const MOTION_EVENT = 'av:motion';

export interface A11yPrefs {
  fontSize: number;              // 0 = original; 1..5 = níveis de FONT_SCALES
  font: boolean;                 // fonte de leitura facilitada
  bold: boolean;
  letter: number;                // 0..3
  line: number;                  // 0..3
  contrast: '' | 'light' | 'dark' | 'invert';
  color: '' | 'high' | 'low' | 'gray';
  links: boolean;
  headings: boolean;
  cursor: boolean;
  ruler: boolean;
  mask: boolean;
  tts: boolean;
  motion: boolean;               // true = animações desativadas
}

export const DEFAULT_PREFS: A11yPrefs = {
  fontSize: 0, font: false, bold: false, letter: 0, line: 0, contrast: '', color: '',
  links: false, headings: false, cursor: false, ruler: false, mask: false, tts: false, motion: false,
};
export const PREF_KEYS = Object.keys(DEFAULT_PREFS) as (keyof A11yPrefs)[];

/** Tamanho do texto: multiplicador de cada nível (o nível 5 chega a 200%). */
export const FONT_SCALES = [1, 1.15, 1.3, 1.5, 1.75, 2];
/** Textos a partir deste tamanho (px) já são grandes (títulos de destaque) e não são ampliados. */
export const FONT_SCALE_MAX_PX = 40;
/** Componentes ampliados como um bloco só (a caixa acompanha o texto, ex.: botões em cápsula medidos em em). */
export const FONT_SCALE_UNITS = '.fbtn';
/** Limite de ampliação por área (vale o primeiro que combinar). O topo e o Sobre são composições com
 *  posições fixas sobre a arte (ondas, foto, linha em L): ampliam menos para não encobrir nada.
 *  O título do topo já é texto grande e fica como está. A barra fixa precisa caber numa linha. */
export const FONT_SCALE_LIMITS: [string, number][] = [
  ['.hero__title', 1], ['.about__name', 1], ['.cv-intro__name', 1], ['.hero', 1.3],
  ['.about__role', 1.25], ['.cv-intro__role', 1.25], ['.nav', 1.3],
];

export type IconName =
  | 'font' | 'bold' | 'letter' | 'line' | 'sun' | 'moon' | 'invert' | 'sat-high' | 'sat-low' | 'gray'
  | 'link' | 'heading' | 'cursor' | 'ruler' | 'mask' | 'speak' | 'motion' | 'reset' | 'text-size' | 'libras';

export type Feature =
  | { kind: 'toggle'; key: 'font' | 'bold' | 'links' | 'headings' | 'cursor' | 'ruler' | 'mask' | 'tts' | 'motion'; label: string; icon: IconName; hint?: string }
  | { kind: 'level'; key: 'letter' | 'line'; label: string; icon: IconName; levels: number }
  | { kind: 'choice'; key: 'contrast' | 'color'; value: string; label: string; icon: IconName }
  | { kind: 'size'; key: 'fontSize'; label: string; icon: IconName }
  /** ação que não é preferência salva: abre outra ferramenta (ex.: VLibras) */
  | { kind: 'action'; key: 'libras'; label: string; icon: IconName; hint?: string };

export const CATEGORIES: { id: string; title: string; features: Feature[] }[] = [
  {
    id: 'texto', title: 'Controle de texto', features: [
      { kind: 'size', key: 'fontSize', label: 'Tamanho do texto', icon: 'text-size' },
      { kind: 'toggle', key: 'font', label: 'Fonte facilitada', icon: 'font' },
      { kind: 'toggle', key: 'bold', label: 'Letras em negrito', icon: 'bold' },
      { kind: 'level', key: 'letter', label: 'Espaço entre letras', icon: 'letter', levels: 3 },
      { kind: 'level', key: 'line', label: 'Espaço entre linhas', icon: 'line', levels: 3 },
    ],
  },
  {
    id: 'visual', title: 'Controle visual', features: [
      { kind: 'choice', key: 'contrast', value: 'light', label: 'Contraste claro', icon: 'sun' },
      { kind: 'choice', key: 'contrast', value: 'dark', label: 'Contraste escuro', icon: 'moon' },
      { kind: 'choice', key: 'contrast', value: 'invert', label: 'Contraste invertido', icon: 'invert' },
      { kind: 'choice', key: 'color', value: 'high', label: 'Saturação alta', icon: 'sat-high' },
      { kind: 'choice', key: 'color', value: 'low', label: 'Saturação baixa', icon: 'sat-low' },
      { kind: 'choice', key: 'color', value: 'gray', label: 'Escala de cinza', icon: 'gray' },
      { kind: 'toggle', key: 'links', label: 'Destacar links', icon: 'link' },
      { kind: 'toggle', key: 'headings', label: 'Destacar títulos', icon: 'heading' },
    ],
  },
  {
    id: 'navegacao', title: 'Navegação e leitura', features: [
      { kind: 'action', key: 'libras', label: 'Tradução para Libras', icon: 'libras', hint: 'Abre o VLibras, tradutor oficial e gratuito.' },
      { kind: 'toggle', key: 'cursor', label: 'Cursor ampliado', icon: 'cursor' },
      { kind: 'toggle', key: 'ruler', label: 'Régua de leitura', icon: 'ruler' },
      { kind: 'toggle', key: 'mask', label: 'Máscara de leitura', icon: 'mask' },
      { kind: 'toggle', key: 'tts', label: 'Leitura em voz alta', icon: 'speak', hint: 'Clique ou toque em um texto para ouvir.' },
      { kind: 'toggle', key: 'motion', label: 'Pausar animações', icon: 'motion' },
    ],
  },
];

/** Nome do atributo no <html> para cada preferência (fontSize → data-a11y-font-size). */
export const attrOf = (k: string) => 'data-a11y-' + k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
