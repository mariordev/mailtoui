import { afterEach, beforeAll, describe, expect, onTestFinished, test, vi } from 'vitest';
import { homepage } from '../package.json';
import { run } from '../src/index.js';
import { emailApps } from '../src/email-apps.js';
import { addMailtoLink, clickBackdrop, clickDialogEdge, closeOpenModal, findModal, runQueuedTasks } from './dom-helpers.js';

let link;
const byId = (id) => document.getElementById(id);
const inModal = (selector) => findModal().querySelector(selector);
const defaultRunOptions = { texts: { title: 'Write with', gmail: 'Gmail in a tab', close: 'Cerrar' } };

/**
 * Record the given MailtoUI events, in order, until the test ends.
 */
function recordEvents(...eventNames) {
    const received = [];
    const record = (event) => received.push(event.type);
    for (const eventName of eventNames) {
        document.addEventListener(eventName, record);
        onTestFinished(() => document.removeEventListener(eventName, record));
    }

    return received;
}

beforeAll(() => {
    link = addMailtoLink('mailto:a@example.com?subject=Hello&cc=c@example.com');
    run(defaultRunOptions);
});

afterEach(async () => {
    await closeOpenModal();
});

describe('opening', () => {
    test('a link click opens the dialog with showModal, filled for that link', () => {
        link.click();

        expect(globalThis.lastClickDefaultPrevented).toBe(true);
        expect(findModal().tagName).toBe('DIALOG');
        expect(findModal().open).toBe(true);
        expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
        expect(inModal('.mailtoui-copy-field .mailtoui-recipient-first').textContent).toBe('a@example.com');
        expect(byId('mailtoui-gmail').getAttribute('href')).toBe(
            'https://mail.google.com/mail/?view=cm&fs=1&to=a%40example.com&su=Hello&cc=c%40example.com'
        );
        expect(byId('mailtoui-device-app').getAttribute('href')).toBe(link.href);
    });

    test('the first email app has autofocus, so showModal() focuses it rather than the close button', () => {
        link.click();

        expect(byId('mailtoui-gmail').hasAttribute('autofocus')).toBe(true);
        expect(findModal().querySelectorAll('[autofocus]')).toHaveLength(1);
    });

    test('texts fill the dialog as plain text, each merged over its default', () => {
        link.click();

        expect(byId('mailtoui-modal-title').textContent).toBe('Write with');
        const names = [...findModal().querySelectorAll('.mailtoui-email-app-name')].map((name) => name.textContent);
        expect(names).toEqual(['Gmail in a tab', 'Outlook', 'Yahoo Mail', 'Email app on this device']);
        expect(inModal('.mailtoui-instruction-line').textContent).toBe('Select an email app to write your message.');
        expect(inModal('.mailtoui-copy-label').textContent).toBe('Copy');
    });

    test('a row for each email app, in the order of the list, with kebab-case ids', () => {
        link.click();

        expect([...findModal().querySelectorAll('.mailtoui-email-app')].map((row) => row.id)).toEqual(
            emailApps.map((emailApp) => 'mailtoui-' + emailApp.elementName)
        );
        expect(byId('mailtoui-device-app')).not.toBeNull();
    });

    test('web email apps show their letter in their brand color, and the device app an icon', () => {
        link.click();

        const gmailTile = byId('mailtoui-gmail').querySelector('.mailtoui-email-app-tile');
        expect(gmailTile.textContent).toBe('G');
        expect(gmailTile.classList.contains('mailtoui-letter-tile')).toBe(true);
        expect(gmailTile.style.getPropertyValue('background-color')).toBe('var(--mailtoui-gmail-color, #d93025)');
        const deviceTile = byId('mailtoui-device-app').querySelector('.mailtoui-email-app-tile');
        expect(deviceTile.classList.contains('mailtoui-device-tile')).toBe(true);
        expect(deviceTile.querySelector('svg')).not.toBeNull();
    });

    test('the dialog is named by its title and has a close button', () => {
        link.click();

        expect(findModal().getAttribute('aria-labelledby')).toBe('mailtoui-modal-title');
        expect(inModal('.mailtoui-modal-close').tagName).toBe('BUTTON');
        expect(inModal('.mailtoui-modal-close').getAttribute('aria-label')).toBe('Cerrar');
    });

    test('the footer wordmark links to the project site in a new tab', () => {
        link.click();
        const wordmark = inModal('.mailtoui-wordmark');

        expect(wordmark.textContent).toBe('mailtoUI');
        expect(wordmark.getAttribute('href')).toBe(homepage);
        expect(wordmark.getAttribute('target')).toBe('_blank');
        expect(wordmark.getAttribute('rel')).toBe('noopener noreferrer');
    });

    test("web email apps open in a new tab without a referrer, and the device's email app in the same one", () => {
        link.click();

        expect(byId('mailtoui-outlook').getAttribute('target')).toBe('_blank');
        expect(byId('mailtoui-outlook').getAttribute('rel')).toBe('noopener noreferrer');
        expect(byId('mailtoui-device-app').hasAttribute('target')).toBe(false);
    });

    test('a link appended after run() opens the dialog (issue #15)', () => {
        const laterLink = addMailtoLink('mailto:later@example.com');

        laterLink.click();

        expect(findModal().open).toBe(true);
        expect(inModal('.mailtoui-recipient-first').textContent).toBe('later@example.com');
    });

    test('a click inside a link with the class on a wrapper opens the dialog', () => {
        const wrapper = document.createElement('div');
        wrapper.className = 'mailtoui';
        const wrappedLink = document.createElement('a');
        wrappedLink.href = 'mailto:wrapped@example.com';
        const linkText = document.createElement('span');
        linkText.textContent = 'Write';
        wrappedLink.append(linkText);
        wrapper.append(wrappedLink);
        document.body.append(wrapper);

        linkText.click();

        expect(inModal('.mailtoui-recipient-first').textContent).toBe('wrapped@example.com');
    });

    test('a link click another handler already prevented is left alone', () => {
        const claimClick = (event) => event.preventDefault();
        window.addEventListener('click', claimClick, { capture: true });
        onTestFinished(() => window.removeEventListener('click', claimClick, { capture: true }));

        link.click();

        expect(findModal().open).toBe(false);
    });

    test('a link with the class but another href is left alone', () => {
        const pageLink = document.createElement('a');
        pageLink.className = 'mailtoui';
        pageLink.href = '#top';
        document.body.appendChild(pageLink);

        pageLink.click();

        expect(globalThis.lastClickDefaultPrevented).toBe(false);
        expect(findModal().open).toBe(false);
    });

    test('a link with markup in every field renders it as text', () => {
        const markup = encodeURIComponent('<img src=x onerror=alert(1)>');
        addMailtoLink(`mailto:${markup}@example.com,${markup}@example.org?subject=${markup}&cc=${markup}`).click();

        expect(inModal('.mailtoui-copy-field .mailtoui-recipient-first').textContent).toBe(
            '<img src=x onerror=alert(1)>@example.com'
        );
        expect(inModal('.mailtoui-subject-text').textContent).toBe('<img src=x onerror=alert(1)>');
        expect(inModal('.mailtoui-recipient-list li:last-child').textContent).toBe(
            '<img src=x onerror=alert(1)>@example.org'
        );
        expect(findModal().querySelector('img')).toBeNull();
    });

    test('a link with no to address shows no copy field', () => {
        addMailtoLink('mailto:?subject=Hi').click();

        expect(inModal('.mailtoui-copy-field')).toBeNull();
        expect(inModal('.mailtoui-subject-text').textContent).toBe('Hi');
    });

    test('the dialog carries the theme option for the stylesheet', () => {
        run({ theme: 'page' });
        onTestFinished(() => run(defaultRunOptions));

        link.click();

        expect(findModal().getAttribute('data-theme')).toBe('page');
    });
});

