import { test } from 'node:test';
import assert from 'node:assert/strict';
import { transform } from './theme-codemod.mjs';

const cases = [
  ['primary with opacity', 'bg-[#185C4D]/10', 'bg-primary/10'],
  ['primary with variant', 'hover:text-[#185C4D]', 'hover:text-primary'],
  ['gradient shades', 'from-[#185C4D] via-[#1c6958] to-[#257c66]', 'from-primary via-primary-hover to-primary-light'],
  ['dark shade', 'bg-[#0f3d31]', 'bg-primary-dark'],
  ['light shade uppercase with opacity', 'to-[#25705A]/10', 'to-primary-light/10'],
  ['bare slate text', 'text-slate', 'text-ink'],
  ['bare slate with opacity', 'text-slate/60', 'text-ink/60'],
  ['bare slate with variant', 'placeholder:text-slate/40', 'placeholder:text-ink/40'],
  ['bare slate border', 'border-slate/10', 'border-ink/10'],
  ['real slate scale untouched', 'text-slate-500 bg-slate-50', 'text-slate-500 bg-slate-50'],
  ['muted text', 'text-[#737373]', 'text-ink-muted'],
  ['main text hex', 'text-[#1C1C1E]', 'text-ink'],
  ['danger status', 'bg-[#FCE4E4] text-[#B83131] border-[#F8CACA]', 'bg-status-danger-bg text-status-danger-fg border-status-danger-border'],
  ['success status', 'bg-[#E1F2E8] text-[#1A7A44] border-[#BEE4CE]', 'bg-status-success-bg text-status-success-fg border-status-success-border'],
  ['warning status', 'bg-[#FDF0D5] text-[#9B7016] border-[#FBE1A9]', 'bg-status-warning-bg text-status-warning-fg border-status-warning-border'],
  ['cream to app-bg', 'bg-[#FAF8F2] via-[#F1EAE0] to-[#E2D3B8]', 'bg-app-bg via-app-bg to-app-bg'],
  ['beige separator', 'text-[#C0B8AC]', 'text-slate-300'],
  ['shadow large', 'shadow-[0_4px_20px_rgba(24,92,77,0.35)]', 'shadow-primary-lg'],
  ['shadow large hover', 'hover:shadow-[0_6px_28px_rgba(24,92,77,0.5)]', 'hover:shadow-primary-lg'],
  ['shadow small', 'shadow-[0_8px_24px_rgba(24,92,77,0.1)]', 'shadow-primary-sm'],
  ['shadow medium', 'shadow-[0_4px_12px_rgba(24,92,77,0.25)]', 'shadow-primary-md'],
  ['hex embedded in arbitrary value', 'shadow-[0_0_15px_#185C4D]', 'shadow-[0_0_15px_var(--color-primary)]'],
  ['string literal untouched', "style={{ color: '#185C4D' }}", "style={{ color: '#185C4D' }}"],
];

for (const [name, input, expected] of cases) {
  test(name, () => {
    assert.equal(transform(input), expected);
  });
}
