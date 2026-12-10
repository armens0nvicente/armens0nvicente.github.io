/**
 * Recomendações do LinkedIn (prints enviados pelo Armenson em 09/12).
 * Só o primeiro nome, a miniatura da foto e um trecho fiel do texto original.
 * Miniaturas recortadas dos prints; nas que tinham o selo verde "#OpenToWork", o recorte exclui o selo.
 */
/** role: forma curta do título de perfil no LinkedIn (primeiro item do título, como está no print). */
/** photo: deixe '' para mostrar o ícone de usuário (pedido do Armenson, 10/12: fotos sem autorização ainda).
 *  As miniaturas foram tiradas do site e guardadas nos arquivos do projeto (recomendacoes-fotos/). Quando a pessoa
 *  autorizar, copie a foto de volta para public/assets/testimonials/ e volte o caminho dela aqui. */
export interface Testimonial { name: string; role: string; photo: string; quote: string }

export const testimonials: Testimonial[] = [
  { name: 'Ana', role: 'Marketing Manager', photo: '' /* /assets/testimonials/ana.webp */, quote: 'É o tipo de profissional que não se limita à descrição do seu cargo. Tem iniciativa, traz novas ideias, questiona, propõe soluções e está genuinamente interessado em contribuir para além das suas responsabilidades.' },
  { name: 'Rosi', role: 'Liderança em Marketing, Branding e Comunicação', photo: '' /* /assets/testimonials/rosi.webp */, quote: 'Em diversas ocasiões, quando eu já considerava uma entrega excelente, ele conseguia surpreender com uma versão ainda melhor.' },
  { name: 'Sueidy', role: 'Diretor comercial · Hand Talk by Sorenson', photo: '' /* /assets/testimonials/sueidy.webp */, quote: 'Sempre alto astral, extremamente competente e com entregas que a gente sabia de cara que eram dele: caprichadas, em altíssima qualidade, superando expectativas.' },
  { name: 'Jamile', role: 'Estrategista de Conteúdo', photo: '' /* /assets/testimonials/jamile.webp */, quote: 'Sua visão estética, seu olhar cuidadoso e sua capacidade de transformar ideias em soluções visuais fazem toda a diferença no desenvolvimento dos projetos.' },
  { name: 'Barbara', role: 'Head of Design', photo: '' /* /assets/testimonials/barbara.webp */, quote: 'Além do talento técnico evidente como designer, é extremamente criativo, propositivo e sempre traz ideias que elevam o nível do projeto.' },
  { name: 'Henrique', role: 'Analista de Growth e Performance', photo: '' /* /assets/testimonials/henrique.webp */, quote: 'Sempre executou para além das suas funções com maestria se mostrando interessado em aprender e a testar coisas novas.' },
  { name: 'Sara', role: 'Estrategista de Conteúdo', photo: '' /* /assets/testimonials/sara.webp */, quote: 'Sempre pensa estrategicamente, propõe soluções inovadoras e busca o aprimoramento de suas entregas.' },
  // adicionada em 10/12 (print enviado pelo Armenson); sem foto até a pessoa autorizar
  { name: 'Vanderson', role: 'Analista de CS', photo: '', quote: 'Sempre atencioso e ágil nas suas entregas. Sabe trabalhar em equipe e tem habilidades e competências que fazem a diferença por onde passa.' },
];
