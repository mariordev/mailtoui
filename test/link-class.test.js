import { afterEach, beforeAll, expect, test } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, closeOpenModal, findModal } from './dom-helpers.js';

// In its own file, since a custom linkClass changes which links every later test can open.
let contactLink;

beforeAll(() => {
    contactLink = addMailtoLink('mailto:a@example.com', 'contact');
    run({ linkClass: 'contact' });
});

afterEach(async () => {
    await closeOpenModal();
});

test('a custom linkClass marks the links that open the dialog', () => {
    const defaultClassLink = addMailtoLink('mailto:b@example.com');

    defaultClassLink.click();
    expect(globalThis.lastClickDefaultPrevented).toBe(false);

    contactLink.click();
    expect(globalThis.lastClickDefaultPrevented).toBe(true);
    expect(findModal().open).toBe(true);
});

test('the dialog keeps its mailtoui names whatever linkClass is', () => {
    addMailtoLink('mailto:a@example.com,b@example.com', 'contact').click();
    const dialog = findModal();
    const names = [...dialog.querySelectorAll('[id], [class]')]
        .filter((element) => !(element instanceof SVGElement))
        .flatMap((element) => [element.id, ...element.classList]);

    expect(dialog.classList.contains('mailtoui-modal')).toBe(true);
    expect(names.filter((name) => name !== '' && !name.startsWith('mailtoui-'))).toEqual([]);
});

test('a run() with another linkClass while the dialog is open leaves it open and styled', () => {
    contactLink.click();

    run({ linkClass: 'second' });

    expect(findModal().open).toBe(true);
    expect(document.getElementById('mailtoui-styles')).not.toBeNull();
});

test('a later run() with another linkClass opens the dialog for its links', () => {
    run({ linkClass: 'second' });

    addMailtoLink('mailto:c@example.com', 'second').click();

    expect(findModal().querySelector('.mailtoui-recipient-first').textContent).toBe('c@example.com');
});
