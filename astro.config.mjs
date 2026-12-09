import { defineConfig } from 'astro/config';

// Site estático publicado no GitHub Pages (endereço na raiz do domínio).
export default defineConfig({
  site: 'https://armens0nvicente.github.io',
  build: { inlineStylesheets: 'always' },
});
