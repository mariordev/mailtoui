// Builds the dialog where the visitor picks an email app, fills it for each link, and opens and closes it.
import { homepage } from '../package.json';
import { copyAddresses, createCopyButton, createCopyStatus } from './copy.js';
import { buildComposeUrls, emailApps } from './email-apps.js';
import { createIcon } from './icons.js';
import { closeRecipientLists, createRecipients, toggleRecipientList } from './recipients.js';

/**
 * The dialog in the page and what belongs to it:
 * { options, dialog, toAddresses, isOpenReported, isPointerDownOnBackdrop }.
 * Nothing outside this module writes it, and run() is the only way in.
 */
let activeBuild = null;

/**
 * The one predicate for "the modal is open", read from the dialog the library holds. A
 * dialog a router removed while open fires no close event, so no flag could be trusted.
 *
 * @return {Boolean}    True while the library's dialog is open and in the page.
 */
/** Every dialog the library built, the current one and any copy a router restored. */
const builtModalSelector = '[data-mailtoui-built="modal"]';

export function isModalOpen() {
    return activeBuild !== null && activeBuild.dialog.isConnected && activeBuild.dialog.open;
}

/**
 * Check whether an element is part of the dialog, which holds no mailto link to open.
 *
 * @param  {Element}    element     The element to check.
 * @return {Boolean}                True when the dialog contains it.
 */
export function isInsideModal(element) {
    return activeBuild !== null && activeBuild.dialog.contains(element);
}

/**
 * Check whether an element is part of any dialog the library built, including a copy a
 * router restored and removeStaleModals() hasn't removed yet.
 *
 * @param  {Element}    element     The element to check.
 * @return {Boolean}                True when a built dialog contains it.
 */
export function isInsideBuiltModal(element) {
    return element.closest(builtModalSelector) !== null;
}

/**
 * Report a close the page hasn't heard of yet: the dialog was closed in this same task (its
 * close event is still to come), or a router removed it while open (no close event ever).
 * Runs at every mailto click, before anything else the click does, whether or not it opens
 * the dialog again (a phone with enableOnMobile off, or a link that fails to parse). So the
 * events alternate, and a site's close handler that calls run() or destroy() takes effect
 * before the click goes on.
 */
export function reportPendingClose() {
    if (activeBuild !== null && !isModalOpen()) {
        reportClose(activeBuild);
    }
}

/**
 * Remove the copies of the dialog a router restored from its cache (Turbo, Astro view
 * transitions, htmx boost), which are hidden by the stylesheet but would pile up.
 */
export function removeStaleModals() {
    for (const builtModal of document.querySelectorAll(builtModalSelector)) {
        if (builtModal !== activeBuild?.dialog) {
            builtModal.remove();
        }
    }
}

/**
 * Close the dialog if it's open, and remove it with every copy a router restored.
 */
export function removeModal() {
    const build = activeBuild;

    if (build !== null) {
        // Closed before it's removed, so focus goes back to where it was.
        build.dialog.close();
        reportClose(build);
        // Both run site code (focus and close handlers), which may have called run() and opened
        // a new dialog. Forgotten only now, so that open reports this dialog's close first.
        if (activeBuild === build) {
            activeBuild = null;
        }
        build.dialog.remove();
    }

    removeStaleModals();
}

/**
 * Act on a click inside the dialog: a recipients chip toggles its list, and a click
 * anywhere else closes an open list. A backdrop click closes the dialog, unless it only
 * closed a list. The close button closes it, an email app opens, and the copy button copies.
 *
 * @param {MouseEvent}  event   The click.
 * @param {Element}     target  The clicked element, inside the dialog.
 */