describe('header', () => {
    test('the instruction line says what to do and describes the dialog', () => {
        link.click();

        expect(inModal('.mailtoui-instruction-line').textContent).toBe('Select an email app to write your message.');
        expect(findModal().getAttribute('aria-describedby')).toBe('mailtoui-modal-instruction');
    });

    test('an empty instruction leaves out the line and the description', () => {
        run({ texts: { instruction: '' } });
        onTestFinished(() => run(defaultRunOptions));

        link.click();

        expect(inModal('.mailtoui-instruction-line')).toBeNull();
        expect(findModal().hasAttribute('aria-describedby')).toBe(false);
    });

    test('the subject line shows the subject after its label', () => {
        link.click();

        expect(inModal('.mailtoui-subject-line').textContent).toBe('Subject: Hello');
    });

    test('a link without a subject shows no subject line', () => {
        addMailtoLink('mailto:a@example.com').click();

        expect(inModal('.mailtoui-subject-line')).toBeNull();
    });

    test('the header is filled again for each link', () => {
        addMailtoLink('mailto:a@example.com?subject=First').click();
        findModal().close();
        addMailtoLink('mailto:b@example.com').click();

        expect(findModal().querySelectorAll('.mailtoui-instruction-line')).toHaveLength(1);
        expect(inModal('.mailtoui-subject-line')).toBeNull();
        expect(findModal().querySelectorAll('.mailtoui-copy-field')).toHaveLength(1);
    });
});

