/**
 * Projetos do portfólio — cadastro central. Para adicionar, editar, remover ou reordenar, altere só esta lista.
 * A ordem de exibição é a ordem da lista (não é por data).
 *
 * Um projeto só aparece para o visitante quando tem `cover` (a capa enviada pelo Armenson).
 * Campos sem conteúdo ficam de fora: nada de textos provisórios, imagens genéricas ou "em breve" no site.
 *
 * Arquivos de cada projeto: public/assets/projects/<id>/ (capa, imagens, páginas de PDF, vídeos).
 * Os originais ficam guardados em assets-recebidos/projetos/<id>/.
 */

export interface Media {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** Cores do projeto, usadas pelos blocos da apresentação (fundos, textos, destaques). */
export interface Palette {
  bg?: string;
  ink?: string;
  accent?: string;
  soft?: string;
}

/**
 * Blocos da apresentação dentro do modal (estilo editorial, como no Behance).
 * Cada projeto monta a sua sequência; `bg`/`color` aceitam uma cor ou 'bg' | 'ink' | 'accent' | 'soft' da paleta.
 */
export type ContentBlock =
  /** `wide`: imagem em pé que ocupa toda a largura da janela (sem isso, quadradas e em pé cabem inteiras na tela). */
  | { type: 'image'; image: Media; caption?: string; inset?: boolean; wide?: boolean; bg?: string }
  | { type: 'images'; layout: 'duo' | 'trio' | 'grid'; images: Media[]; caption?: string; bg?: string }
  | { type: 'shapes'; images: Media[]; shapes: ('circle' | 'arch' | 'pill' | 'square' | 'rounded')[]; bg?: string; layout?: 'row' | 'collage'; positions?: string[]; label?: string; rings?: boolean; color?: string }
  /** Imagem isolada com título e descrição logo abaixo (página "design em contexto"). */
  | { type: 'feature'; image: Media; title: string; body: string[]; bg?: string; color?: string; titleColor?: string; titleGradient?: string[]; layout?: 'stack' | 'split'; kicker?: string }
  /** Faixa com uma frase da própria peça sobre um degradê (como a faixa inferior das artes do Link). */
  | { type: 'band'; text: string; gradient: string[]; color?: string }
  | { type: 'text'; title?: string; body: string[]; bg?: string; color?: string; align?: 'left' | 'center' }
  | { type: 'highlight'; text: string; bg?: string; color?: string }
  | { type: 'pages'; pages: Media[]; title?: string; download?: { href: string; label: string } }
  | { type: 'video'; title: string; src?: string; embed?: string; poster?: string; width?: number; height?: number; watch?: string; watchLabel?: string; bg?: string }
  | { type: 'stats'; items: { value: string; label: string }[]; note?: string; bg?: string; color?: string }
  | { type: 'link'; href: string; label: string; bg?: string; light?: boolean }
  /** Citação com foto genérica (ícone de usuário), nome e função. */
  | { type: 'quote'; text: string; author: string; role?: string; bg?: string; color?: string; accent?: string; card?: string };

export interface Project {
  id: string;
  title: string;
  /** 'AAAA-MM-DD', 'AAAA-MM' (sem o dia) ou só 'AAAA'. */
  date: string;
  category: string;
  /** Grupos usados pelos filtros da galeria. */
  filters: FilterId[];
  description: string[];
  tools?: string[];
  /** Técnica de design (janela do projeto): só o que o Armenson confirmou ou o que a própria peça mostra. Sem ela, aparece a categoria. */
  techniques?: string[];
  /** Ficha técnica (modal): só dados confirmados pelo Armenson ou já presentes nos textos aprovados. */
  client?: string;
  role?: string;
  cover?: Media;
  /** Enquadramento da capa no card 15:11 (object-position), ex.: 'center top'. */
  coverPosition?: string;
  /** Imagens soltas (projetos de uma ilustração: a obra original). */
  gallery?: Media[];
  /** Apresentação editorial montada bloco a bloco. Quando existe, substitui `gallery`. */
  contentBlocks?: ContentBlock[];
  palette?: Palette;
  documents?: { label: string; href: string }[];
  links?: { label: string; href: string }[];
}

export const filters = [
  { id: 'ilustracao', label: 'Ilustração' },
  { id: 'branding', label: 'Branding' },
  { id: 'campanhas', label: 'Campanhas' },
  { id: 'eventos', label: 'Eventos' },
  { id: 'motion', label: 'Motion' },
  { id: 'social-media', label: 'Social media' },
] as const;
export type FilterId = (typeof filters)[number]['id'];

export const projects: Project[] = [
  {
    id: 'birds-of-a-feather',
    title: 'Birds of a Feather',
    date: '2024-11-21',
    client: 'Projeto autoral',
    role: 'Ilustração',
    category: 'Ilustração digital / Projeto autoral',
    filters: ['ilustracao'],
    tools: ['Procreate'],
    techniques: ['Ilustração digital'],
    description: [
      'Ilustração autoral criada a partir da canção Birds of a Feather, de Billie Eilish, como parte das minhas experimentações em traduzir música em imagem.',
      'O desafio foi dar forma a um sentimento abstrato, o vínculo afetivo de que a canção fala, em uma imagem que se entende à primeira vista.',
    ],
    cover: { src: '/assets/projects/birds-of-a-feather/capa.webp', alt: 'Ilustração Birds of a Feather: dois cogumelos rosados sorridentes, um grande e um pequeno, lado a lado sobre uma rocha, sob luz suave.', width: 1200, height: 1200 },
    coverPosition: 'center 40%',
    // obra original, sem recorte nem conversão (2048 × 2048)
    gallery: [
      { src: '/assets/projects/birds-of-a-feather/ilustracao.jpg', alt: 'Ilustração Birds of a Feather: dois cogumelos rosados sorridentes, um grande e um pequeno, lado a lado sobre uma rocha, com raios de luz em um céu rosado.', width: 2048, height: 2048 },
    ],
  },
  {
    id: 'leeches',
    title: 'LEECHES',
    date: '2024-06-15',
    client: 'Projeto autoral',
    role: 'Ilustração',
    category: 'Ilustração digital / Projeto autoral',
    filters: ['ilustracao'],
    tools: ['Procreate'],
    techniques: ['Ilustração digital'],
    description: [
      'Ilustração autoral criada a partir de Leeches, de Melanie Martinez, dentro de uma série de experimentações que traduzem música em imagem.',
      'O desafio foi construir uma narrativa simbólica que conversasse com a música sem ilustrá-la de forma literal.',
    ],
    cover: { src: '/assets/projects/leeches/capa.webp', alt: 'Ilustração LEECHES: duas flores brancas pendentes, como campânulas, em uma floresta de folhas grandes, toda em tons de azul profundo.', width: 1200, height: 1200 },
    coverPosition: 'center 45%',
    // obra original, sem recorte nem conversão (2048 × 2048)
    contentBlocks: [
      { type: 'image', image: { src: '/assets/projects/leeches/ilustracao.jpg', alt: 'Ilustração LEECHES: duas flores brancas pendentes nascem de uma pequena rocha cercada por água, entre folhas enormes de uma floresta noturna em tons de azul.', width: 2048, height: 2048 } },
      { type: 'video', title: 'Timelapse da ilustração LEECHES', src: '/assets/projects/leeches/timelapse.mp4', poster: '/assets/projects/leeches/timelapse-capa.webp', width: 576, height: 576, bg: '#171717' },
    ],
  },
  {
    id: 'light-shower',
    title: 'LIGHT SHOWER',
    date: '2023-12-30',
    client: 'Projeto autoral',
    role: 'Ilustração',
    category: 'Ilustração digital / Projeto autoral',
    filters: ['ilustracao'],
    tools: ['Procreate'],
    techniques: ['Ilustração digital'],
    description: [
      'Ilustração autoral criada a partir de Light Shower, de Melanie Martinez, na mesma série de experimentações entre música e imagem.',
      'O desafio foi levar para a ilustração os sentimentos que a música desperta, para que ela funcione como uma extensão da experiência de ouvir.',
    ],
    cover: { src: '/assets/projects/light-shower/capa.webp', alt: 'Ilustração LIGHT SHOWER: dois cogumelos brancos sorridentes, um grande e um pequeno, sobre um morro de musgo em uma floresta verde escura, com partículas de luz.', width: 1200, height: 1200 },
    coverPosition: 'center 40%',
    // obra original, sem recorte nem conversão (2048 × 2048)
    gallery: [
      { src: '/assets/projects/light-shower/ilustracao.jpg', alt: 'Ilustração LIGHT SHOWER: dois cogumelos brancos sorridentes sobre um morro de musgo, iluminados por feixes de luz que atravessam uma floresta verde escura, com pequenas partículas brilhantes no ar.', width: 2048, height: 2048 },
    ],
  },
  {
    id: 'o-palestrante-capiva-criativa',
    title: 'O palestrante — Capiva Criativa',
    date: '2023-09-22',
    role: 'Ilustração',
    category: 'Ilustração digital / Projeto para evento',
    filters: ['ilustracao', 'eventos'],
    tools: ['Procreate'],
    techniques: ['Ilustração digital'],
    description: [
      'Ilustração criada como homenagem a um dos palestrantes do MADE, evento realizado no Centro Universitário Maurício de Nassau, no Recife.',
      'A proposta foi trocar um agradecimento padrão por uma homenagem personalizada, levando a ilustração para um contexto institucional. O timelapse registra o processo de criação.',
    ],
    // arquivo recebido em 904 × 1280 (versão nova, 22/12): usado como capa e no modal, sem conversão
    cover: { src: '/assets/projects/o-palestrante/ilustracao.jpg', alt: 'Ilustração O palestrante: homem de barba e cabelo escuros, camiseta preta, sentado, sobre fundo verde-água, com a marca Capiva Criativa.', width: 904, height: 1280 },
    coverPosition: 'center 15%',
    contentBlocks: [
      { type: 'image', image: { src: '/assets/projects/o-palestrante/ilustracao.jpg', alt: 'Ilustração O palestrante: homem de barba e cabelo escuros, camiseta preta, sentado com o braço apoiado no joelho, sobre fundo verde-água de pinceladas soltas, com a marca Capiva Criativa no canto superior direito.', width: 904, height: 1280 } },
      { type: 'video', title: 'Timelapse da ilustração O palestrante', src: '/assets/projects/o-palestrante/timelapse.mp4', poster: '/assets/projects/o-palestrante/timelapse-capa.webp', width: 576, height: 816, bg: '#171717' },
    ],
  },
  {
    id: 'tons-de-pitanga',
    title: 'Tons de Pitanga',
    date: '2023-07-15',
    client: 'Tons de Pitanga',
    role: 'Ilustrações da identidade visual (direção de arte de Luiz Felipe)',
    category: 'Branding / Identidade visual',
    filters: ['branding', 'ilustracao'],
    tools: ['Adobe Illustrator', 'Adobe Photoshop'],
    description: [
      'Tons de Pitanga é uma marca brasileira de bolsas e acessórios criada por duas amigas de longa data, com uma essência que combina tropicalidade, personalidade e curadoria cuidadosa de produtos.',
      'No projeto de identidade visual, com direção de arte de Luiz Felipe, fui responsável pelas ilustrações. O desafio era traduzir a brasilidade e a energia da marca em elementos próprios, que reforçam a identidade em cada aplicação.',
    ],
    cover: { src: '/assets/projects/tons-de-pitanga/pagina-01.webp', alt: 'Tons de Pitanga: modelo de vestido verde oliva sobre fundo laranja, cercada por ramos ilustrados de pitangueira, com o logotipo da marca.', width: 1081, height: 722 },
    coverPosition: 'center',
    palette: { bg: '#F1DAB2', ink: '#1B5637', accent: '#FE4D02', soft: '#FE8D6B' },
    // páginas do PDF de apresentação (originais em assets-recebidos/projetos/05-tons-de-pitanga); a página Sobre virou texto
    contentBlocks: [
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-01.webp', alt: 'Peça de abertura da marca: modelo de vestido verde oliva sobre fundo laranja, cercada por ramos ilustrados de pitangueira, com o logotipo Tons de Pitanga.', width: 1081, height: 722 } },
      { type: 'highlight', text: 'Com uma essência tropical e vibrante, a marca reflete sua identidade em todos os aspectos.', bg: 'accent', color: '#FFFFFF' },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-03.webp', alt: 'Logotipo Tons de Pitanga em branco sobre laranja e logo mínima, um P dentro de um círculo laranja sobre fundo branco.', width: 2000, height: 1125 } },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-04.webp', alt: 'Paleta de cores da marca: Pitanga, Uniflora, Meio dia, Luz, Folha, Quintal e Areia, com as referências Pantone.', width: 2000, height: 1125 } },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-05.webp', alt: 'Variações de cor do logotipo e da logo mínima sobre fundos laranja, verde escuro, amarelo e areia.', width: 2000, height: 1125 } },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-06.webp', alt: 'Tipografia da marca sobre fundo verde escuro: alfabetos das fontes Kokoni e George e a palavra Título em letras altas cor de areia.', width: 2000, height: 1125 } },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-09.webp', alt: 'Ilustrações de ramos de pitangueira, com frutos, flores brancas e folhas, sobre fundo laranja e sobre fundo areia.', width: 2000, height: 1125 } },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-07.webp', alt: 'Anúncio de pré-venda Verão 23 com uma bolsa tiracolo azul flutuando sobre fundo areia e letras laranja gigantes.', width: 2000, height: 1125 } },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-08.webp', alt: 'Anúncio Verão 23 com uma bolsa verde-água de alças de bambu sobre fundo laranja e letras amarelo-claro gigantes.', width: 2000, height: 1125 } },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-10.webp', alt: 'Vitrine de loja em shopping com painéis da marca: bolsa verde-água em destaque, logotipo e letras grandes.', width: 2000, height: 1125 } },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-11.webp', alt: 'Ecobag laranja com o logotipo e a palavra Terra em letras grandes, sobre fundo bege.', width: 2000, height: 1125 } },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-12.webp', alt: 'Caixa de embalagem aberta, com mensagem na tampa e papel de seda ilustrado com ramos de pitangueira, sobre fundo laranja.', width: 2000, height: 1125 } },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-13.webp', alt: 'Conjunto de caixas e sacolas kraft com o logotipo, a logo mínima e letras grandes da marca, sobre fundo laranja.', width: 2000, height: 1125 } },
      { type: 'image', image: { src: '/assets/projects/tons-de-pitanga/pagina-14.webp', alt: 'Cartões de visita com ilustração de pitangueira e logotipo, empilhados sobre uma base de madeira, em fundo laranja.', width: 2000, height: 1125 } },
    ],
  },
  {
    id: 'rihanna',
    title: 'Rihanna — Ilustração',
    date: '2023-03-23',
    client: 'Projeto autoral',
    role: 'Ilustração',
    category: 'Ilustração digital / Projeto autoral',
    filters: ['ilustracao'],
    tools: ['Procreate'],
    techniques: ['Ilustração digital'],
    description: [
      'Ilustração autoral criada como estudo de retrato de personalidades da cultura pop na arte digital.',
      'O desafio foi construir uma interpretação própria da artista sem perder o que a torna reconhecível. O timelapse registra o processo de criação.',
    ],
    cover: { src: '/assets/projects/rihanna/capa.webp', alt: 'Ilustração Rihanna: retrato em close do rosto, com cabelo preto liso, olhos castanhos, batom preto brilhante e fundo preto.', width: 1200, height: 1200 },
    coverPosition: 'center 40%',
    // obra original, sem recorte nem conversão (2048 × 2048)
    contentBlocks: [
      { type: 'image', image: { src: '/assets/projects/rihanna/ilustracao.jpg', alt: 'Ilustração Rihanna: retrato em close do rosto entre mechas de cabelo preto liso, com sobrancelhas marcadas, olhos castanhos com sombra rosada, batom preto brilhante e gola escura de textura lustrosa, sobre fundo preto.', width: 2048, height: 2048 } },
      { type: 'video', title: 'Timelapse da ilustração Rihanna', src: '/assets/projects/rihanna/timelapse.mp4', poster: '/assets/projects/rihanna/timelapse-capa.webp', width: 576, height: 576, bg: '#171717' },
    ],
  },
  {
    id: 'instituto-cervantes-orgulho-2022',
    title: 'Instituto Cervantes — Campanha Orgulho 2022',
    date: '2022-07-01',
    client: 'Instituto Cervantes de Recife',
    role: 'Idealização e desenvolvimento da campanha',
    category: 'Campanha institucional / Design para comunicação digital',
    filters: ['campanhas', 'social-media'],
    description: [
      'Campanha criada para o Instituto Cervantes de Recife no mês do Orgulho LGBTQIAP+, com o conceito “Espaço livre para ser quem você é”.',
      'Fui responsável pela idealização e pelo desenvolvimento da campanha. O desafio foi transformar o conceito em uma linguagem que funcionasse em todas as peças, das redes sociais aos materiais impressos.',
    ],
    cover: { src: '/assets/projects/instituto-cervantes/espaco-livre.webp', alt: 'Campanha Espaço livre, para ser quem você é: homem sorridente de barba, com arco-íris pintado no rosto e moletom azul, sobre ondas coloridas do arco-íris, com a marca do Instituto Cervantes Recife.', width: 1206, height: 879 },
    coverPosition: 'center',
    palette: { accent: '#E84A34' },
    // peças recebidas em PNG (originais em assets-recebidos/projetos/07-instituto-cervantes); a peça de texto virou bloco de texto com as mesmas palavras
    contentBlocks: [
      { type: 'image', image: { src: '/assets/projects/instituto-cervantes/banner.webp', alt: 'Banner com a marca do Instituto Cervantes em branco sobre ondas coloridas nas cores do arco-íris, com textura granulada.', width: 1500, height: 715 } },
      { type: 'text', title: 'Instituto Cervantes de Recife | Orgulho 2022', body: ['Considerado como o mês do Orgulho LGBTQIAP+, junho celebra a diversidade e ressalta a importância da luta por direitos, respeito e representatividade da comunidade LGBTQIAP+. Por isso, não deixe de celebrar o amor hoje e sempre!'], bg: 'accent', color: '#FFFFFF' },
      { type: 'image', image: { src: '/assets/projects/instituto-cervantes/espaco-livre.webp', alt: 'Peça Espaço livre, para ser quem você é: homem sorridente de barba, com arco-íris pintado no rosto e moletom azul com adesivo da campanha, sobre ondas coloridas.', width: 1206, height: 879 } },
      { type: 'image', image: { src: '/assets/projects/instituto-cervantes/mockup-banner.webp', alt: 'Mockup: banner vertical Espaço livre, para ser quem você é, pendurado por um cordão numa parede branca, com a marca do Instituto Cervantes Recife.', width: 1536, height: 1024 } },
      { type: 'image', image: { src: '/assets/projects/instituto-cervantes/mockup-caderno.webp', alt: 'Mockup: caderno com a capa Celebre o amor hoje e sempre e marcador de página com a marca do Instituto Cervantes, sobre fundo verde menta.', width: 1536, height: 1024 } },
      { type: 'image', image: { src: '/assets/projects/instituto-cervantes/mockup-cracha.webp', alt: 'Mockup: crachá com as ondas do arco-íris e a marca do Instituto Cervantes Recife, cordão colorido e dois adesivos redondos, Espaço livre e Amor em todas as cores.', width: 1536, height: 1024 } },
      { type: 'image', image: { src: '/assets/projects/instituto-cervantes/mockup-celular.webp', alt: 'Mockup: mão segurando um celular com o post 28 de junho, Dia Internacional do Orgulho LGBTQIA+, no perfil do Instituto Cervantes Recife no Instagram.', width: 1536, height: 1024 } },
      { type: 'image', image: { src: '/assets/projects/instituto-cervantes/mockup-ecobag.webp', alt: 'Mockup: ecobag com as ondas do arco-íris e a marca do Instituto Cervantes, segurada contra uma parede laranja iluminada pelo sol.', width: 1536, height: 1024 } },
      { type: 'image', image: { src: '/assets/projects/instituto-cervantes/parada-da-diversidade.webp', alt: 'Post 21ª Parada da Diversidade, Avenida Boa Viagem, Zona Sul do Recife: foto do evento vista do alto de um trio, com a multidão na avenida, bandeiras do arco-íris, prédios, coqueiros e o mar, com a marca do Instituto Cervantes Recife.', width: 1080, height: 1080 } },
    ],
  },
  {
    id: 'monique-barros',
    title: 'Monique Barros — Psicóloga Clínica',
    date: '2021-09-08',
    client: 'Monique Barros',
    role: 'Criação da identidade visual',
    category: 'Branding / Identidade visual',
    filters: ['branding'],
    tools: ['Adobe Illustrator', 'Adobe Photoshop'],
    techniques: ['Construção geométrica do símbolo'],
    description: [
      'Identidade visual para Monique Barros, psicóloga recém-formada que decidiu investir na própria marca como primeiro passo para começar a atender seus pacientes.',
      'O desafio foi equilibrar credibilidade profissional e sensibilidade. Quatro pilares guiaram o projeto, da construção do símbolo às aplicações: modernidade, minimalismo, acessibilidade e afeto.',
    ],
    cover: { src: '/assets/projects/monique-barros/cartoes.webp', alt: 'Cartões de visita da marca Monique Barros, em coral e pêssego, com o símbolo da fênix de asas abertas.', width: 1167, height: 869 },
    coverPosition: 'center',
    palette: { bg: '#FDD3BF', ink: '#2B2B2B', accent: '#DD5D5D', soft: '#E2B56C' },
    // peças recebidas em PNG (originais em assets-recebidos/projetos/08-monique-barros); a tela de textos ficou só na descrição, a pedido
    contentBlocks: [
      { type: 'image', image: { src: '/assets/projects/monique-barros/logo.webp', alt: 'Logotipo Monique Barros, Psicóloga Clínica: fênix de asas abertas em coral sobre fundo pêssego.', width: 1662, height: 831 } },
      { type: 'image', image: { src: '/assets/projects/monique-barros/moodboard.webp', alt: 'Moodboard sobre fundo coral: ilustração de uma fênix, foto de uma mulher se abraçando, o símbolo Psi, a frase Amor próprio e as cores coral e dourado.', width: 1664, height: 832 } },
      { type: 'image', image: { src: '/assets/projects/monique-barros/construcao.webp', alt: 'Construção do símbolo sobre grade: as asas e o corpo da fênix desenhados a partir de círculos e elipses.', width: 1661, height: 833 } },
      { type: 'image', image: { src: '/assets/projects/monique-barros/versoes.webp', alt: 'Versões do logotipo, vertical e horizontal, em coral sobre pêssego e em pêssego sobre coral.', width: 1659, height: 818 } },
      { type: 'image', image: { src: '/assets/projects/monique-barros/variacoes.webp', alt: 'Selo circular com o nome Monique Barros, psicóloga clínica, e o símbolo da fênix sobre fundos coral, rosa, pêssego e dourado.', width: 1661, height: 824 } },
      { type: 'image', image: { src: '/assets/projects/monique-barros/cartoes.webp', alt: 'Cartões de visita em coral e pêssego, com o símbolo da fênix, dispostos em diagonal.', width: 1167, height: 869 } },
      { type: 'image', image: { src: '/assets/projects/monique-barros/mockup-letreiro.webp', alt: 'Mockup: letreiro em relevo coral na parede pêssego, com a fênix e o nome Monique Barros, Psicóloga Clínica.', width: 1536, height: 1024 } },
      { type: 'image', image: { src: '/assets/projects/monique-barros/mockup-cartoes.webp', alt: 'Mockup: dois maços de cartões de visita, um coral com a fênix em pêssego e outro pêssego com a fênix e o nome em coral.', width: 1536, height: 1024 } },
      { type: 'image', image: { src: '/assets/projects/monique-barros/mockup-papelaria.webp', alt: 'Mockup: papel timbrado pêssego com a marca no topo e fênix em traço no canto, ao lado de um envelope coral com a fênix.', width: 1536, height: 1024 } },
      { type: 'image', image: { src: '/assets/projects/monique-barros/mockup-pasta.webp', alt: 'Mockup: pasta coral aberta com a marca em pêssego na capa e bolso interno estampado com fênix em traço.', width: 1536, height: 1024 } },
      { type: 'image', image: { src: '/assets/projects/monique-barros/mockup-xicara.webp', alt: 'Mockup: mão segurando uma xícara pêssego com a fênix em coral, sobre pires, com café.', width: 1536, height: 1024 } },
    ],
  },
  {
    id: 'sementes-comunicacao-2021',
    title: 'Apresentação do time — Sementes Comunicação 2021',
    date: '2021-07-27',
    client: 'Sementes Comunicação',
    role: 'Ilustração e comunicação visual',
    category: 'Design para comunicação / Apresentação de equipe',
    filters: ['ilustracao'], // pedido do Armenson (09/12): Sementes entra no filtro Ilustração
    tools: ['Adobe Photoshop'],
    techniques: ['Ilustração digital'],
    description: [
      'Peça criada para apresentar a equipe da Sementes Comunicação na edição 2021.1.',
      'O desafio foi reunir todas as pessoas em uma única ilustração, com unidade gráfica e sem apagar a individualidade de cada integrante.',
    ],
    // capa: a peça inteira centralizada, com o próprio fundo pêssego estendido nas laterais para caber no card 15:11 (nada recortado)
    cover: { src: '/assets/projects/sementes/capa.webp', alt: 'Apresentação do time Sementes Comunicação 2021.1: grupo de onze pessoas ilustradas em vermelho, azul e amarelo, comemorando, com crachás de nome, sobre fundo pêssego.', width: 1197, height: 878 },
    coverPosition: 'center',
    // modal: arquivo recebido em 875 × 880, sem conversão
    gallery: [
      { src: '/assets/projects/sementes/ilustracao.png', alt: 'Apresentação do time Sementes Comunicação 2021.1: onze pessoas ilustradas em vermelho, azul e amarelo, comemorando juntas, cada uma com crachá de nome (Carol, Jeh, Mat, Juuh, Genia, Vic, Ger, Olga, Caio, Vit e Leo), com a marca Sementes Comunicação e a da UNINASSAU Graças, sobre fundo pêssego.', width: 875, height: 880 },
    ],
  },
  {
    id: 'itau-hand-talk',
    title: 'Itaú e Hand Talk: como a Libras está transformando a acessibilidade digital',
    date: '2026',
    client: 'Hand Talk e Itaú',
    role: 'Liderança da campanha',
    category: 'Campanha B2B / Design estratégico / Acessibilidade digital',
    filters: ['campanhas'],
    description: [
      'Liderei esta campanha B2B para o Global Accessibility Awareness Day (GAAD) de 2026, que apresentou o case da parceria entre a Hand Talk e o Itaú sobre como a Libras está transformando a acessibilidade digital.',
      'Com o Itaú, produzimos o case em vídeo e um material rico com dicas de acessibilidade digital para tomadores de decisão. Além da produção criativa, a iniciativa fortaleceu o relacionamento com o cliente e gerou oportunidades qualificadas para o time comercial.',
    ],
    cover: { src: '/assets/projects/itau-hand-talk/post.webp', alt: 'Itaú + Hand Talk, Como a Libras está transformando a acessibilidade digital: título em azul sobre o retrato de uma mulher de cabelos cacheados, emoldurado por um losango azul, com detalhes em laranja.', width: 1254, height: 1254 },
    coverPosition: 'center 38%',
    palette: { accent: '#0A62B4', soft: '#F4F1EA' },
    // arquivos recebidos em assets-recebidos/projetos/10-itau-hand-talk; vídeo no YouTube (modo de privacidade, só carrega ao clicar)
    // indicadores (40,3 milhões de palavras / 39,1 mil usuários) retirados da apresentação a pedido do Armenson
    contentBlocks: [
      { type: 'video', title: 'Itaú e Hand Talk: como a Libras está transformando a acessibilidade digital', embed: 'https://www.youtube-nocookie.com/embed/yZsWfBxsOms', poster: '/assets/projects/itau-hand-talk/video-capa.webp', width: 16, height: 9, watch: 'https://www.youtube.com/watch?v=yZsWfBxsOms' },
    ],
    // botões logo abaixo da descrição
    links: [
      { label: 'Conheça o case completo', href: 'https://www.handtalk.me/br/blog/itau-libras-acessibilidade-digital/' },
      { label: 'Feedback da coordenação', href: 'https://lnkd.in/p/eB_yUzVP' },
    ]
  },
  {
    id: 'mapa-tabaobi-smart-hotel',
    title: 'Mapa — Tabaobi Smart Hotel',
    date: '2024-02',
    client: 'Tabaobi Smart Hotel',
    role: 'Ilustração do mapa',
    category: 'Ilustração digital / Mapa ilustrado',
    filters: ['ilustracao'],
    techniques: ['Ilustração digital', 'Mapa ilustrado'],
    description: [
      'Mapa ilustrado criado para o Tabaobi Smart Hotel com um objetivo prático: mostrar aos hóspedes onde fica cada área de lazer.',
      'O desafio foi unir orientação e identidade: um mapa fácil de ler, que também funciona como peça visual do hotel.',
    ],
    cover: { src: '/assets/projects/mapa-tabaobi/capa.webp', alt: 'Mapa ilustrado do Tabaobi Smart Hotel em vista aérea: prédios de telhado vermelho, três piscinas e caminhos, cercados por estacionamento e mata verde.', width: 1200, height: 900 },
    coverPosition: 'center',
    // obra original, sem recorte nem conversão (2160 × 1620)
    gallery: [
      { src: '/assets/projects/mapa-tabaobi/ilustracao.jpg', alt: 'Mapa ilustrado do Tabaobi Smart Hotel em vista aérea: blocos de telhado vermelho ao redor de três piscinas, caminhos de madeira, estacionamento com carros e uma mata de árvores estilizadas em tons de verde, com nuvens.', width: 2160, height: 1620 },
    ],
  },
  {
    id: 'link-festival-2025',
    title: 'Link Festival 2025',
    date: '2025-08-08',
    client: 'Hand Talk',
    role: 'Materiais gráficos e apoio à produção do evento',
    category: 'Design para eventos / Comunicação visual / Acessibilidade digital',
    filters: ['eventos', 'social-media'],
    description: [
      'O Link Festival é um evento dedicado à acessibilidade digital e à construção de experiências mais inclusivas. Na edição de 2025, participei do desenvolvimento e da produção do evento.',
      'Criei materiais gráficos como posts, brindes e banners, levando a linguagem visual do festival a diferentes pontos de contato com o público, do digital ao presencial.',
    ],
    // cores tiradas das próprias peças do evento: fundo grafite e o degradê da faixa inferior da marca Link
    palette: { bg: '#1B191A', ink: '#FFFFFF', accent: '#FD9720', soft: '#2A2728' },
    cover: { src: '/assets/projects/link-festival-2025/capa.webp', alt: 'Arte do Link Festival 2025: a marca Link, festival digital de acessibilidade, sobre dois personagens 3D com camiseta do evento, um deles segurando um troféu com o símbolo da acessibilidade; na base, a faixa em degradê "Inovação com propósito, inclusão com impacto".', width: 1254, height: 1254 },
    coverPosition: 'center 15%',
    contentBlocks: [
      { type: 'image', bg: 'bg', image: { src: '/assets/projects/link-festival-2025/banner.webp', alt: 'Banner do Link Festival 2025: dois personagens 3D com camiseta do evento, um segurando um troféu com o símbolo da acessibilidade, ao lado da marca Link, festival digital de acessibilidade, e a faixa "Inovação com propósito, inclusão com impacto".', width: 851, height: 315 } },
      {
        type: 'feature', layout: 'split', bg: 'bg', color: 'ink',
        titleGradient: ['#52F5C7', '#46A9FA', '#9274FC', '#FD7332', '#FEC40F'],
        image: { src: '/assets/projects/link-festival-2025/painel-evento.webp', alt: 'Painel do Link Festival montado no local do evento: à esquerda a marca e os patrocinadores; à direita, blocos coloridos em degradê com ícones de acessibilidade, Libras, audiodescrição e os dois personagens do festival.', width: 1200, height: 1600 },
        title: 'Construção da identidade visual do evento',
        body: ['Produzi posts, brindes, banners e outras peças que levaram a identidade do Link Festival das redes sociais ao espaço do evento.'],
      },
      { type: 'band', text: 'Inovação com propósito, inclusão com impacto.', gradient: ['#52F5C7', '#FD7332', '#FD9720', '#FEC40F', '#51BDD2', '#46A9FA', '#9274FC'], color: '#1B191A' },
      {
        type: 'shapes', layout: 'collage', bg: 'bg', color: 'ink', rings: true, label: 'Registros do evento',
        shapes: ['circle', 'rounded', 'pill'],
        positions: ['center 55%', 'center', 'center 62%'],
        images: [
          { src: '/assets/projects/link-festival-2025/foto-equipe.webp', alt: 'Equipe do Link Festival com camisetas roxas do evento posando em frente ao painel do festival.', width: 1200, height: 1600 },
          { src: '/assets/projects/link-festival-2025/foto-plateia.webp', alt: 'Plateia lotada assistindo a uma palestra do Link Festival no auditório.', width: 1600, height: 1200 },
          { src: '/assets/projects/link-festival-2025/foto-palco.webp', alt: 'Foto de grupo no palco ao fim do Link Festival, com o telão mostrando a marca do evento.', width: 1280, height: 852 },
        ],
      },
    ],
  },
  {
    id: 'link-festival-2026',
    title: 'Link Festival 2026',
    date: '2026-10-30',
    client: 'Hand Talk',
    role: 'Melhorias na identidade visual, materiais gráficos e edição de vídeos',
    category: 'Design para eventos / Identidade visual / Acessibilidade digital',
    filters: ['eventos', 'branding'],
    description: [
      'Na edição de 2026 do Link Festival, realizada em 30 de outubro, dei continuidade ao meu trabalho em comunicação visual voltada à acessibilidade digital.',
      'Atuei nas melhorias da identidade visual do evento e no desdobramento dela em brindes, camisetas, crachás e banners, além de editar palestras e vídeos de divulgação.',
    ],
    links: [{ label: 'Conhecer o Link Festival', href: 'https://linkfestival.me/' }],
    // cores tiradas da arte principal desta edição: azul-marinho e o degradê dos círculos
    palette: { bg: '#0B2740', ink: '#FFFFFF', accent: '#FABD03', soft: '#13304D' },
    cover: { src: '/assets/projects/link-festival-2026/capa.webp', alt: 'Arte do Link Festival 2026: os dois personagens 3D do evento sobre fundo azul-marinho, um fazendo o sinal de "eu te amo" em Libras e a outra segurando o troféu com o símbolo da acessibilidade, ligados por círculos em degradê verde, lilás, azul e laranja.', width: 900, height: 600 },
    coverPosition: 'center',
    contentBlocks: [
      { type: 'image', bg: 'bg', image: { src: '/assets/projects/link-festival-2026/capa.webp', alt: 'Arte principal do Link Festival 2026 com os dois personagens do evento ligados por círculos em degradê.', width: 900, height: 600 } },
      {
        type: 'feature', layout: 'split', bg: 'bg', color: 'ink',
        titleGradient: ['#51FCC4', '#8991FC', '#5AB4EF', '#F9A23A', '#FABD03'],
        image: { src: '/assets/projects/link-festival-2026/painel-evento.webp', alt: 'Convidada ao lado do painel do Link by Hand Talk, com patrocinadores no topo, a marca Link, o slogan "Onde Protagonismo, Inovação e Negócios se encontram" e os dois personagens do festival.', width: 1106, height: 1600 },
        title: 'Melhorias na identidade visual do evento',
        body: ['A identidade revisada foi aplicada nos painéis, banners, crachás, camisetas e brindes do festival.'],
      },
      { type: 'band', text: 'Onde protagonismo, inovação e negócios se encontram.', gradient: ['#51FCC4', '#8991FC', '#5AB4EF', '#F9A23A', '#FABD03'], color: '#0B2740' },
      { type: 'image', bg: 'bg', wide: true, image: { src: '/assets/projects/link-festival-2026/pagina-palestras-brindes.webp', alt: 'Página com fotos do evento: painel no palco com três convidados, visitantes conversando num estande e uma participante mostrando a ecobag do festival.', width: 1179, height: 1437 } },
      { type: 'image', bg: 'bg', wide: true, image: { src: '/assets/projects/link-festival-2026/pagina-convidados-painel.webp', alt: 'Página com fotos do evento: três apresentadores no espaço do festival e participantes fazendo o sinal de "eu te amo" em Libras diante do painel do Link.', width: 1179, height: 1427 } },
      { type: 'image', bg: 'bg', wide: true, image: { src: '/assets/projects/link-festival-2026/pagina-palco.webp', alt: 'Página com fotos das palestras no palco do Link Festival, com telões mostrando as apresentações.', width: 1179, height: 1438 } },
      { type: 'images', layout: 'duo', bg: 'bg', images: [
        { src: '/assets/projects/link-festival-2026/camiseta.webp', alt: 'Participante de costas vestindo a camiseta do evento com a frase "Conexões que transformam negócios".', width: 1179, height: 1437 },
        { src: '/assets/projects/link-festival-2026/placa-premiacao.webp', alt: 'Participante segurando a placa de premiação "Iniciativas Inclusivas", com texto em braile, usando o crachá do evento.', width: 1179, height: 1440 },
      ] },
      { type: 'link', bg: 'bg', light: true, href: 'https://linkfestival.me/', label: 'Conhecer o Link Festival' },
    ],
  },
  {
    id: 'setembro-surdo',
    title: 'Setembro Surdo',
    date: '2026-09', // confirmado pelo Armenson (10/12)
    client: 'Hand Talk',
    role: 'Designer gráfico: identidade visual e materiais da campanha',
    category: 'Campanha / Comunicação digital / Acessibilidade digital',
    filters: ['campanhas', 'branding', 'social-media', 'motion'],
    description: [
      'Campanha do Setembro Surdo, mês de visibilidade e valorização da comunidade surda, com o tema “Da resistência ao protagonismo”.',
      'Como designer gráfico da Hand Talk, construí a identidade visual da campanha com Roberto Castejon, designer gráfico e pessoa surda, levando a perspectiva da comunidade para dentro do processo criativo. Também criei e-mails, landing page, material rico, posts de divulgação e vídeos em Libras.',
    ],
    // cores tiradas das próprias peças: azul-marinho, azul-claro do "SURDO" e o amarelo de destaque
    palette: { bg: '#0E385A', ink: '#FFFFFF', accent: '#FFDB65', soft: '#50A9E0' },
    cover: { src: '/assets/projects/setembro-surdo/capa.webp', alt: 'Marca do Setembro Surdo sobre fundo azul: "setembro" em branco, "SURDO" em azul-claro com uma figura na letra O, o slogan "Da resistência ao protagonismo" em amarelo e uma mão amarela sinalizando em Libras.', width: 1254, height: 1254 },
    coverPosition: 'center',
    contentBlocks: [
      { type: 'image', bg: 'bg', image: { src: '/assets/projects/setembro-surdo/banner.webp', alt: 'Banner do Setembro Surdo: dois personagens 3D sinalizando em Libras ao redor do título "Setembro Surdo – Da resistência ao protagonismo", sobre fundo azul.', width: 851, height: 315 } },
      { type: 'video', title: 'Vídeo da campanha Setembro Surdo no Instagram', embed: 'https://www.instagram.com/reel/DcwYeAvjlQw/embed/', watch: 'https://www.instagram.com/reel/DcwYeAvjlQw/', watchLabel: 'Assistir no Instagram ↗', width: 9, height: 16, bg: 'bg' },
      { type: 'image', image: { src: '/assets/projects/setembro-surdo/mockup-landing-page.webp', alt: 'Mockup: notebook com a landing page Pessoas surdas na liderança: desafios, oportunidades e o papel das empresas, com dois personagens 3D da Hand Talk e os primeiros dados do material.', width: 1536, height: 1024 } },
      { type: 'link', bg: 'bg', light: true, href: 'https://acessibilidade.handtalk.me/landing-page-pessoas-surdas-na-lideranca', label: 'Ver a landing page' },
      { type: 'image', image: { src: '/assets/projects/setembro-surdo/mockup-emails.webp', alt: 'Mockup: três telas do e-mail da campanha Setembro Surdo, com a abertura, os tópicos do material Pessoas surdas na liderança e a citação de Darley Goulart.', width: 1536, height: 1024 } },
      { type: 'image', image: { src: '/assets/projects/setembro-surdo/mockup-redes-sociais.webp', alt: 'Mockup: dois celulares com posts da Hand Talk, no Instagram o post Este post é um palco, com personagem 3D sinalizando, e no LinkedIn a citação de Darley Goulart com o botão Acessar gratuitamente.', width: 1536, height: 1024 } },
    ],
  },
  {
    id: 'lancamento-portfolio',
    title: 'Vídeo de lançamento do portfólio',
    date: '2026-12',
    role: 'Motion design',
    category: 'Motion design / Projeto autoral',
    filters: ['motion'],
    tools: ['Adobe Photoshop', 'Adobe Illustrator', 'Claude'],
    techniques: ['Motion design', 'Edição com inteligência artificial'],
    description: [
      'Para o lançamento deste portfólio, decidi elaborar um vídeo profissional com a ajuda de inteligência artificial.',
      'Reuni todos os elementos da minha identidade visual, montei todas as telas no Photoshop e no Illustrator e usei o Claude para elaborar a edição do vídeo a partir desses elementos. O projeto também foi um teste para descobrir o que o Claude pode oferecer na criação de vídeos.',
    ],
    // capa = quadro do próprio vídeo (aos 7 s); vídeo recodificado para a web (1080p, 30 fps), som mantido
    cover: { src: '/assets/projects/lancamento-portfolio/capa.webp', alt: 'Quadro do vídeo: página inicial do portfólio em perspectiva, com o título O design deve ter Acessibilidade sobre a ilustração das ondas.', width: 1400, height: 788 },
    coverPosition: 'center',
    contentBlocks: [
      { type: 'video', title: 'Vídeo de lançamento do portfólio', src: '/assets/projects/lancamento-portfolio/video.mp4', poster: '/assets/projects/lancamento-portfolio/capa.webp' },
    ],
  },
  {
    id: 'ygona-moura-soul',
    title: 'Ygona Moura — Soul',
    date: '2021-07-07',
    role: 'Ilustração',
    category: 'Ilustração digital / Projeto autoral',
    filters: ['ilustracao'],
    tools: ['Adobe Photoshop'],
    techniques: ['Ilustração digital'],
    description: [
      'Ilustração de Ygona Moura inspirada no universo visual da animação Soul, da Pixar.',
      'O exercício foi adaptar uma pessoa real à linguagem de um filme de animação, mantendo os traços que a tornam reconhecível.',
    ],
    cover: { src: '/assets/projects/ygona-moura-soul/capa.webp', alt: 'Ilustração Ygona Moura no estilo de Soul: personagem azul-turquesa de cabelo longo fazendo o sinal de paz com a mão, sobre fundo azul-escuro.', width: 1200, height: 1200 },
    coverPosition: 'center',
    gallery: [
      { src: '/assets/projects/ygona-moura-soul/ilustracao.webp', sm: '/assets/projects/ygona-moura-soul/ilustracao-1400.webp', alt: 'Ilustração Ygona Moura no estilo de Soul: personagem azul-turquesa de cabelo longo, sobrancelhas marcadas e óculos de natação na cabeça, sorrindo e fazendo o sinal de paz com a mão, sobre fundo azul-escuro com reflexo no chão.', width: 1667, height: 1667 },
    ],
  },
  {
    id: 'social-media-acai-2021',
    title: 'Social media — Açaí',
    date: '2021-07-07',
    role: 'Design para redes sociais',
    category: 'Social media / Design para comunicação digital',
    filters: ['social-media'],
    tools: ['Adobe Photoshop'],
    description: [
      'Posts criados para as redes sociais de uma açaiteria, para divulgar a loja e apresentar o cardápio.',
      'O desafio do cardápio foi organizar muitas informações em uma única peça, fácil de consultar no celular, sem perder o apelo visual do produto.',
    ],
    cover: { src: '/assets/projects/social-media-acai-2021/capa.webp', alt: 'Post Açaí hoje!: dois copos de açaí com frutas e complementos sobre fundo roxo, com folhas de palmeira e o WhatsApp para pedidos.', width: 1200, height: 1200 },
    coverPosition: 'center',
    gallery: [
      { src: '/assets/projects/social-media-acai-2021/post.webp', sm: '/assets/projects/social-media-acai-2021/post-1400.webp', alt: 'Post Açaí hoje!: título em amarelo e branco com um emoji no Ç, dois copos de açaí com morango, banana, granola e cereal de chocolate, sobre fundo roxo com folhas de palmeira e o número de WhatsApp.', width: 2000, height: 2000 },
      { src: '/assets/projects/social-media-acai-2021/cardapio.webp', sm: '/assets/projects/social-media-acai-2021/cardapio-1400.webp', alt: 'Cardápio de copos de açaí: tamanhos de 300, 400 e 500 ml por R$ 5, R$ 8 e R$ 10, e as combinações Granulado, Tradicional, Fit, Puro, Top Frutas, Tropical, Paçoca e Sua escolha, ao redor de dois copos de açaí sobre fundo roxo.', width: 2000, height: 2166 },
    ],
  },
  {
    id: 'vicente-designer',
    title: 'Vicente Designer — Identidade visual',
    date: '2026-12',
    role: 'Identidade visual',
    category: 'Branding / Identidade visual / Projeto autoral',
    filters: ['branding'],
    techniques: ['Construção em malha modular'],
    description: [
      'Identidade visual da minha marca pessoal, Vicente Designer, reunida em um manual que orienta o uso da marca em aplicações digitais e impressas, incluindo este portfólio.',
      'O desafio foi equilibrar o lado humano e bem-humorado da ilustração com o rigor de quem pensa comunicação para marcas e instituições, em um sistema com contraste e leitura em qualquer meio.',
    ],
    cover: { src: '/assets/projects/vicente-designer/capa.webp', alt: 'Adesivo do retrato ilustrado sobre foto em preto e branco de uma rua histórica do Recife.', width: 1400, height: 1027 },
    coverPosition: 'center',
    // manual completo (versão 2026): as 27 páginas, na ordem original (pedido do Armenson, 22/12)
    contentBlocks: [
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-01.webp', alt: 'Capa do manual de identidade visual: assinatura Vicente Designer em branco sobre foto em preto e branco do Recife, com rio, prédios e escultura.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-02.webp', alt: 'Sumário do manual, com as seções e os números das páginas.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-03.webp', alt: 'Conceito da marca: estrela preta de quatro pontas com a frase design que inclui, ao lado do texto de apresentação.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-04.webp', alt: 'A essência da marca: assinatura Vicente Designer, texto de apresentação e retrato de Armenson Vicente em moldura oval.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-05.webp', alt: 'Tom de voz: próximo, claro, criativo e inclusivo.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-06.webp', alt: 'Assinatura Vicente Designer em duas versões: em branco sobre fundo preto e em preto sobre textura de papel.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-07.webp', alt: 'Entendendo o logotipo: assinatura completa com símbolo, logotipo e tagline identificados.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-08.webp', alt: 'Construção da marca: assinatura sobre malha modular, com 18x de largura por 6x de altura.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-09.webp', alt: 'Margem de segurança: área livre ao redor das versões horizontal, vertical e símbolo.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-10.webp', alt: 'Versões da marca: horizontal, vertical e símbolo, com as reduções mínimas de cada uma.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-11.webp', alt: 'Paleta de cores: Tinta #171717, Grafite #3F3F3F, Cinza #818181, Papel #F3F3F3 e Branco #FFFFFF.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-12.webp', alt: 'A marca em cores: combinações aprovadas da assinatura sobre fundos claros, escuros e foto.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-13.webp', alt: 'Uso incorreto das cores: exemplos da assinatura com baixo contraste ou fora da paleta.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-14.webp', alt: 'Aplicações proibidas: exemplos da assinatura distorcida, rotacionada, espelhada e com efeitos.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-15.webp', alt: 'Tipografia: família Metropolis nos pesos Light, Regular, Medium, Bold e ExtraBold.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-16.webp', alt: 'Hierarquia tipográfica: níveis de texto com pesos e tamanhos para digital e impresso.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-17.webp', alt: 'Adesivo do retrato ilustrado sobre foto em preto e branco de uma rua histórica do Recife.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-18.webp', alt: 'Adesivos de Saturno sorridente e de estrela sobre fotos em preto e branco de construções do Recife.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-19.webp', alt: 'Elementos de apoio: ilustração de ondas em traço, estrela de quatro pontas, adesivos e textura de papel.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-20.webp', alt: 'Componentes: botões e tags em pílula, cards, linhas divisórias e padrão de título.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-21.webp', alt: 'Pílula luminosa: endereço www.souvicente.com.br em uma cápsula com brilho suave sobre fundo preto.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-22.webp', alt: 'Abertura das aplicações: notebook com a página inicial do portfólio.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-23.webp', alt: 'Aplicações em redes sociais: dois posts e um story com a identidade Vicente.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-24.webp', alt: 'Aplicação em papelaria: caderno claro com a assinatura e as ondas em traço, cartão de visita preto e caneta.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-25.webp', alt: 'Aplicações em objetos: caneca preta com o retrato ilustrado e carimbo de madeira com o símbolo.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-26.webp', alt: 'Aplicações em camisetas: retrato ilustrado no peito e ilustração das ondas nas costas.', width: 1920, height: 1080 } },
      { type: 'image', image: { src: '/assets/projects/vicente-designer/pagina-27.webp', alt: 'Encerramento do manual: Obrigado, com o retrato ilustrado e o endereço do site.', width: 1920, height: 1080 } },
    ],
  },
];

