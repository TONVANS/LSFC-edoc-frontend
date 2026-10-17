#!/usr/bin/env node
// Fails (exit 1) if any legacy palette color is still used under the given paths.
// Usage: node scripts/check-theme.mjs [paths...]   (default: src)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const LEGACY_HEX = [
  '185C4D', '30836B', '25705A', '257C66', '206E5B', '398270', '1C6958',
  '0F3D31', '14493D', '124539', '1C1C1E', '737373', 'B83131', '1A7A44',
  '9B7016', 'FCE4E4', 'F8CACA', 'E1F2E8', 'BEE4CE', 'FDF0D5', 'FBE1A9',
  'FAF8F2', 'F1EAE0', 'E2D3B8', 'C0B8AC',
  // found by `git grep` of every hex at the baseline commit (5f034ef)
  '114236', '114237', '125A31', '14483C', '0D9488', '856404', 'FFEEBA', 'FFF3CD',
];

export const LEGACY_PATTERNS = [
  new RegExp(`#(?:${LEGACY_HEX.join('|')})\\b`, 'gi'),
  /rgba\(24,\s*92,\s*77/gi,
  /\b(?:[a-z-]+:)*(?:text|bg|border|ring|divide|from|via|to)-slate(?![-\w])/g,
  // app-bg is the page background; with opacity on a white surface it is invisible
  /\b(?:[a-z-]+:)*bg-app-bg\/\d+/g,
];

const EXTENSIONS = new Set(['.ts', '.tsx', '.css']);

function* walk(path) {
  if (statSync(path).isDirectory()) {
    for (const entry of readdirSync(path)) yield* walk(join(path, entry));
  } else if (EXTENSIONS.has(extname(path))) {
    yield path;
  }
}

const roots = process.argv.slice(2);
let hits = 0;
for (const root of roots.length ? roots : ['src']) {
  for (const file of walk(root)) {
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      for (const pattern of LEGACY_PATTERNS) {
        for (const match of line.matchAll(pattern)) {
          console.log(`${file}:${i + 1}: ${match[0]}`);
          hits++;
        }
      }
    });
  }
}

if (hits) {
  console.log(`\n${hits} legacy palette hit(s)`);
  process.exit(1);
}
console.log('OK: no legacy palette');
