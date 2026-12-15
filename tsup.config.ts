import { readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'tsup';

const DIRECTIVE = '"use client";';

export default defineConfig({
  // One build with shared chunks, so every entry point uses the same BSCalendarError
  // class and the same bundled dataset object.
  entry: { index: 'src/index.ts', 'core/index': 'src/core/index.ts', react: 'src/react.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: true,
  external: ['react', 'react-dom'],
  target: 'es2022',
  // The CommonJS transform moves the directive below its helpers, where it no longer
  // counts as a directive. Put it back on the first line of the React entry only.
  async onSuccess() {
    const file = 'dist/react.cjs';
    const code = readFileSync(file, 'utf8');
    if (code.startsWith(DIRECTIVE)) return;
    writeFileSync(file, `${DIRECTIVE}\n${code.replace(DIRECTIVE, '')}`);
    // Shift the source map down by the one added line.
    const map = JSON.parse(readFileSync(`${file}.map`, 'utf8')) as { mappings: string };
    map.mappings = `;${map.mappings}`;
    writeFileSync(`${file}.map`, JSON.stringify(map));
  },
});
