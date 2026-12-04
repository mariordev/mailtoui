// Listens on the document for mailto link clicks and the modal's keys, and routes each one.
import { parseMailtoLink } from './mailto-link.js';
import {
    closeModal,
    embedStyleTag,
    isInsideModal,
    isModalOpen,
    onModalClick,
    openModal,
    prepareModalForLink,
    removeRouterLeftovers,
    trapTabWithinModal
} from './modal.js';

/** The options the latest run() resolved. */
let currentOptions = null;

let documentListenersAttached = false;

/**
 * Apply a run()'s resolved options: store them, embed the styles, and attach the document
 * listeners once.
 *
 * @param {Object}  resolvedOptions     The options resolveOptions() returned.
 */
export function applyRunOptions(resolvedOptions) {
    currentOptions = resolvedOptions;
    embedStyleTag();

    if (!documentListenersAttached) {
        // Capture phase, so a router's or site's handler that stops propagation can't
        // swallow a mailto click or Esc.
        document.addEventListener('click', onDocumentClick, true);
        document.addEventListener('keydown', onDocumentKeydown, true);
        documentListenersAttached = true;
    }
}

/**
 * The one click listener: the modal's own controls first, then mailto links.
 *
 * @param {MouseEvent}  event   The click.
 */
function onDocumentClick(event) {
    removeRouterLeftovers();

    // A click dispatched on the document itself has no closest().
    if (!(event.target instanceof Element)) {
        return;
    }

    const target = event.target;

    if (isInsideModal(target)) {
        onModalClick(event, target);
        // Nothing inside the modal is a mailto link to open, even when linkClass sits on
        // an element around it.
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

    onMailtoLinkClick(event, link);
}

/**
 * Open the modal for a mailto link. Everything that can throw (parsing) runs before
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

    if (!isModalOpen()) {
        openModal();
    }
}

/**
 * Esc closes the modal and Tab stays inside it, only while it's open.
 *
 * @param {KeyboardEvent}   event   The key press.
 */
function onDocumentKeydown(event) {
    removeRouterLeftovers();

    if (!isModalOpen()) {
        return;
    }

    if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
    } else if (event.key === 'Tab') {
        trapTabWithinModal(event);
    }
}
