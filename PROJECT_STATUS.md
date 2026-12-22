# Status do projeto

## Aprovado
- Fase 02: abertura ("apaixonado", 2026-12-08).

## Concluído (aguardando aprovação)
- Botões: componente `AnimatedButton.astro` agora é a conversão HTML/CSS do FlowButton (pedido de 08/12), aplicado a todos os botões. Variantes `dark`/`light`, ícones por função, entrada a partir do centro mantida.
- Fase 07: galeria (`ProjectsGallery.astro`, `scripts/gallery.ts`, dados em `src/data/projects.ts`, capas provisórias em `public/assets/projects/placeholders/`). 2 colunas (1 no celular), capas 15:11, filtros com estado salvo na sessão, mensagem de categoria vazia, encerramento com estrelas. Sem páginas individuais: itens sem `route` não são links.
- Metropolis Medium (500) adicionada a partir de @fontsource/metropolis 5.3.1 (mesma família, domínio público).
- Fase 05: Sobre mim (`About.astro`, textos em `src/data/profile.ts`), alinhado à composição enviada em 08/12 (±2 px).
- Céu da hero: linhas em 2 camadas com deriva contínua para a esquerda (150 s / 210 s), recortadas pela moldura; botão discreto de pausar (WCAG 2.2.2); pausa fora da tela; estático com movimento reduzido.
- Botão: hover refeito com a mesma mecânica do ButtonWithIconDemo (padding + right + rotate-45, 500 ms); tamanho da hero reduzido (35u).
- Fase 04: `src/components/ui/AnimatedButton.astro` + `src/scripts/buttons.ts`. HTML/CSS nativo (sem React/shadcn/lucide). Entrada: cápsula expande do centro (clip-path), texto e círculo deslizam. Hover: círculo atravessa, texto desliza, seta gira (`hoverRotate`). Variantes `dark`/`light`; ícones `arrow`/`external`/`download`. Proporções derivadas de `--h`.
- Fase 01: análise, estrutura Astro, tokens, fontes WOFF2, textura repetível.
- Fase 02: splash (bounce + pulsação), fade da lua, split reveal, botão "Pular introdução", 1x por sessão.
- Base da hero (provisória para a prévia): moldura + ondas da arte original, traços do céu, menu, título, estrelas.

## Decisões
- Transição escura "Projetos" (Ref. 05) cancelada: a galeria vem logo após o Sobre.
- A "forma orgânica" é a estrela grande cortada pela borda esquerda (`.about__bigstar`).
- Título e botão da hero ficam atrás das ondas. Botões em Metropolis Bold (briefing).
- Foto do Sobre: arte já recortada com moldura (`public/assets/images/profile-photo.webp`).
- Ondas totalmente estáticas (arquivo único). A arte já inclui a moldura de linhas duplas.
- Fundos escuros sempre #171717.
- Textura: original sem vinheta (passa-alta) e com bordas mescladas para repetir sem emendas, tile de 1024 px.
- Mobile: moldura estendida em CSS, alinhada às linhas da arte; título e botão acima das ondas.

## Pendências / assets faltantes
- Código ScrollReelTestimonials.
- Projetos reais (capas, textos, categorias) e páginas individuais.
- Foto do Sobre em resolução maior (atual 518 × 745 px; ideal ~1000 px de largura).
- Lua da splash em SVG ou PNG 2x (atual 186 px fica suave em telas retina).
- Favicon autoral.

## Próxima tarefa
Aprovação da Fase 07 → Fase 08 (recomendações). Pendente: posição do botão do currículo.

## 2026-12-08 — Header: ondas 006
- Arte substituída por 006-ondas_header_portfolio (1617×578, moldura incluída). Hero 555u, moldura 394.4u.
- Linhas do céu e botão de pausa REMOVIDOS a pedido do usuário.
- Título 44u / 116u (B de "Bem" com a parte inferior esquerda atrás da crista) e botão menor (13u), ambos ATRÁS das ondas. Mobile: moldura min(82vw,360px).