export function onModalClick(event, target) {
    const build = activeBuild;
    const { dialog, options } = build;
    const findInModal = (selector) => {
        const match = target.closest(selector);
        return match !== null && dialog.contains(match) ? match : null;
    };

    const closedRecipientList = closeRecipientLists(dialog, findInModal('.mailtoui-recipients'));

    const chip = findInModal('.mailtoui-recipients-chip');
    if (chip !== null) {
        toggleRecipientList(chip);
        return;
    }

    if (target === dialog) {
        // Also started there, so a text selection dragged out of the copy field never closes it.
        const startedOnBackdrop = build.isPointerDownOnBackdrop;
        build.isPointerDownOnBackdrop = false;
        if (startedOnBackdrop && isOutsideDialogBox(event, dialog) && !closedRecipientList) {
            dialog.close();
        }
        return;
    }

    if (findInModal('.mailtoui-modal-close') !== null) {
        dialog.close();
        return;
    }

    const emailAppLink = findInModal('.mailtoui-email-app');
    if (emailAppLink !== null) {
        // The browser follows the link itself: no preventDefault and no window.open,
        // which together opened two tabs (issue #12).
        emailAppLink.dispatchEvent(new Event('mailtoui:compose', { bubbles: true }));
        if (options.closeOnSelect) {
            dialog.close();
        }
        return;
    }

    if (findInModal('.mailtoui-copy-button') !== null) {
        // Never submits a form the site wrapped around the page.
        event.preventDefault();
        copyAddresses(dialog.querySelector('.mailtoui-copy-field'), build.toAddresses, options.texts.copied);
    }
}

/**
 * Close an open recipients list on Esc, rather than the whole dialog. The controller calls it
 * from the document, since focus can sit on the body while the dialog is open (Safari
 * doesn't focus a clicked button), where a listener on the dialog never hears the key. On
 * keydown rather than the dialog's cancel event, which Chrome only lets a page prevent after
 * user activation.
 *
 * @param {KeyboardEvent}   event   The Esc keydown.
 */
export function onModalEscape(event) {
    if (closeRecipientLists(activeBuild.dialog, null)) {
        event.preventDefault();
    }
}

/**
 * Check whether a pointer event is outside the dialog's box, on its backdrop. A target of
 * the dialog alone isn't enough: its own border and scrollbar target it too.
 */
function isOutsideDialogBox(event, dialog) {
    const box = dialog.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
}

/**
 * Get the dialog ready for a mailto link: rebuild it when the options changed since it was
 * built, or a router removed it, then fill it with the link's data.
 *
 * @param {HTMLAnchorElement}   link            The clicked mailto link.
 * @param {Object}              mailtoFields    The fields parseMailtoLink() returned for it.
 * @param {Object}              options         The current options.
 */
export function prepareModalForLink(link, mailtoFields, options) {
    const buildIsCurrent = activeBuild !== null && activeBuild.options === options && activeBuild.dialog.isConnected;

    if (!buildIsCurrent) {
        activeBuild = buildModal(options);
    }

    fillModal(activeBuild, link, mailtoFields);
}

/**
 * Open the filled dialog as a modal, which makes the rest of the page inert, keeps Tab
 * inside, closes on Esc, and puts focus back where it was on close.
 */
export function openModal() {
    const build = activeBuild;

    // The stylesheet stops the page scrolling while the modal is open. Where the page shows a
    // scrollbar that takes space, its gutter is kept, so the page doesn't shift sideways; where
    // it shows none, keeping one would shift it the other way.
    build.dialog.toggleAttribute('data-page-scrollbar', window.innerWidth > document.documentElement.clientWidth);
    build.dialog.showModal();
    // Opening moves focus, and a site's focus handler may have called destroy().
    if (activeBuild !== build) {
        return;
    }
    build.isOpenReported = true;
    build.dialog.dispatchEvent(new Event('mailtoui:open', { bubbles: true }));
}

/**
 * Build the dialog for the given options, replacing any earlier one.
 */
function buildModal(options) {
    const { texts } = options;

    for (const builtModal of document.querySelectorAll(builtModalSelector)) {
        builtModal.remove();
    }

    const dialog = document.createElement('dialog');
    dialog.id = 'mailtoui-modal';
    dialog.className = 'mailtoui-modal';
    dialog.setAttribute('data-mailtoui-built', 'modal');
    // The stylesheet maps it to color-scheme, so dist/mailtoui.css carries the mapping too.
    dialog.setAttribute('data-theme', options.theme);
    dialog.setAttribute('aria-labelledby', 'mailtoui-modal-title');
    // Screen readers announce what the dialog is for, as the line under the title tells everyone else.
    if (texts.instruction !== '') {
        dialog.setAttribute('aria-describedby', 'mailtoui-modal-instruction');
    }

    // The content sits in a wrapper, so a click whose target is the dialog itself is on the
    // backdrop or the dialog's own border or scrollbar, which isOutsideDialogBox() tells apart
    // (Safari 17.5 has no closedby).
    const content = createElementWithClass('div', 'mailtoui-modal-content');
    content.append(createHead(texts), createEmailAppList(texts), createFoot());
    dialog.append(content);

    const build = { options, dialog, toAddresses: [], isOpenReported: false, isPointerDownOnBackdrop: false };

    dialog.addEventListener('pointerdown', (event) => {
        build.isPointerDownOnBackdrop = event.target === dialog && isOutsideDialogBox(event, dialog);
    });
    // Every close path ends here, a task after the close. Bound to this build, so a late
    // event from a replaced dialog never touches the current one.
    dialog.addEventListener('close', () => {
        if (!dialog.open) {
            reportClose(build);
        }
    });

    // Last, not first: a page's body > :first-child rules would otherwise move to the dialog.
    document.body.append(dialog);

    return build;
}

