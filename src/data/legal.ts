/**
 * Textos dos modais "Política de Privacidade" e "Acessibilidade" (rodapé).
 * Baseados no que o site realmente faz (revisado em 09/12/2026). Ao mudar o site (ex.: hospedagem,
 * ferramenta de análise, formulário), atualize estes textos.
 */
export interface InfoSection { title?: string; paragraphs?: string[]; list?: string[] }
export interface InfoPage { id: string; title: string; updated: string; sections: InfoSection[] }

export const infoPages: InfoPage[] = [
  {
    id: 'privacidade',
    title: 'Política de Privacidade',
    updated: 'Atualizada em dezembro de 2026',
    sections: [
      { paragraphs: ['Este portfólio existe para apresentar o meu trabalho. Ele não tem cadastro nem formulários e não coleta dados pessoais de quem o visita.'] },
      { title: 'Cookies e armazenamento no navegador', paragraphs: [
        'O site não usa cookies próprios nem ferramentas de análise de tráfego, publicidade ou rastreamento.',
        'Ele guarda apenas, no próprio navegador do visitante, a preferência do botão "Reduzir animações" e, durante a visita, informações temporárias de navegação, como o filtro de projetos escolhido e se a abertura já foi vista ao trocar de página. Essas informações não saem do dispositivo e podem ser apagadas a qualquer momento nas configurações do navegador.',
      ] },
      { title: 'Hospedagem', paragraphs: [
        'O site é hospedado no GitHub Pages. Como acontece em qualquer servidor, o GitHub registra o endereço IP de quem acessa as páginas, por motivos de segurança. Esse registro é feito pelo GitHub, conforme a política de privacidade dele, e eu não tenho acesso a esses dados.',
      ] },
      { title: 'Conteúdos de outras plataformas', paragraphs: [
        'Alguns projetos têm vídeos do YouTube e do Instagram. Eles só são carregados quando o visitante clica para assistir; a partir desse momento, valem as políticas de privacidade dessas plataformas. O vídeo do YouTube usa o modo de privacidade aprimorada.',
        'As fontes, as imagens e os demais arquivos do site são carregados do próprio site, sem serviços externos.',
      ] },
      { title: 'Links externos', paragraphs: ['Os links para o LinkedIn, o Behance e outros sites abrem em uma nova aba e seguem as políticas de privacidade de cada plataforma.'] },
      { title: 'Currículo em PDF', paragraphs: ['O currículo disponível para download contém o meu e-mail profissional, para facilitar o contato de recrutadores. Baixar o arquivo não envia nenhuma informação sua.'] },
      { title: 'Contato por e-mail', paragraphs: ['Os botões de contato oferecem três caminhos: Gmail, Outlook ou o aplicativo de e-mail do seu dispositivo. As informações que você enviar por e-mail serão usadas apenas para responder à sua mensagem.'] },
    ],
  },
  {
    id: 'acessibilidade',
    title: 'Acessibilidade',
    updated: 'Atualizada em dezembro de 2026',
    sections: [
      { paragraphs: ['A acessibilidade digital faz parte da minha trajetória profissional, de campanhas como a do Itaú com a Hand Talk ao Link Festival. Por isso, quero que este portfólio também seja fácil de navegar para todas as pessoas.'] },
      { title: 'Recursos disponíveis neste site', list: [
        'Atalho "Pular para o conteúdo principal" para quem navega pelo teclado.',
        'Links, botões, cards de projeto e janelas acessíveis pelo teclado, com indicação visível de foco.',
        'Janelas de projetos e de informações que fecham pelo X, pela tecla Esc ou com um clique fora, devolvendo o foco para onde ele estava.',
        'Textos alternativos nas imagens dos projetos.',
        'Palavras animadas do título também disponíveis em texto para leitores de tela.',
        'Botão "Reduzir animações", no rodapé, que desliga as animações de rolagem e fica salvo no navegador.',
        'Botão "Pular introdução" durante a abertura.',
        'Faixa de recomendações que pausa com o mouse, com o foco do teclado ou com o toque.',
        'Vídeos de outras plataformas carregados só quando o visitante escolhe assistir.',
      ] },
      { title: 'Limitações conhecidas', paragraphs: ['Este site ainda não passou por uma avaliação técnica completa de conformidade com as diretrizes WCAG, por isso não declaro conformidade total. Algumas peças dos projetos são imagens que contêm texto; os textos alternativos resumem esse conteúdo. As ondas e as palavras do topo da página seguem em movimento contínuo, mesmo com o botão "Reduzir animações" ativado.'] },
      { title: 'Encontrou alguma dificuldade?', paragraphs: ['Se algo atrapalhou a sua navegação, me conte. Sua mensagem me ajuda a melhorar o site.'] },
    ],
  },
];
