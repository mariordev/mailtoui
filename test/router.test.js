import { beforeAll, expect, test } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, closeOpenModal, findModal } from './dom-helpers.js';

// A router (Turbo, Astro view transitions, htmx boost) swaps or restores the page without
// the library knowing.
let link;

beforeAll(() => {
    link = addMailtoLink('mailto:a@example.com');
    run();
});

test('a dialog a router removed while open is rebuilt at the next link click, its close reported first', async () => {
    link.click();
    const events = [];
    const recordEvent = (event) => events.push(event.type);
    document.addEventListener('mailtoui:open', recordEvent);
    document.addEventListener('mailtoui:close', recordEvent);
    const removedDialog = findModal();

    removedDialog.remove();
    link.click();

    expect(findModal()).not.toBe(removedDialog);
    expect(findModal().open).toBe(true);
    expect(events).toEqual(['mailtoui:close', 'mailtoui:open']);
    document.removeEventListener('mailtoui:open', recordEvent);
    document.removeEventListener('mailtoui:close', recordEvent);
    await closeOpenModal();
});

test("a router's restored copy of the dialog is removed at the next link click", async () => {
    link.click();
    await closeOpenModal();
    const restoredCopy = findModal().cloneNode(true);
    restoredCopy.removeAttribute('id');
    document.body.appendChild(restoredCopy);

    link.click();

    expect(restoredCopy.isConnected).toBe(false);
    expect(document.querySelectorAll('[data-mailtoui-built="modal"]')).toHaveLength(1);
    await closeOpenModal();
});

test("a script's click on a restored copy's device app link doesn't open the dialog", async () => {
    run({ linkClass: 'mailtoui-router-wrapper' });
    document.body.classList.add('mailtoui-router-wrapper');
    const restoredCopy = findModal().cloneNode(true);
    restoredCopy.removeAttribute('id');
    document.body.appendChild(restoredCopy);

    restoredCopy.querySelector('#mailtoui-device-app').click();

    expect(findModal().open).toBe(false);
    restoredCopy.remove();
    document.body.classList.remove('mailtoui-router-wrapper');
    run();
});

test('a page click that is no mailto link leaves the page alone', () => {
    const restoredCopy = findModal().cloneNode(true);
    restoredCopy.removeAttribute('id');
    document.body.appendChild(restoredCopy);

    document.body.click();

    expect(restoredCopy.isConnected).toBe(true);
    restoredCopy.remove();
});

test('styles a router removed from head are embedded again at the next link click', async () => {
    document.getElementById('mailtoui-styles').remove();

    link.click();

    expect(document.getElementById('mailtoui-styles')).not.toBeNull();
    await closeOpenModal();
});
