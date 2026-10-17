// src\lib\theme.ts
import { ThemeConfig } from 'antd';
import { tokens } from './theme-tokens';

export const antdThemeConfig: ThemeConfig = {
  token: {
    colorPrimary: tokens.primary, // Crimson Red
    colorInfo: tokens.secondary,
    colorSuccess: tokens.status.success.fg,
    colorWarning: tokens.status.warning.fg,
    colorError: tokens.status.danger.fg,
    colorTextBase: tokens.ink,
    colorBgBase: tokens.surface,
    colorBgLayout: tokens.appBg,
    fontFamily: 'var(--font-plus-jakarta-sans), var(--font-noto-sans-lao), "Phetsarath OT", sans-serif',
    borderRadius: 12,
    wireframe: false,
  },
  components: {
    Card: {
      paddingLG: 24,
      boxShadowTertiary: '0 2px 12px rgba(200, 16, 46, 0.03)'
    },
    Button: { controlHeight: 40, borderRadius: 8 },
    Table: {
      headerBg: tokens.primary,
      headerColor: '#FFFFFF',
      borderRadius: 12,
    },
    Modal: { borderRadiusOuter: 16 },
  },
};
