import path from 'node:path';
import { defineConfig } from 'vite';
import { banner, browserTargets, outDir } from './vite.config.js';

export default defineConfig({
    build: {
        target: browserTargets,
        outDir,
        // The ESM build runs first and empties dist; this one only adds to it.
        emptyOutDir: false,
        lib: {
            entry: path.resolve(import.meta.dirname, 'src/script-tag.js'),
            formats: ['iife'],
            name: 'MailtoUI',
            fileName: () => 'mailtoui-min.js'
        },
        minify: true,
        cssMinify: true,
        rolldownOptions: {
            output: {
                // Added after minifying, so the banner survives as written.
                postBanner: banner
            }
        }
    }
});
