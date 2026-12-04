import { expect, test } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, findModal } from './dom-helpers.js';

// In its own file, so no earlier run() or open exists.

test('run() embeds the styles but builds no dialog until the first link click', () => {
    run();

    expect(document.getElementById('mailtoui-styles')).not.toBeNull();
    expect(findModal()).toBeNull();
});

test('the first link click builds the dialog and opens it', () => {
    addMailtoLink('mailto:a@example.com').click();

    expect(findModal().open).toBe(true);
});
