import { afterEach, beforeAll, expect, test } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, closeOpenModal } from './dom-helpers.js';

// In its own file, since a custom linkClass changes which links every later test can open.
let contactLink;

beforeAll(() => {
    contactLink = addMailtoLink('mailto:a@example.com', 'contact');
    run({ linkClass: 'contact' });
});

afterEach(() => {
    closeOpenModal();
});

test('a custom linkClass marks the links that open the modal', () => {
    const defaultClassLink = addMailtoLink('mailto:b@example.com');

    defaultClassLink.click();
    expect(globalThis.lastClickDefaultPrevented).toBe(false);

    contactLink.click();
    expect(globalThis.lastClickDefaultPrevented).toBe(true);
    expect(document.getElementById('mailtoui-modal').style.display).toBe('block');
});

test('the modal keeps its mailtoui names whatever linkClass is', () => {
    contactLink.click();
    const modal = document.getElementById('mailtoui-modal');
    const names = [...modal.querySelectorAll('[id], [class]')].flatMap((element) => [element.id, ...element.classList]);

    expect(modal.classList.contains('mailtoui-modal')).toBe(true);
    expect(names.filter((name) => name !== '' && !name.startsWith('mailtoui-'))).toEqual([]);
    expect(document.body.classList.contains('mailtoui-no-scroll')).toBe(true);
});

test('a run() with another linkClass while the modal is open leaves it open and styled', () => {
    contactLink.click();

    run({ linkClass: 'second' });

    expect(document.getElementById('mailtoui-modal').style.display).toBe('block');
    expect(document.getElementById('mailtoui-styles')).not.toBeNull();
});

test('a later run() with another linkClass opens the modal for its links', () => {
    run({ linkClass: 'second' });

    addMailtoLink('mailto:c@example.com', 'second').click();

    expect(document.getElementById('mailtoui-email-address').textContent).toBe('c@example.com');
});
