// Packs the library, installs the tarball into a fresh project outside this repository,
// and checks that ESM, CommonJS and TypeScript consumers can use every entry point.
// Usage: node scripts/verify-package.mjs [--react=18|19]
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const reactArg = process.argv.find(arg => arg.startsWith('--react='));
const reactVersion = reactArg ? reactArg.slice('--react='.length) : '19';
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' });
const fail = message => {
  throw new Error(`verify-package: ${message}`);
};

const work = mkdtempSync(join(tmpdir(), 'bs-calendar-consumer-'));
try {
  // Build first (output to stderr) so the JSON from npm pack stays parseable.
  execFileSync(npm, ['run', 'build'], { cwd: root, stdio: ['ignore', 2, 'inherit'] });
  const [packed] = JSON.parse(run(npm, ['pack', '--json', '--ignore-scripts', '--pack-destination', work], root));
  const files = packed.files.map(file => file.path);
  for (const required of [
    'package.json',
    'README.md',
    'EXAMPLE.md',
    'CHANGELOG.md',
    'LICENSE',
    'THIRD_PARTY_NOTICES.md',
    'docs/calendar-data.md',
    'dist/index.js',
    'dist/index.cjs',
    'dist/index.d.ts',
    'dist/index.d.cts',
    'dist/core/index.js',
    'dist/core/index.cjs',
    'dist/react.js',
    'dist/react.cjs',
    'dist/react.d.ts',
    'dist/react.d.cts',
  ]) {
    if (!files.includes(required)) fail(`tarball is missing ${required}`);
  }
  const unexpected = files.filter(file => /^(src|tests|examples|scripts)\//.test(file));
  if (unexpected.length) fail(`tarball contains development files: ${unexpected.join(', ')}`);

  writeFileSync(join(work, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));
  run(
    npm,
    [
      'install',
      '--no-audit',
      '--no-fund',
      '--loglevel=error',
      join(work, packed.filename),
      `react@${reactVersion}`,
      `react-dom@${reactVersion}`,
      `@types/react@${reactVersion}`,
      'typescript@5',
    ],
    work,
  );

  const pkg = join(work, 'node_modules/@coder-safal/bs-calendar');
  const reactEsm = readFileSync(join(pkg, 'dist/react.js'), 'utf8');
  const reactCjs = readFileSync(join(pkg, 'dist/react.cjs'), 'utf8');
  if (!reactEsm.startsWith('"use client";') || !reactCjs.startsWith('"use client";'))
    fail('React entry must start with "use client"');
  for (const entry of ['dist/index.js', 'dist/index.cjs', 'dist/core/index.js', 'dist/core/index.cjs']) {
    const code = readFileSync(join(pkg, entry), 'utf8');
    if (code.includes('use client') || /from ["']react["']|require\(["']react["']\)/.test(code))
      fail(`${entry} must stay React-free`);
  }

  writeFileSync(
    join(work, 'esm.mjs'),
    `
    import assert from 'node:assert/strict';
    import * as root from '@coder-safal/bs-calendar';
    import * as core from '@coder-safal/bs-calendar/core';
    import { useBSCalendar } from '@coder-safal/bs-calendar/react';
    assert.deepEqual(root.adToBs('2025-04-14'), { year: 2082, month: 1, day: 1 });
    assert.equal(root.formatBS({ year: 2082, month: 1, day: 1 }, { locale: 'ne' }), '२०८२ वैशाख १');
    assert.equal(core.DEFAULT_CALENDAR_DATA, root.DEFAULT_CALENDAR_DATA);
    assert.throws(() => core.bsToAd({ year: 1, month: 1, day: 1 }), root.BSCalendarError);
    assert.equal(typeof useBSCalendar, 'function');
    console.log('ESM ok');
  `,
  );
  writeFileSync(
    join(work, 'cjs.cjs'),
    `
    const assert = require('node:assert/strict');
    const root = require('@coder-safal/bs-calendar');
    const core = require('@coder-safal/bs-calendar/core');
    const { useBSCalendar } = require('@coder-safal/bs-calendar/react');
    assert.equal(root.bsToAd({ year: 2082, month: 1, day: 1 }).toISOString(), '2025-04-14T00:00:00.000Z');
    assert.throws(() => core.adToBs('1900-01-01'), root.BSCalendarError);
    assert.equal(typeof useBSCalendar, 'function');
    console.log('CJS ok');
  `,
  );
  run(process.execPath, ['esm.mjs'], work);
  run(process.execPath, ['cjs.cjs'], work);

  const typeTest = `
    import { adToBs, type BSDate, type CalendarData } from '@coder-safal/bs-calendar';
    import { getBSMonthGrid } from '@coder-safal/bs-calendar/core';
    import { useBSCalendar, type UseBSCalendarOptions } from '@coder-safal/bs-calendar/react';
    const date: BSDate = adToBs('2025-04-14');
    const options: UseBSCalendarOptions = { defaultValue: date };
    const data: CalendarData | undefined = undefined;
    export const value = [getBSMonthGrid(date), useBSCalendar, options, data];
  `;
  writeFileSync(join(work, 'types-esm.mts'), typeTest);
  writeFileSync(join(work, 'types-cjs.cts'), typeTest);
  writeFileSync(join(work, 'types-bundler.ts'), typeTest);
  const tsc = join(work, 'node_modules/typescript/bin/tsc');
  const common = ['--noEmit', '--strict', '--target', 'es2022'];
  run(
    process.execPath,
    [tsc, ...common, '--module', 'node16', '--moduleResolution', 'node16', 'types-esm.mts', 'types-cjs.cts'],
    work,
  );
  run(
    process.execPath,
    [tsc, ...common, '--module', 'esnext', '--moduleResolution', 'bundler', 'types-bundler.ts'],
    work,
  );
  console.log(
    `Types ok (node16 ESM and CJS, bundler); React ${reactVersion}; ${files.length} files in ${packed.filename}`,
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
