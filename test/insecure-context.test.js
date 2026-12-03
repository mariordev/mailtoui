import { beforeAll, expect, test } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink } from './dom-helpers.js';

// In its own file, since the context is read only at build.
beforeAll(() => {
    Object.defineProperty(window, 'isSecureContext', { configurable: true, writable: true, value: false });
    run();
    addMailtoLink('mailto:a@example.com').click();
});

test('on plain HTTP the modal has no copy button', () => {
    expect(document.getElementById('mailtoui-button-copy')).toBeNull();
});

test("on plain HTTP the address takes the copy button's space", () => {
    const emailField = document.getElementById('mailtoui-email-address');

    expect(emailField.textContent).toBe('a@example.com');
    expect(emailField.classList.contains('mailtoui-email-address-no-copy')).toBe(true);
});
