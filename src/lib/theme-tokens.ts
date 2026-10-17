// src/lib/theme-tokens.ts
// Design.md color tokens for JS consumers (antd, recharts, QR codes, inline styles).
// Keep in sync with the @theme block in src/app/globals.css.

export const tokens = {
  primary: '#C8102E', // Crimson Red
  primaryLight: '#E02947',
  primaryHover: '#A50D26',
  primaryDark: '#8E0B21',
  secondary: '#1B4294', // Regal Royal Blue
  secondaryLight: '#2D5CBA',
  appBg: '#F4F6FA',
  surface: '#FFFFFF',
  ink: '#1E293B',
  inkMuted: '#64748B',
  tooltip: '#0F172A',
  status: {
    danger: { bg: '#FDF2F2', fg: '#B81D24', border: '#FCD3D3' },
    warning: { bg: '#FEF9EB', fg: '#8F6206', border: '#FEEB97' },
    success: { bg: '#EAF9F1', fg: '#107B35', border: '#C6F6D5' },
  },
} as const;

export const chartPalette: readonly string[] = [
  tokens.primary,
  tokens.secondary,
  '#94A3B8',
  '#CBD5E1',
  tokens.primaryLight,
  tokens.secondaryLight,
];