## 2026-12-08 — Motion design e animações na rolagem (aguardando aprovação)
- Sistema reutilizável: `src/scripts/motion/` (index.ts = gatilhos ScrollTrigger + coreografia da hero; presets.ts = fade-up, fade-down, fade-in, slide-left/right, bounce, pop, star-large, image-reveal, mask-up, words, line-expand, l-draw, card, handwriting; viewport-fade.ts = máscara inferior). Estilos: `src/styles/motion.css`. Tempos: `src/config/motion.ts` (heroMotion, scrollMotion).
- Uso: `data-m="preset"` (+ data-m-dur/delay/ease/dist/scale/at/start/end/scrub/origin); `data-m-group` para sequências. Reverse ao voltar acima do ponto de entrada (toggle play/reverse, reverse 1,6× mais rápido); linhas da galeria em scrub.
- "Bem vindo": SVG com os contornos originais da Hunters + máscara de 18 traços que seguem a escrita (`src/data/hero-handwriting.ts`, gerado por `tools/handwriting/`). No fim, troca pelo texto real (desenho idêntico).
- Estrelas: `star-group(-h)-1..4.png` (peças recortadas da arte original), componente `StarGroup.astro`.
- Máscara inferior: camada com a mesma textura de papel alinhada à página + camada #171717 sobre seções `data-dark`; some no fim da página.
- Acessibilidade: prefers-reduced-motion e botão "Reduzir animações" (localStorage `av-motion`, hoje no placeholder de Contato → mover para o rodapé). Foco do teclado conclui a animação e sai de baixo da máscara.
- Limitações: moldura da foto faz parte do PNG (revela junto com a foto); depoimentos (Fase 08) e rodapé ainda não existem.

### Refinamentos 2026-12-08 (2)
- Abertura: camada branca (`.splash__light`) entre painéis e página, some em 0,7 s junto com a abertura dos painéis (`opening.light`).
- "Bem vindo": um único lápis contínuo (traços ligados sem pausa, levantadas de caneta curtas), 1,75 s; sem troca SVG→texto no final (o SVG fica; texto real invisível para acessibilidade) → nenhum deslocamento. Traços mais largos (cobertura 99,99%).
- Rolagem: região de revelação = 25% inferiores. Animações acompanham a rolagem (scrub 0,9) de `top 98%` a `top 74%`; estrelas/filtros/grupos disparam em `top 88%`. Máscara inferior mais baixa (7vh) e concentrada na borda.
- Correção: `scrollbar-gutter: stable` (a barra de rolagem não muda mais a largura no fim da abertura).

## 2026-12-08 — Header: manifesto + ondas animadas (aguardando aprovação)
- Copy: "O design deve ter" + Impacto → Identidade → Propósito → Personalidade → Significado (loop). Texto em `src/data/hero-copy.ts`. Leitores de tela ouvem a frase completa uma vez (palavras animadas com aria-hidden).
- Fade Through (`src/scripts/hero-ambient.ts`, parâmetros em `config/motion.ts › wordCycle`): saída 260 ms (−4 px), entrada 420 ms (+6 px, blur 2 px, escala .99). Intervalo 2,5 s. Palavras empilhadas em uma grade (largura da maior palavra) → nada se move.
- Ondas: vídeo WebM com transparência enviado pelo autor (`hero-waves-anim.webm`, sem reconversão), carregado durante a abertura. Quadro estático = 1º quadro do vídeo (`hero-waves-still.webp`): aparece até o vídeo tocar, com movimento reduzido e em navegadores sem transparência em WebM (ex.: Safari).
- O vídeo tem proporção mais alta que a arte 006 → moldura 1103 × 469,7u, hero 630,3u (decisão pendente do usuário).
- Escrita à mão removida (SVG, dados e gerador). Arte 006 estática removida da página.
- Botão discreto pausar/retomar (ondas + palavras); pausa sozinho fora da tela e com aba inativa.
- Atualização: ondas agora usam o GIF enviado (`hero-waves-anim.gif`, 960×408, mesmo enquadramento do vídeo), pois o vídeo não animou para o usuário. O GIF perde as linhas finas da moldura → moldura do quadro original sobreposta (`hero-waves-frame.webp`). Pausar = mostra o quadro estático. WebM removido da página (guardado em assets-recebidos/007).
- Correções: o GIF nunca era exibido (erro meu no carregamento) → corrigido. Ondas e palavras agora rodam sempre (sem botão de pausa nem pausas automáticas; só param com "reduzir movimento" do sistema).
- A fonte Hunters enviada não tem acentos (todos os glifos acentuados estão vazios). Criado o "ó" de "Propósito" a partir do acento grave da própria fonte, espelhado (`hunters-400.woff2`). Pedir ao autor a versão completa da fonte, se existir.