describe('the Outlook note', () => {
    const outlookNote = () => byId('mailtoui-outlook').querySelector('.mailtoui-email-app-note');

    test.each([
        ['mailto:a@example.com?cc=c@example.com', 'Cc not supported'],
        ['mailto:a@example.com?bcc=b@example.com', 'Bcc not supported'],
        ['mailto:a@example.com?cc=c@example.com&bcc=b@example.com', 'Cc and bcc not supported']
    ])('%s notes "%s" on Outlook only', (href, noteText) => {
        addMailtoLink(href).click();

        expect(outlookNote().textContent).toBe(noteText);
        expect(findModal().querySelectorAll('.mailtoui-email-app-note')).toHaveLength(1);
    });

    test('a link without cc or bcc shows no note', () => {
        addMailtoLink('mailto:a@example.com?cc=c@example.com').click();
        findModal().close();
        addMailtoLink('mailto:a@example.com').click();

        expect(outlookNote()).toBeNull();
    });
});

describe('several recipients', () => {
    const severalHref = 'mailto:a@example.com,b@example.com?to=c@example.com,d@example.com';
    const chips = () => [...findModal().querySelectorAll('.mailtoui-recipients-chip')];

    test('one address shows no chip', () => {
        link.click();

        expect(chips()).toEqual([]);
    });

    test('several show the first address and +n in the copy field', () => {
        addMailtoLink(severalHref).click();

        expect(chips().map((chip) => chip.textContent)).toEqual(['+3']);
        expect(chips()[0].getAttribute('aria-label')).toBe('More recipients: 3');
        expect(chips()[0].getAttribute('aria-expanded')).toBe('false');
        expect(inModal('.mailtoui-recipient-first').textContent).toBe('a@example.com');
        const listItems = [...inModal('.mailtoui-recipient-list').querySelectorAll('li')];
        expect(listItems.map((item) => item.textContent)).toEqual([
            'a@example.com',
            'b@example.com',
            'c@example.com',
            'd@example.com'
        ]);
        expect(inModal('.mailtoui-copy-label').textContent).toBe('Copy all');
    });

    test('a list longer than three says how many it holds', () => {
        addMailtoLink(severalHref).click();

        expect(inModal('.mailtoui-recipient-count').textContent).toBe('4 recipients, scroll for more');
    });

    test('a list of three or fewer has no count line', () => {
        addMailtoLink('mailto:a@example.com,b@example.com').click();

        expect(inModal('.mailtoui-recipient-count')).toBeNull();
    });

    test('a click on the chip opens its list, and another closes it', () => {
        addMailtoLink(severalHref).click();
        const [chip] = chips();
        const headerList = byId(chip.getAttribute('aria-controls'));

        chip.click();
        expect(chip.getAttribute('aria-expanded')).toBe('true');
        expect(headerList.hidden).toBe(false);

        chip.click();
        expect(chip.getAttribute('aria-expanded')).toBe('false');
        expect(headerList.hidden).toBe(true);
    });

    test('a click elsewhere in the dialog closes the list, and a click inside it keeps it open', () => {
        addMailtoLink(severalHref).click();
        const [chip] = chips();
        chip.click();

        inModal('.mailtoui-recipient-list li').click();
        expect(chip.getAttribute('aria-expanded')).toBe('true');

        byId('mailtoui-modal-title').click();
        expect(chip.getAttribute('aria-expanded')).toBe('false');
    });

    test('Esc with a list open closes only the list', () => {
        addMailtoLink(severalHref).click();
        const [chip] = chips();
        chip.click();

        const keydown = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
        chip.dispatchEvent(keydown);

        expect(keydown.defaultPrevented).toBe(true);
        expect(chip.getAttribute('aria-expanded')).toBe('false');
        expect(findModal().open).toBe(true);
    });

    test('Esc with a list open and focus on the body closes only the list', () => {
        addMailtoLink(severalHref).click();
        const [chip] = chips();
        chip.click();

        const keydown = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
        document.body.dispatchEvent(keydown);

        expect(keydown.defaultPrevented).toBe(true);
        expect(chip.getAttribute('aria-expanded')).toBe('false');
    });

    test('Esc with no list open is left to the dialog', () => {
        link.click();

        const keydown = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
        byId('mailtoui-gmail').dispatchEvent(keydown);

        expect(keydown.defaultPrevented).toBe(false);
    });

    test("a click on the dialog's own border or scrollbar keeps it open", () => {
        link.click();

        clickDialogEdge(findModal());

        expect(findModal().open).toBe(true);
    });

    test("a script's click on the closed dialog's device app link doesn't open it again", async () => {
        run({ linkClass: 'mailtoui-test-wrapper' });
        onTestFinished(() => run(defaultRunOptions));
        document.body.classList.add('mailtoui-test-wrapper');
        onTestFinished(() => document.body.classList.remove('mailtoui-test-wrapper'));
        link.click();
        await closeOpenModal();

        byId('mailtoui-device-app').click();

        expect(findModal().open).toBe(false);
    });

    test('a backdrop click with a list open closes only the list', () => {
        addMailtoLink(severalHref).click();
        const [chip] = chips();
        chip.click();

        clickBackdrop(findModal());

        expect(chip.getAttribute('aria-expanded')).toBe('false');
        expect(findModal().open).toBe(true);
    });
});

