// src/components/layout/sidebarStyles.ts

// Light glass sidebar menu (Design.md: Sider theme="light" + RULE_GLASSMORPHISM).
// Colors come from the @theme tokens in src/app/globals.css.
export const SIDEBAR_MENU_STYLES = `
  .sidebar-menu.ant-menu { background: transparent !important; border: none !important; }

  .sidebar-menu .ant-menu-item {
    border-radius: 12px !important;
    margin: 4px 12px !important;
    width: calc(100% - 24px) !important;
    height: auto !important;
    padding: 10px 12px !important;
    line-height: 1.4 !important;
    font-size: 13.5px !important;
    font-weight: 500 !important;
    color: var(--color-ink-muted) !important;
    display: flex !important;
    align-items: center !important;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
  }

  .sidebar-menu .ant-menu-item a { color: inherit !important; }

  .sidebar-menu .ant-menu-item:hover {
    background: rgb(200 16 46 / 0.05) !important;
    color: var(--color-primary) !important;
    transform: translateX(4px);
  }

  .sidebar-menu .ant-menu-item-selected {
    background: rgb(200 16 46 / 0.10) !important;
    color: var(--color-primary) !important;
    font-weight: 600 !important;
    border: none !important;
    box-shadow: none;
  }

  .sidebar-menu .ant-menu-item-selected::after { display: none !important; }

  .sidebar-menu .ant-menu-item-group-title {
    font-size: 10px !important;
    font-weight: 600 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.1em !important;
    color: var(--color-ink-muted) !important;
    opacity: 0.7;
    padding: 16px 16px 8px !important;
  }
`;
