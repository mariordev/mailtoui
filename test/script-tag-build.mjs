// Loads the built script-tag file (what a site loads from a CDN) through a real deferred
// <script> tag with data-options, as a page would, and checks it runs with those options.
// The unit tests cover the source; only this covers the built file and document.currentScript
// under defer (issue #10).
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const scriptUrl = pathToFileURL('dist/mailtoui-min.js').href;
const pageHtml = `<!doctype html>
<html>
    <head>
        <script defer src="${scriptUrl}" data-options='{ "texts": { "title": "Escribir un correo" }, "closeOnSelect": false }'></script>
    </head>
    <body>
        <a class="mailtoui" href="mailto:tony.stark@example.com?subject=Hello">Email Tony</a>
    </body>
</html>`;

const { window } = new JSDOM(pageHtml, {
    url: pathToFileURL('./').href,
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    // jsdom has none of these, and the library needs them to open and close the modal.
    beforeParse(window) {
        window.matchMedia = () => ({ matches: false });
        window.HTMLDialogElement.prototype.showModal = function showModal() {
            this.setAttribute('open', '');
        };
        window.HTMLDialogElement.prototype.close = function close() {
            this.removeAttribute('open');
        };
    }
});

const scriptErrors = [];
window.addEventListener('error', (event) => scriptErrors.push(event.message));

await new Promise((resolve, reject) => {
    window.addEventListener('load', resolve);
    setTimeout(() => reject(new Error('The page never finished loading the script-tag build.')), 10000);
});

assert.deepEqual(scriptErrors, []);
assert.equal(typeof window.MailtoUI?.run, 'function', 'The script-tag build exposes run() as the MailtoUI global.');

window.document.querySelector('a.mailtoui').click();

const modal = window.document.getElementById('mailtoui-modal');
assert.notEqual(modal, null, 'A mailto link click builds the modal.');
assert.equal(modal.open, true, 'A mailto link click opens the modal.');
assert.equal(
    modal.querySelector('.mailtoui-modal-title').textContent,
    'Escribir un correo',
    "The modal uses the texts from the tag's data-options."
);

window.MailtoUI.destroy();
assert.equal(window.document.getElementById('mailtoui-modal'), null, 'MailtoUI.destroy() removes the modal.');
assert.equal(window.document.getElementById('mailtoui-styles'), null, 'MailtoUI.destroy() removes the styles.');

window.close();
console.log("The script-tag build runs under defer with its tag's data-options, opens the modal, and destroys it.");
