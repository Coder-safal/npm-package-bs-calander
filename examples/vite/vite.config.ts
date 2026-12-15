import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  resolve: {
    alias: [
      {
        find: '@coder-safal/bs-calendar/react',
        replacement: fileURLToPath(new URL('../../src/react.ts', import.meta.url)),
      },
      { find: '@coder-safal/bs-calendar', replacement: fileURLToPath(new URL('../../src/index.ts', import.meta.url)) },
    ],
  },
  build: {
    outDir: '../../dist-demo',
    emptyOutDir: true,
    rollupOptions: {
      onwarn(warning, warn) {
        // The demo bundles library sources directly; their "use client" directive is expected.
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('use client')) return;
        if (warning.code === 'SOURCEMAP_ERROR') return;
        warn(warning);
      },
    },
  },
});