/**
 * Prévia de aprovação: com PUBLIC_PREVIEW_DEMO=1 no build, os projetos ainda sem capa aparecem com um
 * quadro neutro "Capa pendente", só para validar cards e modais. No site final eles ficam escondidos.
 */
export const previewDemo = import.meta.env.PUBLIC_PREVIEW_DEMO === '1';

/**
 * Ordem da galeria em "Todos" (pedido do Armenson, 10/12): os projetos mais fortes e completos primeiro,
 * alternando categorias. Projeto fora desta lista entra no fim.
 */
const ORDER = [
  'itau-hand-talk', 'lancamento-portfolio', 'link-festival-2026', 'vicente-designer',
  'birds-of-a-feather', 'monique-barros', 'setembro-surdo', 'tons-de-pitanga',
  'link-festival-2025', 'leeches', 'instituto-cervantes-orgulho-2022',
  'mapa-tabaobi-smart-hotel', 'rihanna', 'sementes-comunicacao-2021',
  'light-shower', 'o-palestrante-capiva-criativa',
];
const rank = (p: Project) => { const i = ORDER.indexOf(p.id); return i < 0 ? ORDER.length : i; };
export const visibleProjects = () =>
  projects.filter((p) => p.cover || previewDemo).sort((a, b) => rank(a) - rank(b));

const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
/** '2024-11-21' → '21 de novembro de 2024'; '2026' → '2026'. */
export function formatDate(date: string) {
  if (!date) return '';
  const [y, m, d] = date.split('-').map(Number);
  if (!m) return String(y);
  if (!d) return `${months[m - 1]} de ${y}`;
  return `${d} de ${months[m - 1]} de ${y}`;
}

export const filterLabel = (id: FilterId) => filters.find((f) => f.id === id)?.label ?? id;