## 2026-12-08 — GIF do header pelo método do teste isolado
- Header agora usa uma tag img comum com o endereço do GIF direto (mesmo arquivo do teste, teste-gif/ondas_otimizado-2.gif).
- Removidos: script que carregava o GIF depois, imagem parada por baixo (hero-waves-still), regras que escondiam o GIF até carregar,
  e o bloqueio por "reduzir movimento" do sistema (ondas e palavras agora nunca param, a pedido do autor).
- Mantida só a moldura de linhas finas por cima (transparente no resto, ~2% da área).
- Prévia: GIF publicado como arquivo separado (antes ia embutido dentro do HTML, 5,5 MB).
- Único GIF do portfólio é o do header.

## 2026-12-08 — Header com vídeo WebM do Cloudinary (substitui o GIF)
- video nativo (autoplay muted loop playsinline preload=auto) com a URL original do Cloudinary, sem parâmetros; preconnect no head.
- Começa a baixar ao ler a página (durante a abertura); a abertura não espera. Imagem parada (hero-waves-still.webp) fica por baixo
  até o 1º quadro do vídeo aparecer (classe .is-video). Pausa fora da tela (IntersectionObserver) e retoma.
- Reduzir movimento, Safari e iPhone/iPad: só a imagem parada (Apple não mostra transparência de WebM). O vídeo nem é baixado.
- GIF e moldura sobreposta removidos de public/.
- Prévia (claude.ai): a política de segurança do visualizador bloqueia vídeo de outros sites (media-src 'self' data: blob:),
  então lá aparece a imagem parada. Testado localmente com o 007 (mesma animação, 1280×544) no lugar da URL.
- Arquivo do vídeo recebido: assets-recebidos/009-ondas_equilibrada.webm (1920×816, VP9 com transparência, enquadramento idêntico à imagem parada).
- Prévia: só nela a URL do Cloudinary é trocada pelo arquivo da própria prévia (tools/inline.py), porque o visualizador bloqueia vídeo externo. O código do site continua com a URL do Cloudinary.

## 2026-12-08 14h35 — Vídeo local, implementação simples (pedido do autor)
- Cloudinary removido de tudo. Arquivo original em public/assets/video/ondas_equilibrada.webm (idêntico ao 009), caminho relativo.
- Header: só <video src autoplay muted loop playsinline preload=auto>. Sem script, sem imagem parada, sem pausa fora da tela,
  sem regra de reduzir movimento, sem depender da abertura. Prévia e site usam o mesmo código.

## 2026-12-08 16h45 — Etapa 02 (fases 01, 02 e base da 03)
- Sobre: linha "Identidade Visual | Ilustrações | Social Media" removida (e profile.areas). Texto do Sobre agora com margin 150u
  e .about com flow-root (evita colapso de margem). Estrelas mantidas.
- Animações: faixa de surgimento top 100% → 72% (scrub). Grupos agora acompanham a rolagem; só grupos de estrelas (bounce/pop/star-pop) tocam por inteiro (início em top 90%, reverso ao sair por baixo).
- Estrela grande: preset star-large = só deslocamento horizontal, começa inteira fora da tela (medido), start clamp(center bottom) → center 40%, scrub 1.2, power3.out.
- Estrelinhas: preset star-pop (0,02 → 1,12 → 1 em 0,54 s, intervalo 0,12 s, esquerda → direita), disparo quando a estrela grande chega a 80% (data-m-trigger=".about__bigstar", clamp(center 52%)).
- Desfoque inferior: .vfade = 5 camadas backdrop-filter com máscaras (15% da tela; 10% e 70% da intensidade no celular). Some no fim da página; não captura cliques.
- Projetos: copy "Meu universo criativo" / "Ideias que ganharam vida."; data/projects.ts reescrito (12 projetos, campos opcionais, blocos editoriais);
  cards = botões que abrem o modal (ProjectModal.astro + scripts/project-modal.ts, <dialog> nativo, fundo rgba(0,0,0,.85), 4:5, 300 ms).
