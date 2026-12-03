import path from 'node:path';
import { defineConfig } from 'vite';

// Evergreen browsers only. Listed by version rather than a named alias, which would
// resolve differently per Vite major.
export const browserTargets = ['chrome120', 'edge120', 'firefox121', 'safari17'];

export const outDir = path.resolve(import.meta.dirname, 'dist');

export default defineConfig({
    build: {
        target: browserTargets,
        outDir,
        emptyOutDir: true,
        lib: {
            entry: path.resolve(import.meta.dirname, 'src/index.js'),
            formats: ['es'],
            fileName: 'mailtoui'
        },
        // Bundlers minify the JS, so the ESM build stays readable.
        minify: false,
        // Bundlers never minify CSS held in a string literal, so it is minified here.
        cssMinify: true
    },
    optimizeDeps: {
        // Only this checkout's demo pages, never the HTML of nested worktrees.
        entries: ['demo/*.html']
    },
    server: {
        watch: {
            // Anchored to this config's root, so the main checkout never watches nested
            // worktrees while a worktree still watches itself.
            ignored: [path.resolve(import.meta.dirname, '.claude/worktrees') + '/**']
        }
    },
    test: {
        include: ['test/**/*.test.js'],
        environment: 'jsdom',
        css: { include: [/styles\.css/] },
        // Tests rely on a fresh module graph and document per file.
        isolate: true,
        pool: 'forks',
        clearMocks: true,
        setupFiles: ['test/setup.js']
    }
});
