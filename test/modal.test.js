import { afterEach, beforeAll, describe, expect, onTestFinished, test, vi } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, closeOpenModal, pressKey } from './dom-helpers.js';

let link;
const modal = () => document.getElementById('mailtoui-modal');
const byId = (id) => document.getElementById(id);

beforeAll(() => {
    link = addMailtoLink('mailto:a@example.com?subject=Hello&cc=c@example.com');
    run({ title: 'Write with', buttonText1: 'Gmail' });
});

afterEach(() => {
    closeOpenModal();
});

describe('opening', () => {
    test('a link click opens the modal hydrated for that link', () => {
        link.click();

        expect(globalThis.lastClickDefaultPrevented).toBe(true);
        expect(modal().style.display).toBe('block');
        expect(modal().getAttribute('aria-hidden')).toBe('false');
        expect(document.body.classList.contains('mailtoui-no-scroll')).toBe(true);
        expect(document.activeElement.id).toBe('mailtoui-button-1');
        expect(byId('mailtoui-email-address').textContent).toBe('a@example.com');
        expect(byId('mailtoui-button-1').getAttribute('href')).toBe(
            'https://mail.google.com/mail/?view=cm&fs=1&to=a%40example.com&su=Hello&cc=c%40example.com'
        );
        expect(byId('mailtoui-button-4').getAttribute('href')).toBe(link.href);
    });

    test('options fill the modal as plain text', () => {
        link.click();

        expect(byId('mailtoui-modal-title').textContent).toBe('Write with');
        expect(byId('mailtoui-button-text-1').textContent).toBe('Gmail');
        expect(byId('mailtoui-button-text-2').textContent).toBe('Outlook in browser');
    });

    test('the modal is a dialog with a close button', () => {
        link.click();
        const content = modal().querySelector('.mailtoui-modal-content');

        expect(content.getAttribute('role')).toBe('dialog');
        expect(content.getAttribute('aria-modal')).toBe('true');
        expect(content.getAttribute('aria-labelledby')).toBe('mailtoui-modal-title');
        expect(byId('mailtoui-modal-close').tagName).toBe('BUTTON');
        expect(byId('mailtoui-modal-close').getAttribute('aria-label')).toBe('Close');
    });

    test('icons are masks set through a custom property', () => {
        link.click();
        const icon = byId('mailtoui-button-icon-1');

        expect(icon.classList.contains('mailtoui-button-icon-mask')).toBe(true);
        expect(icon.style.getPropertyValue('--mailtoui-button-icon-image')).toMatch(/^url\("data:image\/svg\+xml,/);
        expect(icon.querySelector('svg')).toBeNull();
    });

    test('the footer links to the GitHub repository in a new tab', () => {
        link.click();
        const footerLink = modal().querySelector('.mailtoui-brand a');

        expect(footerLink.getAttribute('href')).toBe('https://github.com/mariordev/mailtoui');
        expect(footerLink.getAttribute('rel')).toBe('noopener');
    });

    test('web clients open in a new tab and the default app in the same one', () => {
        link.click();

        expect(byId('mailtoui-button-2').getAttribute('target')).toBe('_blank');
        expect(byId('mailtoui-button-2').getAttribute('rel')).toBe('noopener');
        expect(byId('mailtoui-button-4').hasAttribute('target')).toBe(false);
    });

    test('a link appended after run() opens the modal (issue #15)', () => {
        const laterLink = addMailtoLink('mailto:later@example.com');

        laterLink.click();

        expect(modal().style.display).toBe('block');
        expect(byId('mailtoui-email-address').textContent).toBe('later@example.com');
    });

    test('a click inside a link with the class on a wrapper opens the modal', () => {
        const wrapper = document.createElement('div');
        wrapper.className = 'mailtoui';
        wrapper.innerHTML = '<a href="mailto:wrapped@example.com"><span>Write</span></a>';
        document.body.appendChild(wrapper);

        wrapper.querySelector('span').click();

        expect(byId('mailtoui-email-address').textContent).toBe('wrapped@example.com');
    });

    test('a link click another handler already prevented is left alone', () => {
        const claimClick = (event) => event.preventDefault();
        window.addEventListener('click', claimClick, { capture: true });
        onTestFinished(() => window.removeEventListener('click', claimClick, { capture: true }));

        link.click();

        expect(modal().style.display).toBe('none');
    });

    test('a link with the class but another href is left alone', () => {
        const pageLink = document.createElement('a');
        pageLink.className = 'mailtoui';
        pageLink.href = '#top';
        document.body.appendChild(pageLink);

        pageLink.click();

        expect(globalThis.lastClickDefaultPrevented).toBe(false);
        expect(modal().style.display).toBe('none');
    });

    test('an address containing markup renders as text', () => {
        const crafted = addMailtoLink('mailto:%3Cimg%20src=x%20onerror=alert(1)%3E@example.com');

        crafted.click();

        expect(byId('mailtoui-email-address').textContent).toBe('<img src=x onerror=alert(1)>@example.com');
        expect(byId('mailtoui-email-address').querySelector('img')).toBeNull();
    });

    test('a link with no address hides the copy UI', () => {
        addMailtoLink('mailto:?subject=Hi').click();

        expect(byId('mailtoui-copy').classList.contains('mailtoui-is-hidden')).toBe(true);
    });
});

describe('events', () => {
    test('open, compose, and close bubble to document', () => {
        const received = [];
        const record = (event) => received.push(event.type);
        for (const name of ['mailtoui:open', 'mailtoui:compose', 'mailtoui:close']) {
            document.addEventListener(name, record);
        }

        link.click();
        byId('mailtoui-button-2').click();

        expect(received).toEqual(['mailtoui:open', 'mailtoui:compose', 'mailtoui:close']);
    });
});

describe('client buttons (issue #12)', () => {
    test('a client click lets the browser follow the link and fires one compose event', () => {
        const onCompose = vi.fn();
        document.addEventListener('mailtoui:compose', onCompose);
        link.click();

        byId('mailtoui-button-1').click();

        expect(globalThis.lastClickDefaultPrevented).toBe(false);
        expect(onCompose).toHaveBeenCalledTimes(1);
        expect(modal().style.display).toBe('none');
        document.removeEventListener('mailtoui:compose', onCompose);
    });

    test('a click inside a client button reaches the page', () => {
        const onPageClick = vi.fn();
        document.body.addEventListener('click', onPageClick);
        link.click();

        byId('mailtoui-button-text-3').click();

        expect(onPageClick).toHaveBeenCalled();
        document.body.removeEventListener('click', onPageClick);
    });
});

describe('closing', () => {
    test('the close button closes the modal and restores the page', () => {
        const onClose = vi.fn();
        document.addEventListener('mailtoui:close', onClose);
        link.focus();
        link.click();

        byId('mailtoui-modal-close').click();

        expect(modal().style.display).toBe('none');
        expect(modal().getAttribute('aria-hidden')).toBe('true');
        expect(document.body.classList.contains('mailtoui-no-scroll')).toBe(false);
        expect(document.body.style.top).toBe('');
        expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
        expect(document.activeElement).toBe(link);
        expect(onClose).toHaveBeenCalledTimes(1);
        document.removeEventListener('mailtoui:close', onClose);
    });

    test('Esc closes the modal', () => {
        link.click();

        pressKey('Escape');

        expect(modal().style.display).toBe('none');
    });

    test('a click on the overlay closes the modal', () => {
        link.click();

        modal().click();

        expect(modal().style.display).toBe('none');
    });

    test("Esc after a close fires no close event and doesn't scroll", () => {
        link.click();
        pressKey('Escape');
        const onClose = vi.fn();
        document.addEventListener('mailtoui:close', onClose);
        window.scrollTo.mockClear();

        pressKey('Escape');

        expect(onClose).not.toHaveBeenCalled();
        expect(window.scrollTo).not.toHaveBeenCalled();
        document.removeEventListener('mailtoui:close', onClose);
    });
});

describe('a link clicked while the modal is open', () => {
    test('updates the modal in place, with no close or open', () => {
        const otherLink = addMailtoLink('mailto:other@example.com');
        link.focus();
        link.click();
        const events = vi.fn();
        document.addEventListener('mailtoui:open', events);
        document.addEventListener('mailtoui:close', events);

        otherLink.click();

        expect(byId('mailtoui-email-address').textContent).toBe('other@example.com');
        expect(byId('mailtoui-button-4').getAttribute('href')).toBe(otherLink.href);
        expect(events).not.toHaveBeenCalled();
        document.removeEventListener('mailtoui:open', events);
        document.removeEventListener('mailtoui:close', events);

        pressKey('Escape');

        expect(document.activeElement).toBe(link);
    });
});

describe('focus', () => {
    test('Tab from the last stop wraps to the first, and Shift+Tab back', () => {
        link.click();
        const stops = modal().querySelectorAll('a[href], button:not([disabled])');
        stops[stops.length - 1].focus();

        pressKey('Tab');
        expect(document.activeElement).toBe(stops[0]);

        pressKey('Tab', { shiftKey: true });
        expect(document.activeElement).toBe(stops[stops.length - 1]);
    });

    test('Tab with focus outside the modal goes to the first stop', () => {
        link.click();
        document.activeElement.blur();

        pressKey('Tab');

        expect(document.activeElement).toBe(byId('mailtoui-modal-close'));
    });
});

describe('run() again', () => {
    test('three runs leave one modal, and a client click fires one compose event', () => {
        run({ title: 'Write with', buttonText1: 'Gmail' });
        run({ title: 'Write with', buttonText1: 'Gmail' });
        run({ title: 'Write with', buttonText1: 'Gmail' });
        const onCompose = vi.fn();
        document.addEventListener('mailtoui:compose', onCompose);

        link.click();
        byId('mailtoui-button-1').click();

        expect(document.querySelectorAll('#mailtoui-modal')).toHaveLength(1);
        expect(onCompose).toHaveBeenCalledTimes(1);
        expect(globalThis.lastClickDefaultPrevented).toBe(false);
        document.removeEventListener('mailtoui:compose', onCompose);
    });

    test('with new options while the modal is open, the next link click rebuilds it', () => {
        link.click();
        const events = [];
        const record = (event) => events.push(event.type);
        document.addEventListener('mailtoui:open', record);
        document.addEventListener('mailtoui:close', record);

        run({ title: 'Email us with', buttonText1: 'Gmail' });
        link.click();

        expect(byId('mailtoui-modal-title').textContent).toBe('Email us with');
        expect(events).toEqual(['mailtoui:close', 'mailtoui:open']);
        expect(document.body.classList.contains('mailtoui-no-scroll')).toBe(true);
        document.removeEventListener('mailtoui:open', record);
        document.removeEventListener('mailtoui:close', record);
    });

    test('with another linkClass while the modal is open throws', () => {
        link.click();

        expect(() => run({ linkClass: 'contact' })).toThrow('close the modal before calling run() with another linkClass');
        expect(document.getElementById('mailtoui-styles')).not.toBeNull();
    });
});
