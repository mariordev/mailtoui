// Imports the built package by name, through its exports, as a bundler or Node would
// (issue #47). Node has no document, so this also proves the import touches nothing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { destroy, run } from 'mailtoui';
import { banner } from '../vite.config.js';

assert.equal(typeof run, 'function');
assert.equal(typeof globalThis.document, 'undefined');

// Every built file opens with the license banner, which names this version, so a copy of
// any one of them keeps its notice.
for (const builtFile of ['dist/mailtoui.js', 'dist/mailtoui-min.js', 'dist/mailtoui.css']) {
    const builtText = fs.readFileSync(fileURLToPath(new URL(`../${builtFile}`, import.meta.url)), 'utf8');
    assert.ok(builtText.startsWith(`${banner}\n`), `${builtFile} opens with the license banner.`);
}

// The standalone stylesheet resolves by name, and past its banner is exactly the CSS run()
// embeds, so a site that links it (embedStyles: false) gets the same styles.
const stylesheetPath = fileURLToPath(import.meta.resolve('mailtoui/mailtoui.css'));
const standaloneCss = fs.readFileSync(stylesheetPath, 'utf8').slice(`${banner}\n`.length);
assert.notEqual(standaloneCss, '');

globalThis.document = new JSDOM('<!doctype html><html><head></head><body></body></html>').window.document;
run();
assert.equal(globalThis.document.getElementById('mailtoui-styles').textContent, standaloneCss);

destroy();
assert.equal(globalThis.document.getElementById('mailtoui-styles'), null);

console.log(
    'The package imports by name with no side effects, every built file carries the banner, and the stylesheet matches the embedded one.'
);
