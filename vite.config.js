import { defineConfig } from 'vite';

// GitHub Pages serves the site from /<repo>/, so use relative asset paths.
export default defineConfig({
  base: './',
  build: { outDir: 'dist' },
});
