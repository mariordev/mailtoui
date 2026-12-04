// Imports the built package by name, through its exports, as a bundler or Node would
// (issue #47). Node has no document, so this also proves the import touches nothing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { run } from 'mailtoui';

assert.equal(typeof run, 'function');
assert.equal(typeof globalThis.document, 'undefined');

// The standalone stylesheet resolves by name, and is exactly the CSS run() embeds, so a
// site that links it (embedStyles: false) gets the same styles.
const stylesheetPath = fileURLToPath(import.meta.resolve('mailtoui/mailtoui.css'));
const standaloneCss = fs.readFileSync(stylesheetPath, 'utf8');
assert.notEqual(standaloneCss, '');

globalThis.document = new JSDOM('<!doctype html><html><head></head><body></body></html>').window.document;
run();
assert.equal(globalThis.document.getElementById('mailtoui-styles').textContent, standaloneCss);

console.log('The package imports by name with no side effects, and its stylesheet matches the embedded one.');