- Projeto só aparece com `cover`. Prévia usa PUBLIC_PREVIEW_DEMO=1 (cards "Capa pendente" só na prévia). Build da prévia:
  PUBLIC_PREVIEW_DEMO=1 npx astro build --outDir /tmp/dist-demo; inline.py /tmp/dist-demo preview/index.html; copiar assets/video.
- Filtros agora por grupo (Ilustração, Branding, Campanhas, Comunicação, Eventos), só os que têm projetos visíveis.
- Avatar do modal: public/assets/images/avatar.webp (recorte da foto 004).

## 2026-12-08 17h — Projeto 01 Birds of a Feather (fase 04)
- Original: assets-recebidos/projetos/01-birds-of-a-feather/ (JPEG 2048², sem alteração). No site: public/assets/projects/birds-of-a-feather/ilustracao.jpg (mesmo arquivo) + capa.webp (1200², só para o card, enquadramento center 40%).
- Descrição enxugada para 2 parágrafos a pedido do autor (aguardando aprovação).
- Prévia: inline.py deixa /assets/projects/ como arquivos próprios da prévia (copiar a pasta para preview/assets/projects/).
- Projeto 02 LEECHES: original em assets-recebidos/projetos/02-leeches/; ilustracao.jpg (mesmo arquivo) + capa.webp (center 45%). Descrição enxugada para 2 parágrafos (aguardando aprovação).
- Projeto 03 LIGHT SHOWER: original em assets-recebidos/projetos/03-light-shower/; ilustracao.jpg + capa.webp (center 40%). Descrição curta escrita a partir da análise da imagem.
- Regra do autor: sempre analisar as imagens para a descrição ficar coesa com a obra. LEECHES 2º parágrafo reescrito com base na imagem.
- Projeto 04 O palestrante: original 906×1280 (baixa resolução) em assets-recebidos/projetos/04-o-palestrante/; usado como capa (center 15%) e no modal sem conversão. Feita a partir de fotografia do convidado (info do autor). Pedido de versão maior pendente.

## 2026-12-08 20h20 — Tons de Pitanga (fase 04, projeto 5)
- 14 páginas do PDF recebidas; originais em assets-recebidos/projetos/05-tons-de-pitanga/pagina-01..14 (sem alteração).
- Web: public/assets/projects/tons-de-pitanga/pagina-NN.webp (até 2000 px, q86). Capa = página 01 (peça da modelo).
- Modal: abertura, destaque laranja com frase do próprio PDF ("Com uma essência tropical e vibrante..."), logo, paleta, variações, tipografia, ilustrações, anúncios, vitrine, ecobag, caixa, caixas, cartão. Página Sobre (02) não entra como imagem.
- Descrição reescrita em 2 parágrafos; segue os créditos do PDF (Direção de arte – Luiz Felipe; Ilustração – Armenson). Pendente confirmar: papel dele, data (PDF diz 2022, cadastro 2023-07-15), ferramentas.

## 2026-12-08 20h25 — Rihanna (fase 04, projeto 6)
- Original 2048² em assets-recebidos/projetos/06-rihanna; ilustracao.jpg sem conversão + capa.webp 1200. Descrição reescrita em 2 parágrafos a partir da imagem.

## 2026-12-08 20h35 — Instituto Cervantes (fase 04, projeto 7)
- 5 PNGs em assets-recebidos/projetos/07-instituto-cervantes (peca-01..05). Web WebP em public/assets/projects/instituto-cervantes. Capa = peça Espaço livre (já 15:11). Peça de texto virou bloco de texto com as mesmas palavras, fundo vermelho #E84A34. Post + cartaz lado a lado (duo; CSS do duo agora sem corte).

## 2026-12-08 20h42 — Monique Barros (fase 04, projeto 8)
- 7 PNGs em assets-recebidos/projetos/08-monique-barros. Tela de textos (peca-02) fora da apresentação, a pedido; texto aproveitado na descrição. Capa = cartões. Modal: logo, moodboard, construção, versões, variações, cartões.
- Cervantes: descrição reduzida a 1 parágrafo (pedido do usuário).

