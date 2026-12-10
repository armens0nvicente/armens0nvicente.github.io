import { defineConfig } from 'astro/config';

// Site estático publicado no GitHub Pages, com o domínio próprio souvicente.com.br (10/12).
export default defineConfig({
  site: 'https://souvicente.com.br',
  build: { inlineStylesheets: 'always' },
});
