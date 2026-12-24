const REPO = '/Users/justinbernegger/Documents/code/leopard-platform';
const shell = require(REPO + '/apps/shell/tailwind.config.ts');
const base = shell.default || shell;
module.exports = { ...base, content: [__dirname + '/src/**/*.{ts,tsx}', REPO + '/packages/design-system/src/**/*.{ts,tsx}', REPO + '/apps/shell/components/chat/**/*.{ts,tsx}', REPO + '/apps/shell/components/layout/header-actions.tsx'] };
