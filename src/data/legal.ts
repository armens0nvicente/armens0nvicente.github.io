/**
 * Textos dos modais "Política de Privacidade" e "Acessibilidade" (rodapé).
 * Baseados no que o site realmente faz (revisado em 09/12/2026). Ao mudar o site (ex.: hospedagem,
 * ferramenta de análise, formulário), atualize estes textos.
 */
export interface InfoSection { title?: string; paragraphs?: string[]; list?: string[] }
export interface InfoPage { id: string; title: string; updated: string; sections: InfoSection[] }

export const infoPages: InfoPage[] = [
  {
    // Reescrita em 10/12 a pedido do Armenson (texto mais formal, no formato da LGPD).
    id: 'privacidade',
    title: 'Política de Privacidade',
    updated: 'Última atualização: dezembro de 2026',
    sections: [
      { paragraphs: [
        'Esta Política de Privacidade explica como são tratadas as informações de quem visita o portfólio de Armenson Vicente (souvicente.com.br), em conformidade com a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD).',
      ] },
      { title: '1. Responsável', paragraphs: [
        'O responsável por este site e pelo tratamento das informações aqui descritas é Armenson Vicente, designer gráfico, com atuação em Recife, Pernambuco, Brasil.',
      ] },
      { title: '2. Informações coletadas', paragraphs: [
        'Este site não possui cadastro, formulários, área de login ou ferramentas de análise de audiência. Nenhum dado pessoal é solicitado ou coletado diretamente durante a navegação.',
      ] },
      { title: '3. Cookies e armazenamento local', paragraphs: [
        'O site não utiliza cookies, nem ferramentas de publicidade ou rastreamento.',
        'Para o funcionamento da navegação, são guardadas temporariamente no próprio navegador informações técnicas, como o filtro de projetos selecionado. Esses dados não identificam o visitante, não são enviados a nenhum servidor e são apagados ao encerrar a sessão de navegação.',
        'As preferências escolhidas nos recursos assistivos (como tamanho do texto ou contraste) também ficam guardadas apenas no navegador do visitante, para continuarem valendo nas próximas visitas. Elas podem ser apagadas a qualquer momento pela opção "Restaurar configurações originais".',
      ] },
      { title: '4. Hospedagem', paragraphs: [
        'O site é hospedado no GitHub Pages, serviço do GitHub, Inc. Por motivos de segurança, o GitHub registra o endereço IP dos visitantes, conforme a sua própria política de privacidade. O responsável por este site não tem acesso a esses registros.',
      ] },
      { title: '5. Conteúdos de terceiros', paragraphs: [
        'Alguns projetos apresentam vídeos do YouTube e do Instagram. Esses conteúdos só são carregados quando o visitante opta por reproduzi-los; a partir desse momento, aplicam-se as políticas de privacidade das respectivas plataformas. Os vídeos do YouTube utilizam o modo de privacidade aprimorada.',
        'A tradução para Libras utiliza o VLibras, ferramenta gratuita do Governo Federal. Ela só é carregada quando o visitante aciona a tradução; a partir desse momento, aplicam-se os termos e a política de privacidade do VLibras, que pede o consentimento do próprio visitante antes de coletar dados de uso.',
        'Os links para LinkedIn, Behance e outros sites externos abrem em uma nova aba e estão sujeitos às políticas de cada plataforma.',
      ] },
      { title: '6. Contato por e-mail', paragraphs: [
        'O contato é feito pelo serviço de e-mail escolhido pelo visitante (Gmail, Outlook ou o aplicativo do próprio dispositivo). As informações enviadas dessa forma são utilizadas exclusivamente para responder à mensagem e não são compartilhadas com terceiros.',
        'O currículo disponível para download contém o e-mail profissional do responsável pelo site. Baixar o arquivo não envia nenhuma informação do visitante.',
      ] },
      { title: '7. Direitos do titular', paragraphs: [
        'Nos termos da LGPD, você pode solicitar a qualquer momento a confirmação, o acesso, a correção ou a exclusão dos dados pessoais que tenha enviado por e-mail. Basta fazer o pedido pelo botão "Entre em contato".',
      ] },
      { title: '8. Alterações desta política', paragraphs: [
        'Esta política pode ser atualizada sempre que houver mudanças no site. A data da última atualização aparece no topo deste documento.',
      ] },
    ],
  },
  {
    id: 'acessibilidade',
    title: 'Acessibilidade',
    updated: 'Atualizada em dezembro de 2026',
    sections: [
      { paragraphs: [
        'Acredito em um design que vai além do visual. Por isso, este portfólio conta com recursos assistivos e tradução automática para Libras, em busca de uma navegação mais inclusiva e acessível.',
        'A acessibilidade digital faz parte da minha trajetória profissional, de campanhas como a do Itaú com a Hand Talk ao Link Festival, e quero que este site reflita esse compromisso.',
      ] },
      { title: 'Recursos disponíveis neste site', list: [
        'Botão "Recursos assistivos", na lateral direita da tela, com ajustes de texto, contraste, cores, cursor, régua e máscara de leitura, leitura em voz alta e pausa das animações. As escolhas ficam salvas no navegador.',
        'Botão "Tradução para Libras", que abre o VLibras, tradutor automático oficial e gratuito do Governo Federal. A tradução também pode ser aberta pelo painel de recursos assistivos.',
        'Atalho "Pular para o conteúdo principal" para quem navega pelo teclado.',
        'Links, botões, cards de projeto e janelas acessíveis pelo teclado, com indicação visível de foco.',
        'Janelas de projetos e de informações que fecham pelo X, pela tecla Esc ou com um clique fora, devolvendo o foco para onde ele estava.',
        'Textos alternativos nas imagens dos projetos.',
        'Palavras animadas do título também disponíveis em texto para leitores de tela.',
        'Botão "Pular introdução" durante a abertura.',
        'Faixa de recomendações que pausa com o mouse, com o foco do teclado ou com o toque.',
        'Vídeos de outras plataformas carregados só quando o visitante escolhe assistir.',
      ] },
      { title: 'Limitações conhecidas', paragraphs: ['Este site ainda não passou por uma avaliação técnica completa de conformidade com as diretrizes WCAG, por isso não declaro conformidade total. Algumas peças dos projetos são imagens que contêm texto; os textos alternativos resumem esse conteúdo. As animações do site ficam ativas por padrão e podem ser pausadas pela opção "Pausar animações" dos recursos assistivos. A tradução para Libras é automática e não substitui o trabalho de intérpretes humanos.'] },
      { title: 'Encontrou alguma dificuldade?', paragraphs: ['Se algo atrapalhou a sua navegação, me conte. Sua mensagem me ajuda a melhorar o site.'] },
    ],
  },
];
