import { test } from 'node:test';
import assert from 'node:assert/strict';
import { transform, surfaceTransform } from './theme-codemod.mjs';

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
  ['cream to app-bg', 'bg-[#FAF8F2] via-[#F1EAE0]', 'bg-app-bg via-app-bg'],
  ['beige track to neutral slate', 'bg-[#E2D3B8]/30', 'bg-slate-200/30'],
  ['old dark greens to primary-dark', 'to-[#114236] hover:bg-[#14483C]', 'to-primary-dark hover:bg-primary-dark'],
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

const surfaceCases = [
  ['glass card wrapper → surface-card',
    'className="bg-white/40 backdrop-blur-2xl border border-white/60 p-3 sm:p-5 rounded-[28px] shadow-[0_8px_32px_rgba(31,38,135,0.04)] overflow-x-auto"',
    'className="p-3 sm:p-5 overflow-x-auto surface-card"'],
  ['responsive radius removed too',
    'className="relative bg-white/40 backdrop-blur-xl border border-white/60 rounded-[24px] md:rounded-[32px] shadow-sm"',
    'className="relative surface-card"'],
  ['template literal keeps interpolation',
    'className={`bg-white/50 backdrop-blur-lg border border-white/80 rounded-3xl p-6 ${active ? "ring-2" : ""}`}',
    'className={`p-6 ${active ? "ring-2" : ""} surface-card`}'],
  ['hover variants kept',
    'className="bg-white/60 backdrop-blur-md rounded-2xl hover:bg-white/80 hover:shadow-md"',
    'className="hover:bg-white/80 hover:shadow-md surface-card"'],
  ['small rounded element (pill/button) untouched',
    'className="bg-white/60 backdrop-blur-lg border border-white/80 rounded-xl px-4 py-2"',
    'className="bg-white/60 backdrop-blur-lg border border-white/80 rounded-xl px-4 py-2"'],
  ['no blur → not a glass card, untouched',
    'className="bg-white/40 rounded-[28px] p-4"',
    'className="bg-white/40 rounded-[28px] p-4"'],
  ['bare border kept when a state border colour depends on it',
    "className={`bg-white/40 backdrop-blur-xl border rounded-3xl ${ sel ? 'border-primary' : 'border-white/80' }`}",
    "className={`border ${ sel ? 'border-primary' : 'border-white/80' } surface-card`}"],
  ['opaque-ish white overlay (80+) untouched',
    'className="bg-white/80 backdrop-blur-xl rounded-2xl"',
    'className="bg-white/80 backdrop-blur-xl rounded-2xl"'],
];

for (const [name, input, expected] of surfaceCases) {
  test(`surface: ${name}`, () => {
    assert.equal(surfaceTransform(input), expected);
  });
}
