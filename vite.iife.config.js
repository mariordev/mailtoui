import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import { browserTargets, outDir } from './vite.config.js';

const packageJson = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, 'package.json'), 'utf8'));

// A /*! */ comment is the convention minifiers and CDNs keep as a license comment.
const banner = `/*!
 * MailtoUI - ${packageJson.description}
 *
 * @version ${packageJson.version}
 * @link ${packageJson.homepage}
 * @author ${packageJson.author.name} - ${packageJson.author.url}
 * @license ${packageJson.license}
 */`;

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
