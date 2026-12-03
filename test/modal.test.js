import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, closeOpenModal, pressKey } from './dom-helpers.js';

let link;
let modal;

beforeAll(() => {
    link = addMailtoLink('mailto:a@example.com?subject=Hello&cc=c@example.com');
    run();
    modal = document.getElementById('mailtoui-modal');
});

afterEach(() => {
    closeOpenModal();
});

describe('opening', () => {
    test('a link click opens the modal hydrated for that link', () => {
        const onOpen = vi.fn();
        modal.addEventListener('open', onOpen);

        link.click();

        expect(globalThis.lastClickDefaultPrevented).toBe(true);
        expect(modal.style.display).toBe('block');
        expect(modal.getAttribute('aria-hidden')).toBe('false');
        expect(document.body.classList.contains('mailtoui-no-scroll')).toBe(true);
        expect(document.activeElement.id).toBe('mailtoui-button-1');
        expect(document.getElementById('mailtoui-email-address').textContent).toBe('a@example.com');
        expect(document.getElementById('mailtoui-button-1').getAttribute('href')).toBe(
            'https://mail.google.com/mail/?view=cm&fs=1&to=a@example.com&su=Hello&cc=c@example.com&bcc=&body='
        );
        expect(document.getElementById('mailtoui-button-4').getAttribute('href')).toBe(
            'mailto:a@example.com?subject=Hello&cc=c@example.com&bcc=&body='
        );
        expect(onOpen).toHaveBeenCalledTimes(1);
    });

    test('the modal is the first child of body and the styles the first child of head', () => {
        expect(document.body.firstChild).toBe(modal);
        expect(document.head.firstChild.id).toBe('mailtoui-styles');
    });
});

describe('closing', () => {
    test('the close button closes the modal', () => {
        const onClose = vi.fn();
        modal.addEventListener('close', onClose);
        link.click();

        document.getElementById('mailtoui-modal-close').click();

        expect(modal.style.display).toBe('none');
        expect(modal.getAttribute('aria-hidden')).toBe('true');
        expect(document.body.classList.contains('mailtoui-no-scroll')).toBe(false);
        expect(window.scrollTo).toHaveBeenCalled();
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    test('Esc closes the modal', () => {
        link.click();

        pressKey('Escape', 27);

        expect(modal.style.display).toBe('none');
    });

    test('a click on the overlay closes the modal', () => {
        link.click();

        modal.click();

        expect(modal.style.display).toBe('none');
    });
});

describe('focus', () => {
    test('Tab from the last focusable element wraps to the first', () => {
        link.click();
        const focusableElements = modal.querySelectorAll('a[href], button:not([disabled])');
        focusableElements[focusableElements.length - 1].focus();

        pressKey('Tab', 9);

        expect(document.activeElement).toBe(focusableElements[0]);
    });

    test('Shift+Tab from the first focusable element wraps to the last', () => {
        link.click();
        const focusableElements = modal.querySelectorAll('a[href], button:not([disabled])');
        focusableElements[0].focus();

        pressKey('Tab', 9, { shiftKey: true });

        expect(document.activeElement).toBe(focusableElements[focusableElements.length - 1]);
    });
});
