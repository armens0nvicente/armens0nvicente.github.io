# Portfólio — Armenson Vicente

## Objetivo
Portfólio autoral, responsivo e acessível. O site deve reproduzir fielmente a direção de arte do Armenson (diretor de arte). Briefing completo: thread "Planejar portfólio digital autoral" do projeto.

## Regras permanentes
- Nunca alterar identidade visual, textos aprovados ou ilustrações sem autorização.
- Não inventar projetos, recomendações, contatos, métricas ou fotos.
- Sem gradientes coloridos, neon, glassmorphism, sombras, cards genéricos, badges ou ícones extras.
- Preto de fundos escuros: sempre `#171717`.
- Fontes: usar só os arquivos originais (Metropolis 300/400/500/700, Hunters, Vellago). `font-synthesis: none`.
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

## Comandos
`npm install` · `npm run dev` · `npm run build` (saída em `dist/`).
