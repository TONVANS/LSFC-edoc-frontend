#!/usr/bin/env node
// One-off codemod: rewrites legacy palette Tailwind classes to Design.md token classes.
// Usage: node scripts/theme-codemod.mjs [dir=src]
// Only class contexts are touched ([#hex], bare `-slate`, rgba shadows); string literals are left alone.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HEX_TO_TOKEN = {
  '185C4D': 'primary',
  '30836B': 'primary-light',
  '25705A': 'primary-light',
  '257C66': 'primary-light',
  '206E5B': 'primary-light',
  '398270': 'primary-light',
  '1C6958': 'primary-hover',
  '0F3D31': 'primary-dark',
  '14493D': 'primary-dark',
  '124539': 'primary-dark',
  '114236': 'primary-dark',
  '114237': 'primary-dark',
  '14483C': 'primary-dark',
  '1C1C1E': 'ink',
  '737373': 'ink-muted',
  'B83131': 'status-danger-fg',
  'FCE4E4': 'status-danger-bg',
  'F8CACA': 'status-danger-border',
  '1A7A44': 'status-success-fg',
  'E1F2E8': 'status-success-bg',
  'BEE4CE': 'status-success-border',
  '9B7016': 'status-warning-fg',
  'FDF0D5': 'status-warning-bg',
  'FBE1A9': 'status-warning-border',
  'FAF8F2': 'app-bg',
  'F1EAE0': 'app-bg',
  'E2D3B8': 'slate-200',
  'C0B8AC': 'slate-300',
};

const RULES = [
  // shadow-[...rgba(24,92,77,α)...] → shadow-primary-{sm,md,lg}
  [/shadow-\[[^\]]*?rgba\(24,\s*92,\s*77,\s*([\d.]+)\)[^\]]*\]/g, (_, alpha) => {
    const a = Number(alpha);
    return `shadow-primary-${a <= 0.1 ? 'sm' : a <= 0.25 ? 'md' : 'lg'}`;
  }],
  // utility-[#hex] → utility-token
  [/(?<=-)\[#([0-9a-fA-F]{6})\]/g, (match, hex) => HEX_TO_TOKEN[hex.toUpperCase()] ?? match],
  // #hex embedded inside an arbitrary value, e.g. shadow-[0_0_15px_#185C4D] → var(--color-primary)
  [/(?<=\[[^\]\s]*_)#([0-9a-fA-F]{6})(?=[^\]\s]*\])/g, (match, hex) => {
    const token = HEX_TO_TOKEN[hex.toUpperCase()];
    return token ? `var(--color-${token})` : match;
  }],
  // bare legacy `slate` (= #1C1C1E) → ink; real scale (slate-500) untouched
  [/(?<=^|[\s"'`{(:!])((?:text|bg|border|ring|divide|from|via|to)-)slate(?![-\w])/g, '$1ink'],
];

export function transform(source) {
  return RULES.reduce((out, [pattern, replacement]) => out.replace(pattern, replacement), source);
}

// Glass card containers (translucent white + blur + large radius) → `surface-card` utility.
const GLASS_BG = /^bg-white\/(30|40|50|60)$/;
const BLUR = /^backdrop-blur(-\w+|-\[[^\]]+\])?$/;
const BIG_RADIUS = /^(?:[a-z]+:)?rounded-(2xl|3xl|\[(2\d|3\d|40)px\])$/;
const CARD_CHROME = [GLASS_BG, BLUR, BIG_RADIUS, /^border$/, /^border-white\/\d+$/,
  /^shadow(-sm|-md|-lg|-xl|-glass|-soft|-\[[^\]]+\])?$/];

function toSurfaceCard(classes) {
  const parts = classes.trim().split(/\s+/);
  const isCard = parts.some((c) => GLASS_BG.test(c)) && parts.some((c) => BLUR.test(c))
    && parts.some((c) => BIG_RADIUS.test(c));
  if (!isCard) return classes;
  // a conditional border colour (e.g. selected state) still needs the bare `border` width
  const keepBorder = parts.some((c) => /^['"]?border-(?!white)[a-z]/.test(c));
  const chrome = keepBorder ? CARD_CHROME.filter((re) => !re.test('border')) : CARD_CHROME;
  return [...parts.filter((c) => !chrome.some((re) => re.test(c))), 'surface-card'].join(' ');
}

export function surfaceTransform(source) {
  return source
    .replace(/"([^"\n]*)"/g, (match, classes) => {
      const next = toSurfaceCard(classes);
      return next === classes ? match : `"${next}"`;
    })
    .replace(/`([^`]*)`/g, (match, classes) => {
      const next = toSurfaceCard(classes);
      return next === classes ? match : `\`${next}\``;
    });
}

function* walk(path) {
  if (statSync(path).isDirectory()) {
    for (const entry of readdirSync(path)) yield* walk(join(path, entry));
  } else if (['.ts', '.tsx'].includes(extname(path))) {
    yield path;
  }
}

function countChanges(before, after) {
  let n = 0;
  for (const [pattern] of RULES) n += (before.match(pattern) ?? []).length;
  return before === after ? 0 : n;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let total = 0;
  for (const file of walk(process.argv[2] ?? 'src')) {
    const before = readFileSync(file, 'utf8');
    const after = surfaceTransform(transform(before));
    if (after !== before) {
      writeFileSync(file, after);
      const n = countChanges(before, after);
      total += n;
      console.log(`${n} replacements in ${file}`);
    }
  }
  console.log(`total: ${total}`);
}
