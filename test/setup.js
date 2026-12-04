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

    /*
     * jsdom has no showModal() or close(). These do what the library relies on: set open,
     * and fire close in a later task, as browsers do. Focus, the focus trap, Esc, the inert
     * page, and focus return are the browser's, checked by hand.
     */
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
        configurable: true,
        writable: true,
        value: vi.fn(function showModal() {
            if (!this.isConnected) {
                throw new DOMException('The dialog is not connected.', 'InvalidStateError');
            }
            if (this.open) {
                throw new DOMException('The dialog is already open.', 'InvalidStateError');
            }
            this.open = true;
        })
    });
    Object.defineProperty(HTMLDialogElement.prototype, 'close', {
        configurable: true,
        writable: true,
        value: vi.fn(function close() {
            if (!this.open) {
                return;
            }
            this.open = false;
            setTimeout(() => this.dispatchEvent(new Event('close')), 0);
        })
    });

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
