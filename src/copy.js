// The copy button: copies the to addresses, shows a check for a moment, and tells screen readers.
import { createIcon } from './icons.js';
import { setRecipientListOpen } from './recipients.js';

/** How long the check shows after a copy, in milliseconds. */
const copiedFeedbackDuration = 600;

/** The pending swap back to the copy icon after a copy. */
let copyRestoreTimer = null;

/**
 * Build the copy button. Its accessible name always comes from copyLabel or copyAllLabel,
 * so an empty copy or copyAll text leaves an icon-only button that is still named.
 *
 * @param  {Number}     addressCount    How many to addresses the link has.
 * @param  {Object}     texts           The resolved texts.
 * @return {Element}                    The button.
 */
export function createCopyButton(addressCount, texts) {
    const hasSeveralAddresses = addressCount > 1;
    const label = hasSeveralAddresses ? texts.copyAll : texts.copy;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mailtoui-copy-button';
    button.setAttribute('aria-label', hasSeveralAddresses ? texts.copyAllLabel : texts.copyLabel);

    const iconSlot = document.createElement('span');
    iconSlot.className = 'mailtoui-copy-icon';
    iconSlot.append(createIcon('copy'));
    button.append(iconSlot);

    if (label === '') {
        button.classList.add('mailtoui-copy-button-icon-only');
    } else {
        const labelSpan = document.createElement('span');
        labelSpan.className = 'mailtoui-copy-label';
        labelSpan.textContent = label;
        button.append(labelSpan);
    }

    return button;
}

/**
 * Build the live region that tells screen readers a copy worked. Only the icon changes on
 * the button, which a screen reader doesn't announce. It sits inside the dialog, since a
 * modal dialog hides the rest of the page from screen readers.
 *
 * @return {Element}    The live region, visually hidden by the stylesheet.
 */
export function createCopyStatus() {
    const copyStatus = document.createElement('span');
    copyStatus.className = 'mailtoui-copy-status';
    copyStatus.setAttribute('role', 'status');

    return copyStatus;
}

/**
 * Copy the addresses to the clipboard, joined with commas and no spaces so they paste into
 * any email app's To field, then show the check for a moment. When the browser refuses
 * the write (NotAllowedError: a cross-origin iframe without clipboard-write, or a denied
 * permission), the addresses are selected, if their dialog is still open, so copying them
 * by hand is one keystroke; any other error still rejects, as a MailtoUI error.
 *
 * @param  {Element}    copyField   The copy field, holding the button, the status, and the addresses.
 * @param  {String[]}   addresses   The link's to addresses.
 * @param  {String}     copiedText  What screen readers hear once the copy worked.
 * @return {Promise}                Resolves once the check shows or the addresses are selected.
 */
export function copyAddresses(copyField, addresses, copiedText) {
    const button = copyField.querySelector('.mailtoui-copy-button');
    const iconSlot = button.querySelector('.mailtoui-copy-icon');
    const copyStatus = copyField.querySelector('.mailtoui-copy-status');

    function onCopyResolved() {
        if (!copyField.isConnected) {
            return;
        }

        button.dispatchEvent(new Event('mailtoui:copy', { bubbles: true }));
        // Cleared only here, so a second copy that rejects never cancels this restore.
        clearTimeout(copyRestoreTimer);
        button.classList.add('mailtoui-copy-button-copied');
        iconSlot.replaceChildren(createIcon('check'));
        copyStatus.textContent = copiedText;
        copyRestoreTimer = setTimeout(() => {
            button.classList.remove('mailtoui-copy-button-copied');
            iconSlot.replaceChildren(createIcon('copy'));
            // Emptied, so the next copy's message is a change a screen reader announces again.
            copyStatus.textContent = '';
        }, copiedFeedbackDuration);
    }

    function onCopyRefused(error) {
        // Wrapped, so the console names MailtoUI rather than a bare browser error, as every
        // other error the library raises does.
        if (error?.name !== 'NotAllowedError') {
            throw new Error(`MailtoUI: couldn't copy the addresses: ${error?.message ?? error}`, { cause: error });
        }
        // Selecting in a closed dialog would replace whatever the visitor selected since.
        if (copyField.isConnected && copyField.closest('.mailtoui-modal').open) {
            selectAddresses(copyField);
        }
    }

    return navigator.clipboard.writeText(addresses.join(',')).then(onCopyResolved, onCopyRefused);
}

/**
 * Select the addresses the copy field shows: the one address, or every address in its
 * list, which opens so the selection covers them all.
 */
function selectAddresses(copyField) {
    const chip = copyField.querySelector('.mailtoui-recipients-chip');

    if (chip === null) {
        window.getSelection().selectAllChildren(copyField.querySelector('.mailtoui-recipient-first'));
        return;
    }

    setRecipientListOpen(chip, true);
    window.getSelection().selectAllChildren(copyField.querySelector('.mailtoui-recipient-list ul'));
}
