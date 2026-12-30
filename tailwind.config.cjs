const REPO = process.env.LEOPARD_REPO || require('path').resolve(__dirname, '../leopard-platform');
const shell = require(REPO + '/apps/shell/tailwind.config.ts');
const base = shell.default || shell;
const content = [__dirname + '/src/**/*.{ts,tsx}', REPO + '/packages/design-system/src/**/*.{ts,tsx}', REPO + '/apps/shell/components/chat/**/*.{ts,tsx}', REPO + '/apps/shell/components/layout/header-actions.tsx'];

// THEME=figma swaps the theme values for the Figma design system's (src/figma/theme.cjs).
let theme = base.theme;
if (process.env.THEME === 'figma') {
  const figma = require('./src/figma/theme.cjs');
  const ext = base.theme.extend;
  theme = { ...base.theme, extend: { ...ext, colors: { ...ext.colors, ...figma.colors }, borderRadius: figma.borderRadius, fontFamily: figma.fontFamily } };
}
module.exports = { ...base, theme, content };
