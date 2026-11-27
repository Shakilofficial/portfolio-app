#!/usr/bin/env node
// Fails when a tracked file looks like the injected "init" payload that kept re-appearing in this repo:
//  1. a file named `init`            2. `node init` in a package.json script
//  3. the createRequire/module prelude in a config file   4. a code line hidden behind a long run of spaces
// No dependencies; run `node scripts/guard-no-payload.mjs` (CI and the pre-commit hook do).
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8', maxBuffer: 1 << 28 })
  .split('\0')
  .filter(Boolean);
const TEXT = /\.(m?js|cjs|ts|tsx|jsx|json|sh)$/i;
const problems = [];

for (const f of files) {
  if (/(^|\/)init$/.test(f)) problems.push(`${f}: a file named "init" (the payload loader)`);
  if (!TEXT.test(f)) continue;
  let size;
  try { size = statSync(f).size; } catch { continue; }
  if (size > 1_500_000) continue;
  const text = readFileSync(f, 'utf8');
  if (/(^|\/)package\.json$/.test(f) && /node\s+init\b/.test(text)) problems.push(`${f}: a script runs "node init"`);
  if (text.includes('createRequire(import.meta.url)') && /var module = \{ exports/.test(text)) {
    problems.push(`${f}: contains the createRequire/module prelude the payload adds to config files`);
  }
  if (/\.(m?js|cjs|ts|tsx|jsx)$/i.test(f) && !/\.min\./.test(f)) {
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i += 1) {
      const l = lines[i];
      if (l.length > 2000 && / {50,}\S/.test(l)) {
        problems.push(`${f}:${i + 1}: a very long line with code hidden behind a long run of spaces`);
        break;
      }
    }
  }
}

if (problems.length) {
  console.error('Injected-payload guard FAILED:\n' + problems.map((p) => `  - ${p}`).join('\n'));
  console.error('\nDo not run or open the flagged file. Remove it, rotate your tokens and see the incident notes.');
  process.exit(1);
}
console.log(`Injected-payload guard: ${files.length} tracked files clean.`);
