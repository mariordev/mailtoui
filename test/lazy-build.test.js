import { expect, test, vi } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, pressKey } from './dom-helpers.js';

// In its own file, so no earlier run() or open exists.

test('run() embeds the styles but builds no modal until the first link click', () => {
    run();

    expect(document.getElementById('mailtoui-styles')).not.toBeNull();
    expect(document.getElementById('mailtoui-modal')).toBeNull();
});

test('Esc before any open does nothing', () => {
    const onClose = vi.fn();
    document.addEventListener('mailtoui:close', onClose);

    expect(() => pressKey('Escape')).not.toThrow();
    expect(onClose).not.toHaveBeenCalled();
});

test('the first link click builds the modal', () => {
    addMailtoLink('mailto:a@example.com').click();

    expect(document.getElementById('mailtoui-modal').style.display).toBe('block');
});
