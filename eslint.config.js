import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default [
    { ignores: ['dist/', '.claude/worktrees/'] },
    js.configs.recommended,
    prettier,
    {
        files: ['src/**/*.js', 'demo/**/*.js', 'test/setup.js', 'test/**/*.test.js'],
        languageOptions: { globals: globals.browser }
    },
    {
        files: ['*.config.js', 'scripts/**', 'test/package-import.mjs'],
        languageOptions: { globals: globals.node }
    }
];
