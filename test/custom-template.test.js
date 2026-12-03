import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { run } from '../src/index.js';
import { findCheckedCustomTemplate, copyEmailAddress } from '../src/modal.js';
import { resolveOptions } from '../src/options.js';
import { addCustomTemplate, addMailtoLink, closeOpenModal, pressKey } from './dom-helpers.js';

let link;
let template;
const byId = (id) => document.getElementById(id);

beforeAll(() => {
    template = addCustomTemplate();
    link = addMailtoLink('mailto:a@example.com?subject=Hi');
    run({ buttonTextCopyAction: 'Done' });
});

afterEach(() => {
    closeOpenModal();
    vi.useRealTimers();
});

describe('a custom template', () => {
    test('is hidden by the embedded styles before the first click', () => {
        expect(document.getElementById('mailtoui-styles').textContent).toMatch(/\.mailtoui-modal\s*\{[^}]*display:\s*none/);
    });

    test('opens, keeping its own inline icon and texts (issue #25)', () => {
        link.click();

        expect(template.style.display).toBe('block');
        expect(template.querySelector('h2').textContent).toBe('Write to us');
        expect(template.querySelector('svg')).not.toBeNull();
        expect(byId('mailtoui-button-text-copy').textContent).toBe('Copy it');
        expect(byId('mailtoui-email-address').textContent).toBe('a@example.com');
        expect(byId('mailtoui-button-2').getAttribute('href')).toMatch(/^https:\/\/outlook\.office\.com\//);
        expect(document.querySelectorAll('[data-mailtoui-built="modal"]')).toHaveLength(0);
    });

    test("a click on its other links doesn't reopen it", () => {
        link.click();
        const onOpen = vi.fn();
        document.addEventListener('mailtoui:open', onOpen);

        template.querySelector('a[href="https://example.com"]').click();

        expect(onOpen).not.toHaveBeenCalled();
        document.removeEventListener('mailtoui:open', onOpen);
    });

    test("a copy restores the template's own copy text", async () => {
        vi.useFakeTimers();
        link.click();

        await copyEmailAddress(
            byId('mailtoui-button-copy'),
            byId('mailtoui-button-text-copy'),
            byId('mailtoui-email-address')
        );
        expect(byId('mailtoui-button-text-copy').textContent).toBe('Done');

        vi.advanceTimersByTime(600);
        expect(byId('mailtoui-button-text-copy').textContent).toBe('Copy it');
    });

    test('gets one live region next to its copy button, however often run() rebuilds', async () => {
        run({ buttonTextCopyAction: 'Done' });
        link.click();

        await copyEmailAddress(
            byId('mailtoui-button-copy'),
            byId('mailtoui-button-text-copy'),
            byId('mailtoui-email-address')
        );

        expect(template.querySelectorAll('[role="status"]')).toHaveLength(1);
        expect(byId('mailtoui-button-copy').nextElementSibling).toBe(byId('mailtoui-copy-status'));
        expect(byId('mailtoui-copy-status').textContent).toBe('Done');
    });
});

describe('findCheckedCustomTemplate', () => {
    test("throws on an icon or text option, which can't apply to a template", () => {
        expect(() => findCheckedCustomTemplate(resolveOptions({ buttonText1: 'Gmail' }))).toThrow(
            '"buttonText1" option doesn\'t apply'
        );
        expect(() => findCheckedCustomTemplate(resolveOptions({ buttonIcon1: '/gmail.svg' }))).toThrow(
            '"buttonIcon1" option doesn\'t apply'
        );
    });

    test('accepts the default icons passed explicitly', () => {
        const defaults = resolveOptions(undefined);

        expect(() => findCheckedCustomTemplate(resolveOptions({ buttonIcon1: defaults.buttonIcon1 }))).not.toThrow();
    });

    test('throws on a missing required id', () => {
        const options = resolveOptions({ linkClass: 'missing' });
        const brokenTemplate = addCustomTemplate({ linkClass: 'missing' });
        brokenTemplate.querySelector('#missing-modal-close').remove();

        expect(() => findCheckedCustomTemplate(options)).toThrow('no element with the id "missing-modal-close"');
    });

    test("throws when a client button isn't a link", () => {
        const options = resolveOptions({ linkClass: 'wrongtag' });
        const brokenTemplate = addCustomTemplate({ linkClass: 'wrongtag' });
        brokenTemplate.querySelector('#wrongtag-button-2').outerHTML = '<div id="wrongtag-button-2"></div>';

        expect(() => findCheckedCustomTemplate(options)).toThrow(
            '"wrongtag-button-2" in the custom modal template must be an <a> element'
        );
    });

    test('throws on a root with the class but no id', () => {
        const classedRoot = document.createElement('div');
        classedRoot.className = 'noid-modal';
        document.body.appendChild(classedRoot);

        expect(() => findCheckedCustomTemplate(resolveOptions({ linkClass: 'noid' }))).toThrow(
            'has the class "noid-modal" but not the id'
        );
    });
});

test('Tab skips a hidden copy button that is the last stop', () => {
    run({ linkClass: 'lastcopy' });
    const lastCopyTemplate = addCustomTemplate({ linkClass: 'lastcopy', copyButtonLast: true });
    addMailtoLink('mailto:b@example.com', 'lastcopy').click();
    byId('lastcopy-button-copy').classList.add('lastcopy-is-hidden');
    byId('lastcopy-button-4').focus();

    pressKey('Tab');

    expect(document.activeElement).toBe(lastCopyTemplate.querySelector('#lastcopy-modal-close'));
    closeOpenModal('lastcopy');
});
