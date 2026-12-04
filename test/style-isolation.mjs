// Opens the built modal in Chrome on a clean page and on a page whose own CSS reaches for
// every element (test/fixtures/hostile-page.css), and checks the page's CSS changes nothing
// in the modal and the modal changes nothing on the page. jsdom has no cascade to check this
// with. Uses the installed Google Chrome, which GitHub's Ubuntu runners include, so nothing
// is downloaded.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const libraryScript = readFileSync('dist/mailtoui-min.js', 'utf8');
const hostilePageCss = readFileSync('test/fixtures/hostile-page.css', 'utf8');

const comparedProperties = [
    'display',
    'box-sizing',
    'width',
    'height',
    'min-width',
    'max-width',
    'margin',
    'padding',
    'border-top',
    'border-bottom',
    'border-radius',
    'background-color',
    'background-image',
    'box-shadow',
    'color',
    'font-family',
    'font-size',
    'font-weight',
    'font-style',
    'font-variant-caps',
    'font-feature-settings',
    'line-height',
    'letter-spacing',
    'word-spacing',
    'text-transform',
    'text-align',
    'text-indent',
    'text-shadow',
    'text-decoration-line',
    'white-space',
    'word-break',
    'hyphens',
    'cursor',
    'list-style-type',
    'vertical-align',
    'fill',
    'stroke-width',
    'outline-style',
    'transform',
    'transition-duration',
    'opacity',
    'd'
];
const hoveredParts = [
    '.mailtoui-email-app',
    '.mailtoui-copy-button',
    '.mailtoui-modal-close',
    '.mailtoui-wordmark',
    '.mailtoui-recipients-chip'
];
const pageMarkup = `<!doctype html>
<html lang="en">
    <head><meta charset="utf-8" /></head>
    <body>
        <a class="mailtoui" id="trigger" href="mailto:tony.stark@example.com,pepper.potts@example.com?subject=Hello&cc=happy.hogan@example.com">Email</a>
    </body>
</html>`;

// Scrollbars shown, which Playwright hides by default, so the tall page below checks the
// scroll lock keeps their space. Linux draws scrollbars that take space; macOS overlays them.
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] });
const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
page.setDefaultTimeout(5000);

// Served from an https address, since the copy button only exists in a secure context.
let servedMarkup = '';
await page.route('https://mailtoui.test/', (route) => route.fulfill({ contentType: 'text/html', body: servedMarkup }));

async function showPage(markup) {
    servedMarkup = markup;
    await page.goto('https://mailtoui.test/');
}

/** Every element of the open modal, its ::before and ::after, its backdrop, and each part on hover. */
async function readModalStyles(withHostilePageCss) {
    await showPage(pageMarkup);
    await page.addScriptTag({ content: libraryScript });
    if (withHostilePageCss) {
        // After the library's own style tag, which wins ties for the page.
        await page.addStyleTag({ content: hostilePageCss });
    }
    await page.click('#trigger');
    await page.waitForTimeout(400);

    const readAll = (properties) => {
        const modal = document.getElementById('mailtoui-modal');
        const styles = {};
        [modal, ...modal.querySelectorAll('*')].forEach((element, index) => {
            const computed = getComputedStyle(element);
            const box = element.getBoundingClientRect();
            styles[`${index} ${element.tagName.toLowerCase()}.${element.getAttribute('class') ?? ''}`] = {
                ...Object.fromEntries(properties.map((property) => [property, computed.getPropertyValue(property)])),
                '::before': getComputedStyle(element, '::before').content,
                '::after': getComputedStyle(element, '::after').content,
                box: [box.x, box.y, box.width, box.height].map(Math.round).join(',')
            };
        });
        const backdrop = getComputedStyle(modal, '::backdrop');
        styles.backdrop = { 'background-color': backdrop.backgroundColor, 'backdrop-filter': backdrop.backdropFilter };
        return styles;
    };

    const styles = { 'at rest': await page.evaluate(readAll, comparedProperties) };
    for (const part of hoveredParts) {
        await page.hover(`#mailtoui-modal ${part}`);
        await page.waitForTimeout(100);
        styles[`hovering ${part}`] = await page.evaluate(readAll, comparedProperties);
    }
    return styles;
}

function listDifferences(expected, actual) {
    const differences = [];
    for (const [state, elements] of Object.entries(expected)) {
        for (const [element, properties] of Object.entries(elements)) {
            for (const [property, value] of Object.entries(properties)) {
                const actualValue = actual[state]?.[element]?.[property];
                if (actualValue !== value) {
                    differences.push(`${state}, ${element} ${property}: ${value} became ${actualValue}`);
                }
            }
        }
    }
    return differences;
}

try {
    const onCleanPage = await readModalStyles(false);
    const onHostilePage = await readModalStyles(true);
    assert.deepEqual(listDifferences(onCleanPage, onHostilePage), [], "The page's own CSS changed the modal.");

    // The page's elements, a rule that depends on where elements sit in body, and the page's
    // own dialog, read before the library loads, while the modal is open, and after it closes.
    for (const pageHeight of ['tall', 'short']) {
        await showPage(`<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <style>
            body > :first-child { margin-top: 40px; }
            body > * + * { margin-top: 12px; }
            main { min-height: ${pageHeight === 'tall' ? '3000px' : '0'}; }
        </style>
    </head>
    <body>
        <header><h1>Site</h1></header>
        <main>
            <p>Text with <a href="/about">a link</a>.</p>
            <button type="button">Button</button>
            <a class="mailtoui" id="trigger" href="mailto:tony.stark@example.com">Email</a>
            <dialog id="page-dialog"><p>The page's own dialog</p></dialog>
        </main>
    </body>
</html>`);
        const readPage = () => {
            const pageDialog = document.getElementById('page-dialog');
            pageDialog.show();
            const elements = [document.body, ...document.body.querySelectorAll('*:not(#mailtoui-modal, #mailtoui-modal *)')];
            const layout = elements.map((element) => {
                const computed = getComputedStyle(element);
                const box = element.getBoundingClientRect();
                return `${element.tagName} ${[box.x, box.y, box.width, box.height].map(Math.round)} ${computed.margin} ${computed.color} ${computed.font} ${computed.backgroundColor}`;
            });
            pageDialog.close();
            // The boxes, not the root's clientWidth, which counts a kept but empty gutter as page
            // width although nothing on the page moves.
            return layout;
        };

        const beforeLoad = await page.evaluate(readPage);
        const scrollbarWidth = await page.evaluate(() => window.innerWidth - document.documentElement.clientWidth);
        // CI runs on Linux, so there the scrollbar case is always checked, never skipped.
        if (pageHeight === 'tall' && process.env.CI) {
            assert.ok(
                scrollbarWidth > 0,
                'The tall page shows no scrollbar that takes space, so the scroll lock went unchecked.'
            );
        }
        await page.addScriptTag({ content: libraryScript });
        await page.click('#trigger');
        await page.waitForTimeout(400);
        const whileOpen = await page.evaluate(readPage);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(100);
        const afterClose = await page.evaluate(readPage);

        assert.deepEqual(whileOpen, beforeLoad, `The open modal changed the ${pageHeight} page.`);
        assert.deepEqual(afterClose, beforeLoad, `The closed modal left the ${pageHeight} page changed.`);
    }
} finally {
    await browser.close();
}

console.log("The page's CSS leaves the modal unchanged, and the modal leaves the page unchanged.");