describe('closing', () => {
    test('every close path fires one mailtoui:close, in a later task', async () => {
        const closePaths = [
            () => inModal('.mailtoui-modal-close').click(),
            () => clickBackdrop(findModal()),
            () => byId('mailtoui-gmail').click(),
            // A site's own close(), or the browser's on Esc.
            () => findModal().close()
        ];

        for (const closeModalOnePath of closePaths) {
            const events = recordEvents('mailtoui:close');
            link.click();

            closeModalOnePath();
            expect(findModal().open).toBe(false);
            expect(events).toEqual([]);

            await runQueuedTasks();
            expect(events).toEqual(['mailtoui:close']);
        }
    });

    test('a click on the dialog that started inside it, like a dragged text selection, leaves it open', () => {
        link.click();
        inModal('.mailtoui-copy-field').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

        findModal().click();

        expect(findModal().open).toBe(true);
    });

    test('closing collapses an open recipients list', async () => {
        addMailtoLink('mailto:a@example.com,b@example.com').click();
        const chip = inModal('.mailtoui-recipients-chip');
        chip.click();

        findModal().close();
        await runQueuedTasks();

        expect(chip.getAttribute('aria-expanded')).toBe('false');
    });

    test('a mailto click while the dialog is open is blocked and leaves the dialog as it is', () => {
        link.click();
        const events = recordEvents('mailtoui:open', 'mailtoui:close');

        addMailtoLink('mailto:other@example.com').click();

        expect(globalThis.lastClickDefaultPrevented).toBe(true);
        expect(inModal('.mailtoui-recipient-first').textContent).toBe('a@example.com');
        expect(events).toEqual([]);
    });

    test('a click while the dialog is open on a mailto link without the class is left alone', () => {
        link.click();

        addMailtoLink('mailto:other@example.com', 'other-class').click();

        expect(globalThis.lastClickDefaultPrevented).toBe(false);
        expect(inModal('.mailtoui-recipient-first').textContent).toBe('a@example.com');
    });

    test('a dialog closed and opened again before its close event stays open, with one close', async () => {
        const events = recordEvents('mailtoui:open', 'mailtoui:close');
        link.click();

        findModal().close();
        link.click();
        await runQueuedTasks();

        expect(findModal().open).toBe(true);
        expect(events).toEqual(['mailtoui:open', 'mailtoui:close', 'mailtoui:open']);
    });

    test("an old dialog's late close event leaves a newer dialog alone", async () => {
        link.click();
        const oldDialog = findModal();
        const events = recordEvents('mailtoui:open', 'mailtoui:close');

        oldDialog.close();
        run({ texts: { title: 'Email us with' } });
        onTestFinished(() => run(defaultRunOptions));
        link.click();
        await runQueuedTasks();

        expect(findModal()).not.toBe(oldDialog);
        expect(oldDialog.isConnected).toBe(false);
        expect(findModal().open).toBe(true);
        expect(byId('mailtoui-modal-title').textContent).toBe('Email us with');
        expect(events).toEqual(['mailtoui:close', 'mailtoui:open']);
    });
});