## 2026-12-08 20h48 — Sementes (fase 04, projeto 9)
- PNG 875x880 em assets-recebidos/projetos/09-sementes. Modal usa o arquivo original; capa.webp = peça inteira com o fundo pêssego (255,232,210) estendido nas laterais até 15:11 (sem recorte; linha escura de 2px na base removida só na capa).
- Monique: símbolo é uma fênix (corrigido pelo usuário).

## 2026-12-08 21h02 — Itaú e Hand Talk (fase 04, projeto 10)
- Arquivos em assets-recebidos/projetos/10-itau-hand-talk (thumbnail do vídeo + post quadrado). Capa = thumbnail.
- Vídeo: YouTube yZsWfBxsOms em youtube-nocookie, carregado só ao clicar na capa (nada do YouTube antes), removido ao fechar o modal; link "Assistir no YouTube" abaixo. Na prévia (artifact) o player embutido é bloqueado pela política de segurança; o link funciona.
- Usuário confirmou: liderou a campanha; case em vídeo com o Itaú; material rico com dicas de acessibilidade para tomadores de decisão. Métricas seguem com a nota (não atribuídas a ele). Link do feedback da coordenadora: https://lnkd.in/p/eB_yUzVP (não verificado daqui).

## 2026-12-08 21h05 — Itaú ajustes (pedido do usuário)
- Capa = post quadrado (center 38%). Modal = só o vídeo. Indicadores retirados. Botões (case completo + feedback) agora ficam logo abaixo da descrição, no mesmo estilo do botão do header (campo `links` → [data-pm-links] no topo do modal, para qualquer projeto).

## 2026-12-08 21h10 — Galeria 3 por linha (pedido do usuário)
- Desktop (>=1000px) 3 colunas; tablet 640–999 2; celular 1. Título do card clamp(15px,1.2vw,18px). Altura da grade com 12 projetos em 1440: 1568px. Se ainda ficar longo, usuário pode pedir 4.

## 2026-12-08 21h16 — Linhas laterais únicas (pedido do usuário)
- tokens.css: --edge (100u) e --content-w (1103u) = bordas da moldura do header. Galeria usa essas linhas (removido o limite de 1216px que a deixava estreita em telas grandes). Sobre: foto começa em --edge; texto termina na linha direita (largura 643u). Celular: tudo a 16px das bordas, como o header.
- Medido: 1440/1920/2560/1100/390 — moldura, foto, texto e galeria nas mesmas bordas.

## 2026-12-08 21h34 — Mapa Tabaobi Smart Hotel (projeto novo, fora da lista original)
- Original 2160x1620 em assets-recebidos/projetos/11-mapa-tabaobi; ilustracao.jpg sem conversão + capa.webp 1200. Data 2024-02 (formatDate agora aceita AAAA-MM → "fevereiro de 2024"). Posicionado antes dos Link Festival. Sem ferramenta cadastrada.

## 2026-12-08 21h43 — Abertura sempre (pedido do usuário)
- BaseLayout: intro-play sempre (sem sessionStorage de visita, sem depender de reduced-motion do sistema nem do toggle "Reduzir animações"). Botão "Pular introdução" continua. Testado: recarregar, nova aba, reduced-motion, toggle off.
- A prévia (artifact) agora está compartilhada como PÚBLICA pelo usuário: cada publicação vai ao ar para quem tem o link (publish_files exige shared_live "public" + artifact_title).

## 2026-12-08 21h54 — Ondas no Safari/iPhone (decisão do usuário: opção C, imagem parada)
- Safari (Mac/iOS, e todo navegador no iPhone) não mostra alpha do WebM VP9 → fundo preto. Agora: <img> ondas_equilibrada-quadro1.webp (1º quadro do próprio webm, RGBA 1920x816, extraído com decoder libvpx-vp9) só em WebKit via @supports (font: -apple-system-body) and (-webkit-appearance: none); vídeo oculto ali. Em Chrome/Firefox a imagem fica oculta e não é baixada (loading lazy). Sem script.
- Testado no Chrome: vídeo toca, imagem não baixada; simulação do Safari: imagem ocupa exatamente a caixa do vídeo (1440 e 390). Sem WebKit aqui para teste real: pedir confirmação no iPhone. Futuro: HEVC com alpha exportado no Mac para ter animação no Safari.

