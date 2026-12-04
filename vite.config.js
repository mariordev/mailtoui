import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

// Listed by version rather than a named alias, which would resolve differently per Vite
// major. Below these, the CSS minifier rewrites light-dark() into variables that only work
// when the stylesheet itself declares color-scheme, which would break every color.
export const browserTargets = ['chrome123', 'edge123', 'firefox121', 'safari17.5'];

export const outDir = path.resolve(import.meta.dirname, 'dist');

const packageJson = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, 'package.json'), 'utf8'));

// On every built file, so a copy of any one of them keeps the version and the license
// notice the MIT license asks to travel with it. A /*! */ comment is the convention
// minifiers and CDNs keep as a license comment.
export const banner = `/*!
 * mailtoUI - ${packageJson.description}
 *
 * @version ${packageJson.version}
 * @link ${packageJson.homepage}
 * @author ${packageJson.author.name} - ${packageJson.author.url}
 * @license ${packageJson.license}
 */`;

/**
 * Write dist/mailtoui.css, for sites that link the stylesheet (embedStyles: false), from
 * the very string the build embeds in the JS, so the two can never differ beyond the
 * banner, which the embedded copy leaves out since no one copies it from the page.
 */
function emitStandaloneStylesheet() {
    let minifiedCss = null;

    return {
        name: 'mailtoui:standalone-stylesheet',
        apply: 'build',
        // After Vite's own CSS plugins, which minify the inline import into `export default "…"`.
        enforce: 'post',
        transform: {
            filter: { id: /\/src\/styles\.css\?inline$/ },
            handler(code) {
                const exportPrefix = 'export default ';
                if (!code.startsWith(exportPrefix)) {
                    throw new Error(
                        `MailtoUI build: the inline stylesheet's module no longer starts with "${exportPrefix}".`
                    );
                }
                minifiedCss = JSON.parse(code.slice(exportPrefix.length).replace(/;\s*$/, ''));
                return null;
            }
        },
        generateBundle() {
            if (minifiedCss === null) {
                throw new Error('MailtoUI build: the inline stylesheet was never transformed.');
            }
            this.emitFile({ type: 'asset', fileName: 'mailtoui.css', source: `${banner}\n${minifiedCss}` });
        }
    };
}

export default defineConfig({
    plugins: [emitStandaloneStylesheet()],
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
        cssMinify: true,
        rolldownOptions: {
            output: {
                postBanner: banner
            }
        }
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
