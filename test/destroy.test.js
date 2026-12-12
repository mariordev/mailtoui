import { afterEach, beforeEach, expect, onTestFinished, test, vi } from 'vitest';
import { destroy, run } from '../src/index.js';
import { addMailtoLink, closeOpenModal, findModal, runQueuedTasks } from './dom-helpers.js';

let link;

beforeEach(() => {
    link = addMailtoLink('mailto:a@example.com');
});

afterEach(async () => {
    destroy();
    await runQueuedTasks();
    document.body.replaceChildren();
});

/**
 * Listen for an event on the document until the test ends.
 */
function listenDuringTest(type, listener) {
    document.addEventListener(type, listener);
    onTestFinished(() => document.removeEventListener(type, listener));
}

/**
 * Record the modal's open and close events, in order, until the test ends.
 */
function recordModalEvents() {
    const events = [];
    const recordEvent = (event) => events.push(event.type);
    listenDuringTest('mailtoui:open', recordEvent);
    listenDuringTest('mailtoui:close', recordEvent);

    return events;
}

function expectNothingLeft() {
    expect(document.querySelectorAll('[data-mailtoui-built]')).toHaveLength(0);
}

test('removes the modal, the styles, and the copies a router restored', async () => {
    run();
    link.click();
    await closeOpenModal();
    const restoredCopy = findModal().cloneNode(true);
    restoredCopy.removeAttribute('id');
    document.body.append(restoredCopy);

    destroy();

    expectNothingLeft();
});

test('leaves mailto clicks to the browser', () => {
    run();

    destroy();
    link.click();

    expect(globalThis.lastClickDefaultPrevented).toBe(false);
    expectNothingLeft();
});

test('detaches every listener run() attached to the document', () => {
    const attach = vi.spyOn(document, 'addEventListener');
    const detach = vi.spyOn(document, 'removeEventListener');
    onTestFinished(() => {
        attach.mockRestore();
        detach.mockRestore();
    });

    run();
    destroy();

    expect(attach.mock.calls).not.toHaveLength(0);
    expect(detach.mock.calls).toEqual(attach.mock.calls);
});

test('closes an open modal first, and reports its close once, on the modal', async () => {
    run();
    link.click();
    const dialog = findModal();
    const closeTargets = [];
    listenDuringTest('mailtoui:close', (event) => closeTargets.push(event.target));

    destroy();
    expect(closeTargets).toEqual([dialog]);
    expect(dialog.open).toBe(false);
    expectNothingLeft();

    // The browser's own close event is still to come.
    await runQueuedTasks();
    expect(closeTargets).toEqual([dialog]);
});

test('reports the close of an open modal a router removed, on the document', () => {
    run();
    link.click();
    findModal().remove();
    const closeTargets = [];
    listenDuringTest('mailtoui:close', (event) => closeTargets.push(event.target));

    destroy();

    expect(closeTargets).toEqual([document]);
});

test('does nothing when mailtoUI is not running', () => {
    const events = recordModalEvents();

    destroy();
    run();
    destroy();
    destroy();

    expect(events).toEqual([]);
    expectNothingLeft();
});

test('run() starts it again, with the new options', async () => {
    run({ texts: { title: 'Before' } });
    link.click();
    destroy();
    const events = recordModalEvents();

    run({ texts: { title: 'After' } });
    link.click();

    expect(findModal().open).toBe(true);
    expect(findModal().querySelector('.mailtoui-modal-title').textContent).toBe('After');
    expect(document.getElementById('mailtoui-styles')).not.toBeNull();
    await closeOpenModal();
    expect(events).toEqual(['mailtoui:open', 'mailtoui:close']);
});

test('keeps a stylesheet the site supplies', () => {
    const siteStyles = document.createElement('style');
    document.head.append(siteStyles);
    onTestFinished(() => siteStyles.remove());
    run({ embedStyles: false });

    destroy();

    expect(siteStyles.isConnected).toBe(true);
});

// Site code can call into the library from any of its events.