/**
 * Report a close once: collapse any recipients list and fire mailtoui:close.
 */
function reportClose(build) {
    if (!build.isOpenReported) {
        return;
    }

    build.isOpenReported = false;
    closeRecipientLists(build.dialog, null);
    // A dialog a router removed bubbles to nothing, so its close goes to the document instead.
    const closeEventTarget = build.dialog.isConnected ? build.dialog : document;
    closeEventTarget.dispatchEvent(new Event('mailtoui:close', { bubbles: true }));
}

function createHead(texts) {
    const head = createElementWithClass('div', 'mailtoui-modal-head');
    const heading = createElementWithClass('div', 'mailtoui-modal-heading');
    const title = createElementWithClass('h2', 'mailtoui-modal-title');
    title.id = 'mailtoui-modal-title';
    title.textContent = texts.title;
    heading.append(title);

    // An empty instruction leaves the line out rather than keeping an empty one.
    if (texts.instruction !== '') {
        const instructionLine = createElementWithClass('p', 'mailtoui-instruction-line');
        instructionLine.id = 'mailtoui-modal-instruction';
        instructionLine.textContent = texts.instruction;
        heading.append(instructionLine);
    }

    const closeButton = createElementWithClass('button', 'mailtoui-modal-close');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', texts.close);
    closeButton.append(createIcon('close'));

    head.append(heading, closeButton);

    return head;
}

function createEmailAppList(texts) {
    const emailAppList = createElementWithClass('div', 'mailtoui-email-apps');

    for (const emailApp of emailApps) {
        const emailAppLink = createElementWithClass('a', 'mailtoui-email-app');
        emailAppLink.id = 'mailtoui-' + emailApp.elementName;

        const tile = createElementWithClass('span', 'mailtoui-email-app-tile');
        const endIcon = createElementWithClass('span', 'mailtoui-email-app-end-icon');
        switch (emailApp.kind) {
            case 'web':
                tile.classList.add('mailtoui-letter-tile');
                tile.textContent = emailApp.letter;
                // The list's brand color is the fallback, so a site can set its own on .mailtoui-modal.
                tile.style.setProperty(
                    'background-color',
                    `var(--mailtoui-${emailApp.elementName}-color, ${emailApp.color})`
                );
                endIcon.append(createIcon('externalLink'));
                break;
            case 'device':
                tile.classList.add('mailtoui-device-tile');
                tile.append(createIcon('device'));
                endIcon.append(createIcon('chevron'));
                break;
            default:
                throw new Error(`MailtoUI: unknown email app kind "${emailApp.kind}".`);
        }

        const textBlock = createElementWithClass('span', 'mailtoui-email-app-text');
        const name = createElementWithClass('span', 'mailtoui-email-app-name');
        name.textContent = texts[emailApp.textKey];
        textBlock.append(name);

        emailAppLink.append(tile, textBlock, endIcon);
        emailAppList.append(emailAppLink);
    }

    // showModal() would otherwise focus the close button, the dialog's first Tab stop.
    emailAppList.firstElementChild.setAttribute('autofocus', '');

    return emailAppList;
}

function createFoot() {
    const foot = createElementWithClass('div', 'mailtoui-modal-foot');
    const wordmark = createElementWithClass('a', 'mailtoui-wordmark');
    wordmark.href = homepage;
    wordmark.target = '_blank';
    wordmark.rel = 'noopener noreferrer';
    const wordmarkUi = createElementWithClass('span', 'mailtoui-wordmark-ui');
    wordmarkUi.textContent = 'UI';
    wordmark.append('mailto', wordmarkUi);
    foot.append(wordmark);

    return foot;
}

