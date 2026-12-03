import { beforeEach, vi } from 'vitest';

// Also loaded for the node-environment import test, which has no window.
if (typeof window !== 'undefined') {
    // Defined rather than assigned, so a test can stub one again. jsdom lacks the first
    // two and may expose isSecureContext as a getter.
    Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: vi.fn((query) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    });
    Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        writable: true,
        value: { writeText: vi.fn(() => Promise.resolve()) }
    });
    Object.defineProperty(window, 'isSecureContext', { configurable: true, writable: true, value: true });

    // jsdom's own scrollTo logs "not implemented".
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    // Records whether the library prevented a click's default, then prevents it, so no
    // test triggers jsdom's "navigation not implemented" log.
    window.addEventListener('click', (event) => {
        globalThis.lastClickDefaultPrevented = event.defaultPrevented;
        event.preventDefault();
    });

    beforeEach(() => {
        globalThis.lastClickDefaultPrevented = undefined;
    });
}
