import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**', 'references/**', '.local/**', 'node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['error', { allowConstantExport: true }],
    },
  },
  { files: ['*.js', '*.mjs', 'scripts/*.mjs'], languageOptions: { globals: globals.node } },
  {
    files: [
      'scripts/browser-smoke.mjs',
      'scripts/preview-smoke.mjs',
      'scripts/live-smoke.mjs',
      'scripts/detail-smoke.mjs',
      'scripts/release-smoke.mjs',
      'scripts/hosted-smoke.mjs',
    ],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
);
