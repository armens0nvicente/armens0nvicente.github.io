import { defineConfig } from 'astro/config';

// Site estático. Definir `site` somente quando o domínio for estabelecido.
export default defineConfig({
  build: { inlineStylesheets: 'always' },
});
