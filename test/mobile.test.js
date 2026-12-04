import { beforeAll, expect, test, vi } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, closeOpenModal } from './dom-helpers.js';

// In its own file, so the touch-first stub doesn't make every later test mobile.
beforeAll(() => {
    Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: vi.fn((query) => ({ matches: query === '(pointer: coarse) and (hover: none)', media: query }))
    });
});

test("on a touch-first device a link click opens the device's email app, not the modal", () => {
    run();

    addMailtoLink('mailto:a@example.com').click();

    expect(globalThis.lastClickDefaultPrevented).toBe(false);
    expect(document.getElementById('mailtoui-modal')).toBeNull();
});

test('on a touch-first device with enableOnMobile a link click opens the modal', () => {
    run({ enableOnMobile: true });

    addMailtoLink('mailto:b@example.com').click();

    expect(globalThis.lastClickDefaultPrevented).toBe(true);
    expect(document.getElementById('mailtoui-modal').style.display).toBe('block');
    closeOpenModal();
});
