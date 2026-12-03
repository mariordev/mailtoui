// Imports the built package by name, through its exports, as a bundler or Node would
// (issue #47). Node has no document, so this also proves the import touches nothing.
import assert from 'node:assert/strict';
import { run } from 'mailtoui';

assert.equal(typeof run, 'function');
assert.equal(typeof globalThis.document, 'undefined');

console.log('The package imports by name with no side effects.');
