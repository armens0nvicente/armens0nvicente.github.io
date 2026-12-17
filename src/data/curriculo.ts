/**
 * Página Currículo — textos enviados pelo Armenson em 09/12. Editar aqui (não inventar dados).
 * Campos vazios ('' ou ausentes) simplesmente não aparecem na página: nada de "a confirmar" na tela.
 */
export const cv = {
  pageTitle: 'Currículo | Armenson Vicente',
  description: 'Currículo de Armenson Vicente, designer gráfico e ilustrador em Recife, Pernambuco.',
  intro: {
    over: 'Meu nome é',
    name: 'Armenson Vicente',
    role: 'Designer Gráfico & Ilustrador',
    bio: [
      'Minha atuação no design conecta criatividade, estratégia e experiência do público. Desenvolvo soluções visuais para diferentes contextos, combinando direção de arte, branding, comunicação digital, ilustração e motion design.',
      'Minha experiência com Social CRM e Customer Experience amplia minha compreensão sobre a relação entre marcas e pessoas, enquanto a acessibilidade digital orienta meu interesse pela construção de experiências mais inclusivas.',
      'Valorizo o aprendizado contínuo, a colaboração multidisciplinar e a experimentação criativa, incluindo o uso estratégico da inteligência artificial como ferramenta de apoio ao design.',
    ],
  },
  /** Botão "Baixar currículo ↓": fica oculto enquanto pdf estiver vazio. Ex.: '/assets/docs/armenson-vicente-curriculo.pdf' */
  pdf: '/assets/docs/Armenson_Vicente_Curriculo_Design_Grafico.pdf', // versão sem telefone (pedido do Armenson, 10/12)

  /** Educação no formato do currículo antigo (pedido de 09/12): graduação + cursos da Domestika. */
  education: [
    { status: 'Concluído', place: 'Recife, PE - Brasil', name: 'Centro Universitário Maurício de Nassau', detail: 'Bacharelado em Publicidade e Propaganda' },
    { status: 'Concluído', place: 'Domestika.org', name: 'Ilustração Search and Find no Procreate', detail: 'Um curso de Victor Beuren' },
    { status: 'Concluído', place: 'Domestika.org', name: 'Cenas atmosféricas no Procreate', detail: 'Um curso de Ramona Wultschner' },
  ],
  languages: [
    { name: 'Português', detail: 'Idioma nativo' },
    { name: 'Espanhol', detail: 'Nível B1, com certificação DELE A2. Instituto Cervantes de Recife.' },
    { name: 'Inglês', detail: 'Nível pré-intermediário. Formação pelo Programa Ganhe o Mundo.' },
  ],

  /** Experiências no formato do currículo antigo (pedido de 09/12) + parágrafo curto. Campos vazios não aparecem. */
  experience: [
    {
      company: 'Hand Talk by Sorenson', role: 'Marketing Designer Júnior', period: '11/2024 - 12/2026', mode: 'Remoto',
      desc: 'Desenvolvimento de campanhas, sistemas visuais, materiais B2B e B2C, apresentações comerciais, motion design e projetos de comunicação voltados à acessibilidade digital.',
    },
    {
      // pedido do Armenson (10/12): datas corrigidas por ele (10/2024 a 03/2025); cargo e texto a partir do PDF do currículo
      company: 'Elife', role: 'Estagiário de CRM', period: '10/2024 - 03/2025', mode: 'América Latina',
      desc: 'Gestão de relacionamento digital, community management e Customer Experience (CX) para marcas como Friboi, Seara, Delícia e Primor, com redação criativa e monitoramento da reputação das marcas.',
    },
    {
      // texto a partir da resposta do Armenson (09/12): "fiz tudo o que um designer faz, mas voltado para hotéis e pousadas"
      company: 'Agência Plano Mestre Comunicação', role: 'Designer Gráfico Júnior', period: '09/2023 - 10/2024', mode: 'Recife, PE - Brasil',
      desc: 'Atuação completa em design gráfico voltada para hotéis e pousadas, criando peças e materiais de comunicação para os clientes da agência.',
    },
    {
      // pedido do Armenson (17/12): freela, dados e texto do anexo dele (local não informado, campo vazio não aparece)
      company: 'Divina Pharma', role: 'Designer Gráfico Freelancer', period: '09/2023 - 12/2023', mode: '',
      desc: 'Elaboração de artes em diversos formatos para as redes sociais da Divina Pharma, aumentando a presença da marca neste meio.',
    },
    {
      company: 'Instituto Cervantes de Recife', role: 'Estágio em Publicidade e Propaganda', period: '10/2021 - 09/2023', mode: 'Recife, PE - Brasil',
      desc: 'Desenvolvimento de materiais gráficos, campanhas institucionais, conteúdos para redes sociais e comunicação visual voltada à divulgação de atividades culturais e educacionais.',
    },
    {
      // pedido do Armenson (17/12): texto a partir do currículo em PDF
      company: 'Sementes Comunicação', role: 'Monitor em Direção de Arte', period: '03/2021 - 07/2021', mode: 'Recife, PE - Brasil',
      desc: 'Apoio à direção de arte e à conceituação criativa, com layouts para redes sociais e desdobramento de peças para diferentes formatos digitais, seguindo diretrizes de identidade visual.',
    },
  ] as { company: string; role: string; period: string; mode: string; desc: string }[],

  /** Habilidades: cada linha é um trecho do caminho (as pílulas se ligam por linhas e estrelas, em "zigue-zague"). */
  skills: [
    'Direção de Arte', 'Identidade Visual', 'Branding', 'Ilustração Digital', 'Motion Design',
    'Social CRM', 'Customer Experience', 'Acessibilidade Digital', 'Inteligência Artificial aplicada ao Design',
  ],
  /* Lista completa enviada antes (fora da página para manter o bloco proporcional, pedido de 09/12):
     Edição de Vídeo, Desdobramentos de Campanhas, Materiais ON e OFF, Comunicação Digital, Social Media,
     Prototipagem Digital, HTML e CSS com apoio de IA. */

  tools: ['photoshop', 'illustrator', 'aftereffects', 'procreate', 'powerpoint', 'slides', 'chatgpt', 'claude'] as const,
};
