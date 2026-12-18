/**
 * Idiomas do site (pedido do Armenson, 16/12): português (padrão, em /), inglês (/en/) e espanhol (/es/).
 *
 * Como funciona: os textos continuam escritos em português nos arquivos de sempre (src/data, componentes).
 * Na hora de montar as páginas em inglês e espanhol, cada texto em português é trocado pela tradução
 * que está em src/i18n/en.ts e src/i18n/es.ts (cada linha: "texto em português": "tradução").
 * Mudou um texto em português? Atualize a mesma linha nos dois arquivos de tradução.
 * Texto sem tradução aparece em português (o build avisa no terminal: "[i18n] sem tradução").
 */
import { appendFileSync } from 'node:fs';
import en from './en';
import es from './es';

export type Lang = 'pt' | 'en' | 'es';
export const LANGS: Lang[] = ['pt', 'en', 'es'];
export const HTML_LANG: Record<Lang, string> = { pt: 'pt-BR', en: 'en', es: 'es' };
export const OG_LOCALE: Record<Lang, string> = { pt: 'pt_BR', en: 'en_US', es: 'es_ES' };
/** Nome de cada idioma no próprio idioma (seletor da barra fixa). */
export const LANG_NAME: Record<Lang, string> = { pt: 'Português', en: 'English', es: 'Español' };

const DICT: Record<Exclude<Lang, 'pt'>, Record<string, string>> = { en, es };

/** Idioma da página pelo endereço: /en/... → en, /es/... → es, o resto → pt. */
export const langOf = (url: URL): Lang => {
  const s = url.pathname.split('/')[1];
  return s === 'en' || s === 'es' ? s : 'pt';
};
/** Caminho interno no idioma: path('en', '/curriculo/') → '/en/curriculo/'. */
export const path = (lang: Lang, p: string) => (lang === 'pt' ? p : `/${lang}${p === '/' ? '/' : p}`);

const report = (lang: Lang, s: string) => {
  console.warn(`[i18n] sem tradução (${lang}): ${s.slice(0, 90)}`);
  if (process.env.I18N_REPORT) appendFileSync(`${process.env.I18N_REPORT}-${lang}.txt`, JSON.stringify(s) + '\n');
};
const isProse = (s: string) => /[A-Za-zÀ-ú]{2}/.test(s) && !/^(\/|https?:|#|mailto:)/.test(s);

/** Traduz um texto. Em português devolve o próprio texto. */
export function t(lang: Lang, s: string): string {
  if (lang === 'pt' || !s) return s;
  const v = DICT[lang][s];
  if (v === undefined) { if (isProse(s)) report(lang, s); return s; }
  return v;
}

/** Campos que nunca são texto para ler (endereços, cores, ids, nomes de ferramentas). */
const SKIP = new Set(['id', 'src', 'sm', 'href', 'embed', 'watch', 'poster', 'date', 'filters', 'gradient', 'titleGradient',
  'palette', 'positions', 'shapes', 'layout', 'type', 'bg', 'color', 'accent', 'card', 'coverPosition', 'tools',
  'titleColor', 'pdf', 'icon', 'key', 'value', 'kind', 'width', 'height', 'hex', 'align']);

/** Traduz todos os textos de um objeto (projetos, currículo, políticas...), sem mexer em endereços e cores. */
export function tr<T>(lang: Lang, v: T, key = ''): T {
  if (lang === 'pt') return v;
  if (typeof v === 'string') return (SKIP.has(key) ? v : t(lang, v)) as T;
  if (Array.isArray(v)) return v.map((x) => tr(lang, x, key)) as T;
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, SKIP.has(k) ? x : tr(lang, x, k)])) as T;
  }
  return v;
}

const MONTHS: Record<Lang, string[]> = {
  pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
};
/** '2024-11-21' → '21 de novembro de 2024' · 'November 21, 2024' · '21 de noviembre de 2024'. */
export function formatDate(date: string, lang: Lang = 'pt') {
  if (!date) return '';
  const [y, m, d] = date.split('-').map(Number);
  if (!m) return String(y);
  const mo = MONTHS[lang][m - 1];
  if (lang === 'en') return d ? `${mo} ${d}, ${y}` : `${mo} ${y}`;
  return d ? `${d} de ${mo} de ${y}` : `${mo} de ${y}`;
}
