import { beforeAll, expect, test, vi } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, pressKey } from './dom-helpers.js';

// A router (Turbo, Astro view transitions, htmx boost) swaps or restores the page without
// the library knowing.
let link;

beforeAll(() => {
    link = addMailtoLink('mailto:a@example.com');
    run();
});

test('a modal a router removed while open releases the scroll lock without a close event', () => {
    link.click();
    const onClose = vi.fn();
    document.addEventListener('mailtoui:close', onClose);

    document.getElementById('mailtoui-modal').remove();
    pressKey('Shift');

    expect(document.body.classList.contains('mailtoui-no-scroll')).toBe(false);
    expect(document.documentElement.classList.contains('mailtoui-no-scroll')).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
    document.removeEventListener('mailtoui:close', onClose);

    link.click();

    expect(document.getElementById('mailtoui-modal').style.display).toBe('block');
    pressKey('Escape');
});

test("a router's restored copy of the modal is removed on the next click", () => {
    link.click();
    pressKey('Escape');
    const restoredCopy = document.getElementById('mailtoui-modal').cloneNode(true);
    document.body.appendChild(restoredCopy);

    document.body.click();

    expect(restoredCopy.isConnected).toBe(false);
    expect(document.querySelectorAll('[data-mailtoui-built="modal"]')).toHaveLength(1);
});

test('styles a router removed from head are embedded again on the next click', () => {
    document.getElementById('mailtoui-styles').remove();

    document.body.click();

    expect(document.getElementById('mailtoui-styles')).not.toBeNull();
});
