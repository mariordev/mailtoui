import { beforeAll, expect, test } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, findModal } from './dom-helpers.js';

// In its own file, since the context is read only when the dialog is filled.
beforeAll(() => {
    Object.defineProperty(window, 'isSecureContext', { configurable: true, writable: true, value: false });
    run();
    addMailtoLink('mailto:a@example.com').click();
});

test('on plain HTTP the dialog has no copy button or copy status', () => {
    expect(findModal().querySelector('.mailtoui-copy-button')).toBeNull();
    expect(findModal().querySelector('.mailtoui-copy-status')).toBeNull();
});

test('on plain HTTP the copy field still shows the address', () => {
    expect(findModal().querySelector('.mailtoui-copy-field .mailtoui-recipient-first').textContent).toBe('a@example.com');
});
