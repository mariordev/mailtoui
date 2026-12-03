import path from 'node:path';
import { defineConfig } from 'vitepress';
import packageJson from '../../package.json' with { type: 'json' };

const repositoryUrl = 'https://github.com/mariordev/mailtoui';
const siteUrl = 'https://mariordev.github.io/mailtoui/';
const base = '/mailtoui/';

/**
 * Make a heading's anchor the way GitHub does, so one anchor works on GitHub and on the
 * site. Stateless, since VitePress also runs it on link hashes and the outline; its anchor
 * plugin adds the -1 suffixes of repeated headings itself.
 *
 * @param {String}  text    The heading's text.
 * @return {String}         The anchor, without the #.
 */
export function slugifyLikeGitHub(text) {
    return text
        .trim()
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
        .replace(/ /g, '-');
}

/**
 * Point the Markdown's relative links where the site serves them, so the same file reads
 * right on GitHub and on the site: a version's README.md is served as its folder's index,
 * and a file outside docs/ isn't on the site at all, so it opens on GitHub. A core rule, so
 * links are rewritten before VitePress renders them and records them for its dead-link
 * check.
 *
 * @param {Object}  state   The markdown-it core state.
 */
function pointRepositoryLinksAtSite(state) {
    const pagePath = state.env.relativePath;

    for (const blockToken of state.tokens) {
        for (const token of blockToken.children ?? []) {
            const href = token.type === 'link_open' ? token.attrGet('href') : null;

            if (!href || /^([a-z][a-z\d+.-]*:|\/|#)/i.test(href)) {
                continue;
            }

            const [linkPath, hash = ''] = href.split(/(?=#)/);
            const repositoryPath = path.posix.normalize(path.posix.join('docs', path.posix.dirname(pagePath), linkPath));

            if (!repositoryPath.startsWith('docs/')) {
                token.attrSet('href', `${repositoryUrl}/blob/master/${repositoryPath}${hash}`);
            } else if (path.posix.basename(linkPath) === 'README.md') {
                token.attrSet('href', `${path.posix.dirname(linkPath)}/${hash}`);
            }
        }
    }
}

/**
 * A version's sidebar, from its page's top-level sections.
 *
 * @param {String}      version     The version's folder, as in /v2/.
 * @param {String[]}    sections    The section headings, as written in its README.md.
 * @return {Object[]}               The sidebar.
 */
function versionSidebar(version, sections) {
    return [
        {
            text: `MailtoUI ${version.slice(1)}.x`,
            items: sections.map((section) => ({ text: section, link: `/${version}/#${slugifyLikeGitHub(section)}` }))
        }
    ];
}

export default defineConfig({
    base,
    lang: 'en-US',
    title: 'MailtoUI',
    description: packageJson.description,
    // Each version's docs are a README.md, so GitHub shows them when the folder is opened.
    rewrites: {
        'v1/README.md': 'v1/index.md',
        'v2/README.md': 'v2/index.md'
    },
    ignoreDeadLinks: false,
    head: [
        // VitePress doesn't prefix head entries with base.
        ['link', { rel: 'icon', type: 'image/png', href: `${base}favicon.png` }],
        ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
        ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
        [
            'link',
            {
                rel: 'stylesheet',
                href: 'https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Roboto:wght@300;900&display=swap'
            }
        ],
        ['meta', { property: 'og:type', content: 'website' }],
        ['meta', { property: 'og:url', content: siteUrl }],
        ['meta', { property: 'og:title', content: 'MailtoUI' }],
        ['meta', { property: 'og:description', content: packageJson.description }],
        ['meta', { property: 'og:image', content: `${siteUrl}unfurl.jpg` }],
        ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
        ['meta', { name: 'twitter:image', content: `${siteUrl}unfurl.jpg` }]
    ],
    markdown: {
        anchor: { slugify: slugifyLikeGitHub },
        config(md) {
            md.core.ruler.after('inline', 'mailtoui_repository_links', pointRepositoryLinksAtSite);
        }
    },
    themeConfig: {
        siteTitle: 'Mailto<span class="wordmark-light">UI</span>',
        nav: [
            { text: 'Guide', link: '/v2/', activeMatch: '^/v[12]/' },
            {
                text: `v${packageJson.version}`,
                items: [
                    { text: '2.x (current)', link: '/v2/' },
                    { text: '1.x (legacy, security fixes only)', link: '/v1/' },
                    { text: 'Changelog', link: `${repositoryUrl}/blob/master/CHANGELOG.md` }
                ]
            },
            { text: 'npm', link: 'https://www.npmjs.com/package/mailtoui' }
        ],
        socialLinks: [{ icon: 'github', link: repositoryUrl }],
        sidebar: {
            '/v2/': versionSidebar('v2', [
                'Installation',
                'Options',
                'Events',
                'Theming',
                'Custom modal template',
                'Good to know',
                'Upgrading from 1.x'
            ]),
            '/v1/': versionSidebar('v1', [
                'What is MailtoUI?',
                'Installation',
                'Usage',
                'Options',
                'Custom CSS',
                'Events',
                'URI scheme',
                'Accessibility and responsiveness',
                'Examples'
            ])
        },
        outline: { level: [2, 3], label: 'On this page' },
        search: { provider: 'local' },
        footer: {
            message: 'Released under the MIT License.',
            copyright: 'Built by Mario Rodriguez'
        }
    }
});