describe('events', () => {
    test('open, compose, and close bubble to document, in order', async () => {
        const events = recordEvents('mailtoui:open', 'mailtoui:compose', 'mailtoui:close');

        link.click();
        byId('mailtoui-outlook').click();
        await runQueuedTasks();

        expect(events).toEqual(['mailtoui:open', 'mailtoui:compose', 'mailtoui:close']);
    });
});

describe('email apps (issue #12)', () => {
    test('an email app click lets the browser follow the link and fires one compose event', () => {
        const events = recordEvents('mailtoui:compose');
        link.click();

        byId('mailtoui-gmail').click();

        expect(globalThis.lastClickDefaultPrevented).toBe(false);
        expect(events).toEqual(['mailtoui:compose']);
        expect(findModal().open).toBe(false);
    });

    test('a click inside an email app reaches the page', () => {
        const onPageClick = vi.fn();
        document.body.addEventListener('click', onPageClick);
        onTestFinished(() => document.body.removeEventListener('click', onPageClick));
        link.click();

        byId('mailtoui-yahoo').querySelector('.mailtoui-email-app-name').click();

        expect(onPageClick).toHaveBeenCalled();
    });

    test('with closeOnSelect off, an email app click leaves the dialog open', async () => {
        run({ closeOnSelect: false });
        onTestFinished(() => run(defaultRunOptions));
        const events = recordEvents('mailtoui:close');
        link.click();

        byId('mailtoui-yahoo').click();
        await runQueuedTasks();

        expect(findModal().open).toBe(true);
        expect(events).toEqual([]);
    });
});

describe('run() again', () => {
    test('three runs leave one dialog, and an email app click fires one compose event', () => {
        run(defaultRunOptions);
        run(defaultRunOptions);
        run(defaultRunOptions);
        const events = recordEvents('mailtoui:compose');

        link.click();
        byId('mailtoui-gmail').click();

        expect(document.querySelectorAll('.mailtoui-modal')).toHaveLength(1);
        expect(events).toEqual(['mailtoui:compose']);
    });

    test('new options rebuild the dialog at the next link click', () => {
        link.click();
        const firstDialog = findModal();
        firstDialog.close();

        run({ texts: { title: 'Email us with' } });
        onTestFinished(() => run(defaultRunOptions));
        link.click();

        expect(findModal()).not.toBe(firstDialog);
        expect(byId('mailtoui-modal-title').textContent).toBe('Email us with');
    });
});
