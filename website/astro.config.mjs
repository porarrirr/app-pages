import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { repositoryAssets } from './scripts/repository-assets.mjs';

export default defineConfig({
  site: 'https://porarrirr.github.io',
  base: '/app-pages',
  compressHTML: false,
  build: { format: 'preserve', assets: '_astro', inlineStylesheets: 'never' },
  vite: { plugins: [tailwindcss(), repositoryAssets()] },
});
