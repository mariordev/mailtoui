import { expect, test, vi } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink } from './dom-helpers.js';

// In its own file, so the touch-first stub doesn't make every later test mobile.
test('on a touch-first device a link click opens the default app, not the modal', () => {
    Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: vi.fn((query) => ({ matches: query === '(pointer: coarse) and (hover: none)', media: query }))
    });
    run();

    addMailtoLink('mailto:a@example.com').click();

    expect(globalThis.lastClickDefaultPrevented).toBe(false);
    expect(document.getElementById('mailtoui-modal')).toBeNull();
});
