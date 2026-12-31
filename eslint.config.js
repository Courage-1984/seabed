import js from '@eslint/js';

export default [
  {
    ignores: ['dist/**', 'node_modules/**', '.qa-tmp/**', '.firecrawl/**', 'qa-screenshots/**', 'qa-recordings/**'],
  },
  js.configs.recommended,
  {
    rules: {
      'no-unused-vars': 'warn',
      'no-undef': 'off',
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
];
