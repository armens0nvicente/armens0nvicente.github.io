# Portfólio — Armenson Vicente

## Objetivo
Portfólio autoral, responsivo e acessível. O site deve reproduzir fielmente a direção de arte do Armenson (diretor de arte). Briefing completo: thread "Planejar portfólio digital autoral" do projeto.

## Regras permanentes
- Nunca alterar identidade visual, textos aprovados ou ilustrações sem autorização.
- Não inventar projetos, recomendações, contatos, métricas ou fotos.
- Referência visual: Manual de Identidade Visual Vicente Designer, versão 2026 (PDF em `assets-recebidos/identidade/` nos arquivos do projeto). Vale sobre regras visuais antigas.
- Cores: só Tinta `#171717`, Grafite `#3F3F3F`, Cinza `#818181`, Papel `#F3F3F3`, Branco. Fundos escuros sempre `#171717`. Legenda em fundo claro usa Grafite (Cinza não chega a 4,5:1).
- Fonte: só Metropolis (300/400/500/700/800). Stay With Me existe apenas dentro da logomarca. `font-synthesis: none`.
- Sobretítulo: Medium, caixa alta, espaço 0.2em, 14–18 px. Título: Bold, 48–88 px, ponto final. Texto: Regular, 16–24 px, entrelinha 1.5, Grafite.
- Logomarca horizontal com no mínimo 160 px. Pílulas sempre 100% arredondadas, contorno de 1,5 px. Cards: Branco, borda sutil de 1 px, raio 18 px (menores 12 px).
- Pílula luminosa: só sobre Tinta e uma vez por página (botão de contato do rodapé). Fora ela: sem brilhos, sombras, gradientes coloridos, glassmorphism, badges ou ícones extras.
- Placeholders sempre marcados como `[PLACEHOLDER]`.
- Trabalhar por fases; cada fase aguarda aprovação.

## Arquitetura
Astro + TypeScript + CSS próprio. GSAP só para a timeline da abertura e desenhos SVG. Sem React/Tailwind/shadcn.
- Tokens: `src/styles/tokens.css` · Movimento: `src/config/motion.ts`
- Seções: `src/components/sections/` · UI: `src/components/ui/`
- Coordenadas da hero em `--u` (1 px da referência 03 de 1306 px).

## Convenções
- Animar só `transform` e `opacity`. Limpar timelines, timers e eventos.
- `prefers-reduced-motion`: tudo no estado final, sem abertura.
- HTML semântico, `lang="pt-BR"`, foco visível, nomes acessíveis em português.

## Conteúdo editável
- Projetos: `src/data/projects.ts` (ordem, categorias, capa, `published`, `route` só quando a página existir).
- Sobre mim: `src/data/profile.ts`.
- Idiomas (16/12): PT em `/`, EN em `/en/`, ES em `/es/`. Textos continuam em português nos arquivos de dados; traduções em `src/i18n/en.ts` e `es.ts` ("texto PT": "tradução"), textos dos scripts em `src/i18n/client.ts`. Mudou um texto PT? Atualize a chave nos dois arquivos (o build avisa "[i18n] sem tradução").
- Links de projeto (22/12): cada projeto tem `/projetos/<id>/` (e `/en/`, `/es/`), que abre a página inicial com ele aberto; imagem da prévia do link gerada da capa em `src/pages/compartilhar/[id].jpg.ts`. Não mude o `id` de um projeto publicado: quebra links já compartilhados.

## Comandos
`npm install` · `npm run dev` · `npm run build` (saída em `dist/`).
