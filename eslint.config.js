import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default [
    { ignores: ['dist/', 'docs/.vitepress/dist/', 'docs/.vitepress/cache/', '.claude/worktrees/'] },
    js.configs.recommended,
    prettier,
    {
        files: ['src/**/*.js', 'demo/**/*.js', 'test/**/*.js', 'docs/.vitepress/theme/**/*.js'],
        languageOptions: { globals: globals.browser }
    },
    {
        files: [
            '*.config.js',
            'scripts/**',
            'test/package-import.mjs',
            'test/script-tag-build.mjs',
            'docs/.vitepress/config.js'
        ],
        languageOptions: { globals: globals.node }
    }
];
