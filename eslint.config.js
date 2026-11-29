'use strict';

const browserGlobals = {
  window: 'readonly', document: 'readonly', navigator: 'readonly', localStorage: 'readonly',
  fetch: 'readonly', console: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly',
  requestAnimationFrame: 'readonly', cancelAnimationFrame: 'readonly', URL: 'readonly',
  URLSearchParams: 'readonly', Blob: 'readonly', File: 'readonly', Image: 'readonly',
  AbortController: 'readonly', Intl: 'readonly', DOMParser: 'readonly',
  addEventListener: 'readonly', performance: 'readonly', Event: 'readonly',
  IntersectionObserver: 'readonly', innerWidth: 'readonly', innerHeight: 'readonly',
  D: 'readonly', CPCB: 'readonly', T: 'readonly', SmogUtils: 'readonly'
};

const nodeGlobals = {
  require: 'readonly', module: 'writable', process: 'readonly', __dirname: 'readonly',
  console: 'readonly', Buffer: 'readonly', fetch: 'readonly', setTimeout: 'readonly',
  clearTimeout: 'readonly', URL: 'readonly', AbortController: 'readonly',
  globalThis: 'readonly'
};

const shared = {
  'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
  'no-undef': 'error',
  eqeqeq: ['error', 'smart'],
  curly: ['error', 'multi-line'],
  'no-var': 'error',
  'prefer-const': 'error',
  'no-shadow': ['error', { allow: ['_'] }],
  'no-implicit-globals': 'off'
};

module.exports = [
  { ignores: ['node_modules/**', '.vercel/**'] },
  { files: ['public/**/*.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: browserGlobals }, rules: shared },
  {
    files: ['public/js/cpcb.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'script',
      globals: { ...browserGlobals, module: 'readonly', globalThis: 'readonly' }
    },
    rules: shared
  },
  { files: ['**/*.js', '!public/**/*.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'commonjs', globals: nodeGlobals }, rules: shared }
];