## 2026-12-08 22h01 — Animações de rolagem sempre ligadas (pedido do usuário)
- Causa provável: "reduzir movimento" do sistema no computador dele desligava tudo (e escondia o botão do site). Agora motion-on depende só do controle "Reduzir animações" do site (localStorage av-motion=off); o botão aparece sempre. Regras CSS/JS de prefers-reduced-motion trocadas por html:not(.motion-on). Testado com reducedMotion=reduce: reveal/bounce rodam na rolagem.

## 2026-12-08 22h10 — Otimização de fluidez (pedido do usuário: "travadinhas")
- Desfoque inferior (.vfade) de 5 para 3 camadas de backdrop-filter (0.75/2.25/5.5px) + contain:strict e camada própria.
- [data-m] e .work__media com will-change (translate/scale/opacity) e backface hidden: animações não redesenham a página.
- Vídeo do topo em camada própria (translateZ).
- viewport-fade: altura da página medida só em resize/load/ResizeObserver (antes lia scrollHeight a cada quadro); só escreve opacity quando muda.
- ScrollTrigger.config({ ignoreMobileResize, limitCallbacks }) e lagSmoothing(500,33).
- Capas: versão -640.webp gerada ao lado de cada capa + srcset/sizes (ProjectsGallery usa automaticamente se o arquivo existir). NOVAS CAPAS: gerar também o -640.webp.
- Testes: animações de rolagem, modal, troca de capas 640/1200 por densidade, desfoque some no fim da página; sem erros.

## 2026-12-08 22h14 — Abertura mais leve (usuário: lento na transição tela preta → header)
- Causa principal: todos os gatilhos de rolagem (ScrollTrigger + refresh, medição da página inteira) eram criados no fim da transição. Agora startScrollMotion roda aos 0,7s, com a tela preta (lua).
- Desfoque inferior só aparece depois da abertura.
- will-change não fica mais em todos os [data-m]: classe .m-live liga a camada só enquanto o gatilho está ativo (onToggle); na abertura, só título/menu/estrelas do topo.
- Medido (headless): nenhum quadro lento entre 2,8s e 4,5s.

## 2026-12-08 22h18 — Menos animações (pedido: reduzir ~50%)
- Agora estáticos: Sobre (Meu nome é, cargo, 2 parágrafos da bio); Galeria (rótulo + estrela do topo, 6 filtros, as 2 linhas horizontais); textos [PLACEHOLDER].
- Mantidos: topo inteiro, estrela grande, estrelinhas do Sobre, foto, nome, linha em L + estrela, título da galeria, cards, 3 estrelas do fim.
- Card simplificado: em vez de 4 partes + máscara (clip-path) + zoom, o .work__link inteiro sobe e aparece (1 objeto). O <li> fica livre para a transição dos filtros.
- Contagem: ~75 objetos animados fora do topo → 26.

## 2026-12-08 22h22 — Sobre mais leve (passagem topo → Sobre)
- Estrelinhas do Sobre e a estrela da linha em L agora paradas (StarGroup piece="none" — repassa os atributos de estilo do Astro, só remove data-m*).
- Foto: preset photo-rise (sobe e aparece), sem máscara clip-path.
- No Sobre ficam 4 animações: estrela grande, foto, nome, linha em L. Total fora do topo: 21.

## 2026-12-08 22h26 — Sem animações abaixo do header (pedido do usuário)
- Removidos todos os data-m de Sobre e Galeria (estrela grande, foto, nome, linha em L, título, cards, estrelas do fim). Tudo aparece pronto. Mantidos: abertura + topo animado, desfoque inferior, interações (hover dos cards/botões, transição dos filtros, modal).
- O sistema de rolagem (scripts/motion) continua no código; basta recolocar data-m para voltar.

## 2026-12-08 22h35 — header e botão
- Palavra "Impacto" trocada por "Acessibilidade" (src/data/hero-copy.ts).
- hero-ambient.ts reescrito: uma troca por vez (timeline encadeada com gsap.delayedCall, sem setInterval); cada troca zera as outras palavras. Teste: nunca há 2 palavras visíveis, inclusive após aba em segundo plano.
- Botão .fbtn: setas animam com transform (antes left/right), tempos menores (texto 480ms, círculo 460ms, cantos 380ms com atraso 200ms).
- Prévia publicada: versão 1796769373-e238.

