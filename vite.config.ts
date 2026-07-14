import { defineConfig } from 'vite';

export default defineConfig({
  base: '/crux/',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
});
