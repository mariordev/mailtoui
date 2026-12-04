// Listens on the document for clicks, and routes each one to the dialog or to a mailto link.
import { parseMailtoLink } from './mailto-link.js';
import {
    isInsideModal,
    isModalOpen,
    onModalClick,
    onModalEscape,
    openModal,
    prepareModalForLink,
    removeStaleModals
} from './modal.js';
import { syncStyleTag } from './styles.js';

/** The options the latest run() resolved. */
let currentOptions = null;

let documentListenerAttached = false;

/**
 * Apply a run()'s resolved options: store them, embed or remove the styles, and attach
 * the document listener once.
 *
 * @param {Object}  resolvedOptions     The options resolveOptions() returned.
 */
export function applyRunOptions(resolvedOptions) {
    currentOptions = resolvedOptions;
    syncStyleTag(currentOptions.embedStyles, isModalOpen());

    if (!documentListenerAttached) {
        // Capture phase, so a router's or site's handler that stops propagation can't
        // swallow a mailto click, and Esc is heard before the dialog closes on it.
        document.addEventListener('click', onDocumentClick, true);
        document.addEventListener('keydown', onDocumentKeydown, true);
        documentListenerAttached = true;
    }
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
        }
        // The page behind the dialog is inert, so a click outside it is a script's
        // link.click(), which must not replace what the visitor is looking at.
        return;
    }

    // The closed dialog's own links (the device app's is a mailto link) never open it, nor do
    // those of a copy a router restored and the library hasn't removed yet.
    if (target.closest('[data-mailtoui-built="modal"]') !== null) {
        return;
    }

    // Another handler (a router, analytics) already took this click.
    if (event.defaultPrevented || target.closest('.' + currentOptions.linkClass) === null) {
        return;
    }

    const link = target.closest('a');
    // The class may sit on a wrapper whose other links aren't mail links.
    if (link === null || link.protocol !== 'mailto:') {
        return;
    }

    cleanUpAfterRouter();
    onMailtoLinkClick(event, link);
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
