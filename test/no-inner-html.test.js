// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';

// Markup parsed from strings is what Trusted Types sites block, and where page text could
// turn into script, so the library builds every element instead.
test('no source file parses markup from a string', () => {
    const sourceDirectory = path.resolve(import.meta.dirname, '../src');
    const markupParsers = /innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|DOMParser|document\.write/;

    for (const fileName of fs.readdirSync(sourceDirectory)) {
        const source = fs.readFileSync(path.join(sourceDirectory, fileName), 'utf8');
        expect(source, fileName).not.toMatch(markupParsers);
    }
});
