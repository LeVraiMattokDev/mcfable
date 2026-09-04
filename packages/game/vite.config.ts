import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    strictPort: false,
  },
  worker: {
    format: 'es',
  },
  build: {
    target: 'es2022',
    sourcemap: true,
    // Three.js seul pèse 500 kB minifié ; le jeu sera un bundle unique.
    chunkSizeWarningLimit: 1024,
  },
});
