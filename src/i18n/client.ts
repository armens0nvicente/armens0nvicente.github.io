/**
 * Textos usados pelos scripts do navegador (menu, modais, painel de acessibilidade, leitura em voz alta).
 * O idioma vem do <html lang> da página. Os demais textos do site ficam em en.ts / es.ts.
 */
type Lang = 'pt' | 'en' | 'es';
export const pageLang = (): Lang => {
  const l = (document.documentElement.lang || 'pt').slice(0, 2);
  return l === 'en' || l === 'es' ? l : 'pt';
};

const UI = {
  pt: {
    menuOpen: 'Abrir menu', menuClose: 'Fechar menu',
    newTab: ' (abre em nova aba)', contactOpts: ' (abre as opções de contato)', contactBtn: 'Entre em contato',
    projectCount: (n: number, label: string) => `${n} ${n === 1 ? 'projeto' : 'projetos'} em ${label}`,
    noProjects: (label: string) => `Nenhum projeto em ${label}`,
    slideOf: (i: number, n: number) => `${i} de ${n}`,
    client: 'Cliente', role: 'Minha atuação', category: 'Categoria', tool: 'Ferramenta', tools: 'Ferramentas', and: ' e ',
    watchYouTube: 'Assistir no YouTube ↗', tapVideo: 'Toque para carregar o vídeo', playVideo: 'Reproduzir vídeo: ',
    pending: 'Prévia: as imagens deste projeto entram aqui quando os materiais forem enviados.',
    level: (n: number, max: number) => `nível ${n} de ${max}`, off: 'desativado', on: 'ativado',
    unavailable: 'Indisponível neste navegador.',
    ttsOn: 'Leitura em voz alta ativada. Clique ou toque em um texto para ouvir.',
    textSize: 'Tamanho do texto', reset: 'Configurações originais restauradas.',
    librasOpening: 'Abrindo a tradução para Libras.',
    librasFail: 'Não foi possível carregar o VLibras agora. Verifique a conexão e tente novamente.',
    librasClosed: 'Tradução para Libras fechada.',
  },
  en: {
    menuOpen: 'Open menu', menuClose: 'Close menu',
    newTab: ' (opens in a new tab)', contactOpts: ' (opens the contact options)', contactBtn: 'Get in touch',
    projectCount: (n: number, label: string) => `${n} ${n === 1 ? 'project' : 'projects'} in ${label}`,
    noProjects: (label: string) => `No projects in ${label}`,
    slideOf: (i: number, n: number) => `${i} of ${n}`,
    client: 'Client', role: 'My role', category: 'Category', tool: 'Tool', tools: 'Tools', and: ' and ',
    watchYouTube: 'Watch on YouTube ↗', tapVideo: 'Tap to load the video', playVideo: 'Play video: ',
    pending: 'Preview: the images for this project will appear here once the materials are sent.',
    level: (n: number, max: number) => `level ${n} of ${max}`, off: 'off', on: 'on',
    unavailable: 'Not available in this browser.',
    ttsOn: 'Read aloud is on. Click or tap a text to hear it.',
    textSize: 'Text size', reset: 'Original settings restored.',
    librasOpening: 'Opening the Libras (Brazilian Sign Language) translation.',
    librasFail: 'VLibras could not be loaded right now. Check your connection and try again.',
    librasClosed: 'Libras translation closed.',
  },
  es: {
    menuOpen: 'Abrir menú', menuClose: 'Cerrar menú',
    newTab: ' (se abre en una pestaña nueva)', contactOpts: ' (abre las opciones de contacto)', contactBtn: 'Contáctame',
    projectCount: (n: number, label: string) => `${n} ${n === 1 ? 'proyecto' : 'proyectos'} en ${label}`,
    noProjects: (label: string) => `Ningún proyecto en ${label}`,
    slideOf: (i: number, n: number) => `${i} de ${n}`,
    client: 'Cliente', role: 'Mi función', category: 'Categoría', tool: 'Herramienta', tools: 'Herramientas', and: ' y ',
    watchYouTube: 'Ver en YouTube ↗', tapVideo: 'Toca para cargar el video', playVideo: 'Reproducir video: ',
    pending: 'Vista previa: las imágenes de este proyecto aparecerán aquí cuando se envíen los materiales.',
    level: (n: number, max: number) => `nivel ${n} de ${max}`, off: 'desactivado', on: 'activado',
    unavailable: 'No disponible en este navegador.',
    ttsOn: 'Lectura en voz alta activada. Haz clic o toca un texto para escucharlo.',
    textSize: 'Tamaño del texto', reset: 'Configuración original restablecida.',
    librasOpening: 'Abriendo la traducción a Libras (lengua de señas brasileña).',
    librasFail: 'No fue posible cargar VLibras ahora. Revisa tu conexión e inténtalo de nuevo.',
    librasClosed: 'Traducción a Libras cerrada.',
  },
};
export const ui = () => UI[pageLang()];