/**
 * Fill the dialog with the clicked link's data: the compose URLs, the header's subject, the Outlook note, and the copy field. Page-derived text only through
 * textContent, since a link may carry markup.
 */
function fillModal(build, link, mailtoFields) {
    const { dialog, options } = build;
    const { texts } = options;
    const composeUrls = buildComposeUrls(mailtoFields, options.outlookAccount);
    const ccAndBccNoteText = findCcAndBccNoteText(mailtoFields, texts);

    for (const emailApp of emailApps) {
        const emailAppLink = dialog.querySelector('#mailtoui-' + emailApp.elementName);
        switch (emailApp.kind) {
            case 'web':
                emailAppLink.href = composeUrls[emailApp.id];
                emailAppLink.target = '_blank';
                emailAppLink.rel = 'noopener noreferrer';
                break;
            case 'device':
                // The link itself, unchanged, so the device's email app gets every field it carried.
                emailAppLink.href = link.href;
                break;
            default:
                throw new Error(`MailtoUI: unknown email app kind "${emailApp.kind}".`);
        }

        const textBlock = emailAppLink.querySelector('.mailtoui-email-app-text');
        textBlock.querySelector('.mailtoui-email-app-note')?.remove();
        if (!emailApp.supportsCcAndBcc && ccAndBccNoteText !== '') {
            const note = createElementWithClass('span', 'mailtoui-email-app-note');
            note.textContent = ccAndBccNoteText;
            textBlock.append(note);
        }
    }

    build.toAddresses = mailtoFields.toAddresses;
    const hasToAddress = mailtoFields.toAddresses.length > 0;

    const heading = dialog.querySelector('.mailtoui-modal-heading');
    const headingLines = [dialog.querySelector('.mailtoui-modal-title')];
    const instructionLine = dialog.querySelector('.mailtoui-instruction-line');
    if (instructionLine !== null) {
        headingLines.push(instructionLine);
    }
    if (mailtoFields.subject !== '') {
        headingLines.push(createSubjectLine(mailtoFields.subject, texts));
    }
    heading.replaceChildren(...headingLines);

    dialog.querySelector('.mailtoui-copy-field')?.remove();
    // A link with no to address (mailto:?subject=x) has nothing to show or copy.
    if (hasToAddress) {
        dialog.querySelector('.mailtoui-modal-foot').before(createCopyField(mailtoFields.toAddresses, texts));
    }
}

/**
 * The note for an email app that drops cc and bcc, naming what the link has that it drops.
 */
function findCcAndBccNoteText(mailtoFields, texts) {
    const hasCc = mailtoFields.ccAddresses.length > 0;
    const hasBcc = mailtoFields.bccAddresses.length > 0;

    if (hasCc && hasBcc) {
        return texts.ccAndBccNotSupported;
    }
    if (hasCc) {
        return texts.ccNotSupported;
    }
    if (hasBcc) {
        return texts.bccNotSupported;
    }
    return '';
}

function createSubjectLine(subject, texts) {
    const subjectLine = createElementWithClass('div', 'mailtoui-subject-line');
    if (texts.subject !== '') {
        const subjectLabel = createElementWithClass('span', 'mailtoui-subject-label');
        subjectLabel.textContent = texts.subject;
        subjectLine.append(subjectLabel, ' ');
    }
    const subjectText = createElementWithClass('span', 'mailtoui-subject-text');
    subjectText.textContent = subject;
    subjectLine.append(subjectText);

    return subjectLine;
}

function createCopyField(toAddresses, texts) {
    const copyField = createElementWithClass('div', 'mailtoui-copy-field');
    copyField.append(createRecipients(toAddresses, texts, 'mailtoui-copy-recipient-list'));

    // navigator.clipboard only exists in a secure context, so on plain HTTP the field
    // shows the addresses alone.
    if (window.isSecureContext) {
        copyField.append(createCopyButton(toAddresses.length, texts), createCopyStatus());
    }

    return copyField;
}

function createElementWithClass(tagName, className) {
    const element = document.createElement(tagName);
    element.className = className;

    return element;
}
