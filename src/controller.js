// Listens on the document for clicks, and routes each one to the dialog or to a mailto link.
import { parseMailtoLink } from './mailto-link.js';
import {
    isInsideBuiltModal,
    isInsideModal,
    isModalOpen,
    onModalClick,
    onModalEscape,
    openModal,
    prepareModalForLink,
    removeModal,
    removeStaleModals,
    reportPendingClose
} from './modal.js';
import { removeStyleTags, syncStyleTag } from './styles.js';

/** The options the latest run() resolved, or null while mailtoUI isn't running: before run() and after destroy(). */
let currentOptions = null;

/**
 * Apply a run()'s resolved options: store them, embed or remove the styles, and attach
 * the document listeners.
 *
 * @param {Object}  resolvedOptions     The options resolveOptions() returned.
 */
export function applyRunOptions(resolvedOptions) {
    currentOptions = resolvedOptions;
    syncStyleTag(currentOptions.embedStyles, isModalOpen());

    // Capture phase, so a router's or site's handler that stops propagation can't swallow a
    // mailto click, and Esc is heard before the dialog closes on it. The DOM ignores a
    // listener that's already attached, so a later run() never stacks them.
    document.addEventListener('click', onDocumentClick, true);
    document.addEventListener('keydown', onDocumentKeydown, true);
}

/**
 * Remove MailtoUI from the page: its document listeners, the styles it embedded, and the
 * modal, closed first when it's open. Mailto links are the browser's again until the next
 * run(). Safe to call any number of times, running or not.
 */
export function destroy() {
    // On a server there's nothing to remove. Anywhere else every step runs, even when
    // mailtoUI isn't running, since a router may have restored a copy of the modal or styles
    // after an earlier destroy().
    if (typeof document === 'undefined') {
        return;
    }

    currentOptions = null;
    document.removeEventListener('click', onDocumentClick, true);
    document.removeEventListener('keydown', onDocumentKeydown, true);
    removeStyleTags(null);
    // Last, since closing an open dialog runs the site's mailtoui:close handlers: one that
    // calls run() starts from a clean page, and nothing here undoes it.
    removeModal();
}

/**
 * The one click listener: the dialog's own controls while it's open, then mailto links.
 *
 * @param {MouseEvent}  event   The click.
 */
function onDocumentClick(event) {
    // A click dispatched on the document itself has no closest().
    if (!(event.target instanceof Element)) {
        return;
    }

    const target = event.target;

    if (isModalOpen()) {
        cleanUpAfterRouter();
        if (isInsideModal(target)) {
            onModalClick(event, target);
            return;
        }
        // The page behind the dialog is inert, so a click outside it is a script's
        // link.click(). Blocked, so the device's email app doesn't open behind the modal
        // the visitor is still using.
        if (findHandledMailtoLink(target) !== null) {
            event.preventDefault();
        }
        return;
    }

    // The closed dialog's own links (the device app's is a mailto link) never open it, nor do
    // those of a copy a router restored and the library hasn't removed yet.
    if (isInsideBuiltModal(target)) {
        return;
    }

    // Another handler (a router, analytics) already took this click.
    if (event.defaultPrevented) {
        return;
    }

    const link = findHandledMailtoLink(target);
    if (link === null) {
        return;
    }

    reportPendingClose();
    // That may have run a site's close handler. If it called destroy(), the click is the
    // browser's again; if it opened the modal, the click is blocked like any other behind it.
    if (currentOptions === null) {
        return;
    }
    if (isModalOpen()) {
        event.preventDefault();
        return;
    }

    cleanUpAfterRouter();
    onMailtoLinkClick(event, link);
}

/**
 * The mailto link a click on the target follows, when mailtoUI handles it: the link class
 * on the link or on an element around it.
 *
 * @param  {Element}                target  The clicked element.
 * @return {HTMLAnchorElement|null}         The link, or null when mailtoUI leaves the click alone.
 */
function findHandledMailtoLink(target) {
    if (target.closest('.' + currentOptions.linkClass) === null) {
        return null;
    }

    const link = target.closest('a');
    // The class may sit on a wrapper whose other links aren't mail links.
    if (link === null || link.protocol !== 'mailto:') {
        return null;
    }

    return link;
}

/**
 * Esc while the dialog is open, wherever focus is.
 *
 * @param {KeyboardEvent}   event   The keydown.
 */
function onDocumentKeydown(event) {
    if (event.key === 'Escape' && isModalOpen()) {
        onModalEscape(event);
    }
}

/**
 * Clean up after a router that swapped or restored the page (Turbo, Astro view
 * transitions, htmx boost) without the library knowing. Runs only on mailto clicks and
 * while the dialog is open, the only times the leftovers matter.
 */
function cleanUpAfterRouter() {
    removeStaleModals();
    syncStyleTag(currentOptions.embedStyles, isModalOpen());
}

/**
 * Open the dialog for a mailto link. Everything that can throw (parsing) runs before
 * preventDefault, so an error is loud and the native mailto still runs.
 */
function onMailtoLinkClick(event, link) {
    // A media query rather than the user agent, which iPadOS reports as a desktop's.
    if (!currentOptions.enableOnMobile && window.matchMedia('(pointer: coarse) and (hover: none)').matches) {
        return;
    }

    const mailtoFields = parseMailtoLink(link.href);
    prepareModalForLink(link, mailtoFields, currentOptions);
    event.preventDefault();
    openModal();
}
