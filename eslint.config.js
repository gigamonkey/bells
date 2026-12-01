import js from '@eslint/js';
import globals from 'globals';

export default [
  // Generated files.
  { ignores: ['out.js', 'sw.js', 'temporal.js', 'version.js'] },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        Temporal: 'readonly',
        // Notification Triggers API; experimental, so not in the globals package.
        TimestampTrigger: 'readonly',
      },
    },
    rules: {
      // `catch {}` is used deliberately for best-effort browser API calls.
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-unused-vars': ['error', { caughtErrors: 'none' }],
    },
  },
];