## 2026-12-09 22h42 (SP) — TESTE fonte do título
- Palavras que alternam (.hero__l2) em Metropolis ExtraBold 800 (metropolis-800.woff2 do @fontsource 5.3.1), 76u desktop / clamp(30px,10.5vw,44px) mobile, letter-spacing -0.02em. Bloco marcado "TESTE" no Hero.astro: apagar o bloco volta para Hunters. Prévia 1796780575-2922.

## 2026-12-09 23h15 (SP)
- Sobre: bio trocada pelo texto novo do Armenson (3 parágrafos, profile.ts).
- Modal mais rápido: imagens >1400px ganharam "-1400.webp" ao lado (srcset; ProjectModal.astro adiciona `sm` no build se o arquivo existir). Novas imagens grandes precisam da versão -1400 também. 2 primeiras imagens eager+fetchpriority; pré-carrega as 2 primeiras ao passar o mouse/tocar/focar no card.
- Link Festival 2025: banner + bloco 'feature' (foto do painel + "Construção da identidade visual do evento" + texto de posts/brindes/banners) + bloco 'shapes' layout 'collage' (círculo, retângulo arredondado, pílula) em violeta. Paleta tirada das peças. Descrição reduzida a 2 parágrafos. FALTA a capa quadrada (não veio no envio). Originais em assets-recebidos/projetos/12-link-festival-2025 (00 = referência de layout).
- Prévia 1796782761-2f1f.
- 23h30: Link 2025 capa recebida (capa.webp + capa-640, coverPosition center 15%), data 2025-08-08. Apresentação refeita sem roxo: fundo grafite #1B191A, título em degradê da marca, painel + texto lado a lado (layout 'split'), faixa 'band' com o slogan em degradê, colagem com arcos concêntricos ('rings') e rótulo "Registros do evento". Prévia 1796783427-6eae.
- 23h42: Link Festival 2026 montado (data 2026-10-30, capa = arte principal 900x600, paleta azul-marinho #0B2740 + degradê dos círculos). Blocos: arte, painel + "Melhorias na identidade visual do evento", faixa com slogan "Onde protagonismo, inovação e negócios se encontram", 3 páginas de fotos já diagramadas, dupla camiseta + placa, botão claro "Conhecer o Link Festival" (https://linkfestival.me/) no fim e abaixo da descrição. Bloco 'link' ganhou `light`. Originais em assets-recebidos/projetos/13-link-festival-2026. Prévia 1796784144-1d97. Todos os 13 projetos têm capa.
- 00h00 (10/12 SP): Setembro Surdo adicionado (date '' até confirmar; formatDate aceita vazio). Blocos: banner, vídeo do Instagram (reel DcwYeAvjlQw, /embed/ carregado só no clique + link "Assistir no Instagram"; sandbox não acessa instagram, não testado o player), arte "</>", bloco novo 'quote' (citação Darley Goulart com ícone de usuário genérico em SVG), post quadrado. Paleta #0E385A/#FFDB65/#50A9E0. FALTA: data e papel dele. Prévia 1796785215-b1d8.
- 00h06: Setembro Surdo capa trocada pela arte quadrada da marca (capa.webp 1254²); o post antigo virou post-quem-faz-parte.webp (último bloco). Prévia 1796785597-eeaa.
- 00h11: TODAS as descrições reescritas (regra do usuário: descrição = contexto + ferramentas/conquistas/desafios confirmados; NUNCA descrever o que aparece na arte). Fontes: briefing etapa 02 + confirmações no thread. Cervantes mantido (1 parágrafo). Prévia 1796785846-f3dd.

## 2026-12-09 00h23 (SP) — Seção Recomendações
- InfiniteMovingCards (React/Framer/Tailwind) convertido para Astro + CSS + script vanilla (src/components/sections/Testimonials.astro, src/scripts/testimonials.ts, dados em src/data/testimonials.ts). Sem novas dependências. Faixa infinita p/ esquerda 44px/s, pausa com mouse/foco, toque segura 2,5s, parada fora da tela, desligada com "Reduzir animações" (vira linha rolável).
- 7 recomendações do LinkedIn: primeiro nome + miniatura + trecho fiel. Fotos recortadas dos prints (public/assets/testimonials/*.webp, 192px); Ana e Jamile recortadas sem o selo #OpenToWork; Sara sem o anel colorido. Prints originais em assets-recebidos/recomendacoes/.
- Textos "Recomendações" / "Quem já trabalhou comigo." são PROPOSTA (usuário não deu copy). Prévia 1796786598-1da7.
- 00h26: cargos curtos (1º item do título do LinkedIn) abaixo do nome; espaço acima de Recomendações reduzido (padding inferior da galeria 28–48px, topo da seção 4–12px). Prévia 1796786754-b566.

## 2026-12-09 02h06 (SP) — Rodapé
- Footer.astro (fundo #171717): CTA "Vamos criar algo juntos?" (id="contato", botão mailto), 3 colunas (logomarca branca + assinatura / Navegação / Conecte-se com ícones), barra inferior (© ano dinâmico, Política de Privacidade, Acessibilidade, Reduzir animações, voltar ao topo).
- Contatos centralizados em src/config/contact.ts (e-mail só em href). Logomarca: public/assets/brand/vicente-logomarca-branca.webp (recorte sem perda do PNG original; original em assets-recebidos/marca/).
- Modais Privacidade/Acessibilidade: openInfo() no mesmo dialog dos projetos (classe pm--info), textos em src/data/legal.ts. PENDENTE confirmar: uso dos e-mails só p/ resposta; hospedagem (logs do servidor) quando publicar.
- Surgimento do rodapé usa o sistema data-m com start/end em clamp() (tudo chega ao fim no limite da página; testado). Desfoque inferior some ao longo de 55% da altura do rodapé.
- Placeholder "Contato" removido; botão Reduzir animações foi para a barra inferior.
- Prévia: botão "Rever abertura" some quando o rodapé aparece (tools/inline.py). Prévia 1796792796-b578.
- OS reduced-motion continua ignorado (decisão anterior do usuário); só o botão do site desliga animações.

## 2026-12-11 — Ferramenta de acessibilidade (aguardando aprovação)
- Botão azul fixo (#102F82, cor da referência do Armenson) na lateral direita, em todas as páginas; primeiro item do Tab.
- Painel (src/components/ui/A11yWidget.astro): lateral direita no computador, sobe de baixo no celular; não modal (a página continua utilizável); ESC/X/botão azul fecham e o foco volta ao botão.
- Recursos e níveis em src/config/a11y.ts; efeitos em src/styles/a11y.css (atributos data-a11y-* no <html>, aplicados no <head> antes da pintura); scripts em src/scripts/a11y/.
- Tamanho do texto (100–200%) por elemento (o site usa px/--u): limites por área no config (título do topo, nome no Sobre/Currículo, barra). Com texto alterado, a foto do Sobre fica no tamanho original e as Habilidades do currículo viram cápsulas com quebra de linha.
- Fonte facilitada: Atkinson Hyperlegible (OFL, @fontsource 5.3.1), baixada só quando ativada.
- Pausar animações: evento av:motion → scripts/motion (disable/enable), opening (encerra), hero-ambient (para palavras e vídeo no 1º quadro). Preferência do sistema continua ignorada (decisão do Armenson, 11/12).
- Correção estrutural: no celular as ondas alargavam a página em 18 px (dava para arrastar para o lado) → .hero overflow-x: clip.

## 2026-12-22 — Site conforme o Manual de Identidade Visual (aguardando aprovação)
- Tokens com a paleta oficial; Hunters e Vellago removidas (fontes e usos). Nome no Currículo em Metropolis Medium, como no Sobre.
- Sobretítulos, títulos, textos e legendas nos tamanhos do manual; títulos do Currículo com ponto final.
- Logomarca do menu a 160 px (menu com 88 px de altura); estrela de 8 pontas trocada pela de 4 pontas; divisória com três estrelas no centro.
- Projetos em cards brancos (raio 18 px); recomendações com aspas no texto; pílulas com contorno de 1,5 px e sempre redondas.
- Botão de contato do rodapé virou a pílula luminosa. Imagem de compartilhamento refeita com a logomarca (a anterior usava outra fonte).
- Novo projeto `vicente-designer` com as 27 páginas do manual na ordem original. Cards da galeria sem a linha de categorias (pedido do Armenson); as categorias seguem no modal.