test('a close handler that calls run() during destroy() leaves mailtoUI running', async () => {
    run();
    link.click();
    listenDuringTest('mailtoui:close', () => run());

    destroy();
    await runQueuedTasks();
    expect(document.querySelectorAll('[data-mailtoui-built="styles"]')).toHaveLength(1);
    expect(findModal()).toBeNull();

    link.click();
    expect(findModal().open).toBe(true);
});

test('a close handler that runs it again and opens the modal during destroy() keeps that modal', async () => {
    run();
    link.click();
    const firstDialog = findModal();
    const events = recordModalEvents();
    document.addEventListener(
        'mailtoui:close',
        () => {
            run();
            link.click();
        },
        { once: true }
    );

    destroy();
    await runQueuedTasks();

    expect(firstDialog.isConnected).toBe(false);
    expect(findModal().open).toBe(true);
    expect(events).toEqual(['mailtoui:close', 'mailtoui:open']);
});

test('a close handler that calls destroy() or clicks a link during destroy() changes nothing', () => {
    run();
    link.click();
    const events = recordModalEvents();
    listenDuringTest('mailtoui:close', () => {
        destroy();
        link.click();
    });

    destroy();

    expect(events).toEqual(['mailtoui:close']);
    expect(globalThis.lastClickDefaultPrevented).toBe(false);
    expectNothingLeft();
});

test.for([
    ['a router removed while open', (dialog) => dialog.remove()],
    ['closed in the same task', (dialog) => dialog.close()]
])(
    'a close handler that calls destroy() at the click after a modal was %s leaves that click to the browser',
    ([, endModal]) => {
        run();
        link.click();
        listenDuringTest('mailtoui:close', () => destroy());

        endModal(findModal());
        link.click();

        expect(globalThis.lastClickDefaultPrevented).toBe(false);
        expectNothingLeft();
    }
);

test('a compose handler that calls destroy() still lets the email app open', () => {
    run();
    link.click();
    listenDuringTest('mailtoui:compose', () => destroy());
    const emailAppLink = document.getElementById('mailtoui-gmail');

    emailAppLink.click();

    expect(globalThis.lastClickDefaultPrevented).toBe(false);
    expectNothingLeft();
});

test('a close handler that opens the modal for another link keeps that link, and the click is blocked', () => {
    const otherLink = addMailtoLink('mailto:other@example.com');
    run();
    link.click();
    const events = recordModalEvents();
    document.addEventListener('mailtoui:close', () => otherLink.click(), { once: true });

    findModal().remove();
    link.click();

    expect(events).toEqual(['mailtoui:close', 'mailtoui:open']);
    expect(findModal().querySelector('.mailtoui-recipient-first').textContent).toBe('other@example.com');
    expect(globalThis.lastClickDefaultPrevented).toBe(true);
});

test('called again, it removes a copy a router restored after the first call', () => {
    run();
    link.click();
    const restoredCopy = findModal().cloneNode(true);
    destroy();
    document.body.append(restoredCopy);

    destroy();

    expectNothingLeft();
});

// jsdom's stand-ins for showModal() and close() don't move focus, so these run the site's
// focus handler from them, where a browser would.

test('a focus handler that opens a new modal during destroy() hears the old one close first', () => {
    run();
    link.click();
    const events = recordModalEvents();
    const firstDialog = findModal();
    vi.spyOn(firstDialog, 'close').mockImplementationOnce(() => {
        firstDialog.open = false;
        run();
        link.click();
    });

    destroy();

    expect(events).toEqual(['mailtoui:close', 'mailtoui:open']);
    expect(firstDialog.isConnected).toBe(false);
    expect(findModal().open).toBe(true);
});

test('a focus handler that calls destroy() while the modal opens leaves no events and no modal', async () => {
    run();
    const events = recordModalEvents();
    HTMLDialogElement.prototype.showModal.mockImplementationOnce(function showModal() {
        this.open = true;
        destroy();
    });

    link.click();
    await runQueuedTasks();

    expect(events).toEqual([]);
    expectNothingLeft();
});
