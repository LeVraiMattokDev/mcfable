import { defineConfig } from 'vite';

// Bundle Node unique : les packages du monorepo sont inlinés, `ws` reste externe.
export default defineConfig({
  ssr: {
    noExternal: [/^@rebornmc\//],
    target: 'node',
  },
  build: {
    target: 'node22',
    sourcemap: true,
    minify: false,
    rollupOptions: {
      output: {
        entryFileNames: 'main.js',
      },
    },
  },
});
