// Builds, fills, opens, and closes the modal, embeds its styles, and copies the address.
import modalMarkup from './modal.html?raw';
import css from './styles.css?inline';
import { buildComposeUrls, emailApps } from './email-apps.js';

/*
 * Module state. Nothing outside this module writes it, and run() is the only way in.
 */

/** The modal in the page and the options it was built with: { options, modal, copyStatus }. */
let activeBuild = null;

/** The style tag the library embedded, or null when the site ships its own. */
let builtStyleTag = null;

/** Set by open, cleared by close and the router check. Read it through isModalOpen(). */
let modalOpenFlag = false;

/** Where the page was scrolled and what had focus when the modal opened. */
let savedScrollPosition = 0;
let savedFocusElement = null;

/** The address of the link the modal was last hydrated for, which copy writes. */
let emailAddress = '';

/** The pending restore of the copy button after a copy. */
let copyRestoreTimer = null;

/** The modal markup, parsed on first use so importing never touches the document. */
let modalMarkupTemplate = null;

const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Every email app's element, by the elementName in its id (never the app's own id, which is camelCase), shared by the click routing and the markup. */
const emailAppSelector = emailApps.map((emailApp) => '#mailtoui-' + emailApp.elementName).join(', ');

/*
 * The icons the old markup shows until the 2.0 modal replaces it. An SVG loaded as an image
 * needs its xmlns to render, and currentColor inside one resolves to black, which the mask
 * only uses for its shape.
 */
const worldSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g class="nc-icon-wrapper" stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" fill="currentColor" stroke="currentColor"><path data-cap="butt" data-color="color-2" fill="none" stroke-miterlimit="10" d="M5.704,2.979 c0.694,0.513,1.257,1.164,1.767,2.02C7.917,5.746,8.908,7.826,8,9c-1.027,1.328-4,1.776-4,3c0,0.921,1.304,1.972,2,3 c1.047,1.546,0.571,3.044,0,4c-0.296,0.496-0.769,0.92-1.293,1.234" stroke-linecap="butt"/> <path data-cap="butt" data-color="color-2" fill="none" stroke-miterlimit="10" d="M20.668,5.227 C18.509,6.262,15.542,6.961,15,7c-1.045,0.075-1.2-0.784-2-2c-0.6-0.912-2-2.053-2-3c0-0.371,0.036-0.672,0.131-0.966" stroke-linecap="butt"/> <circle fill="none" stroke="currentColor" stroke-miterlimit="10" cx="12" cy="12" r="11"/> <path data-cap="butt" data-color="color-2" fill="none" stroke-miterlimit="10" d="M19.014,12.903 C19.056,15.987,15.042,19.833,13,19c-1.79-0.73-0.527-2.138-0.986-6.097c-0.191-1.646,1.567-3,3.5-3S18.992,11.247,19.014,12.903z" stroke-linecap="butt"/></g></svg>`;
const uiSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g class="nc-icon-wrapper" stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" fill="currentColor" stroke="currentColor"><line data-color="color-2" fill="none" stroke-miterlimit="10" x1="5" y1="6" x2="6" y2="6"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="10" y1="6" x2="11" y2="6"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="15" y1="6" x2="19" y2="6"/> <line fill="none" stroke="currentColor" stroke-miterlimit="10" x1="1" y1="10" x2="23" y2="10"/> <rect x="1" y="2" fill="none" stroke="currentColor" stroke-miterlimit="10" width="22" height="20"/></g></svg>`;
const clipboardSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g class="nc-icon-wrapper" stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" stroke="currentColor"><polyline fill="none" stroke="currentColor" stroke-miterlimit="10" points="20,4 22,4 22,23 2,23 2,4 4,4 "/> <path fill="none" stroke="currentColor" stroke-miterlimit="10" d="M14,3c0-1.105-0.895-2-2-2 s-2,0.895-2,2H7v4h10V3H14z"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="7" y1="11" x2="17" y2="11"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="7" y1="15" x2="17" y2="15"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="7" y1="19" x2="11" y2="19"/></g></svg>`;

const svgDataUri = (svg) => 'data:image/svg+xml,' + encodeURIComponent(svg);

/**
 * Wrap a URL as a quoted CSS url(), escaping the characters that could end the string early.
 *
 * @param  {String} url     The URL to wrap.
 * @return {String}         The CSS url() value.
 */
export function cssUrl(url) {
    return 'url("' + url.replaceAll('\\', '\\\\').replaceAll('"', '\\"') + '")';
}

/**
 * The icon the old markup shows for an email app.
 */
function findEmailAppIconUrl(emailApp) {
    switch (emailApp.kind) {
        case 'web':
            return svgDataUri(worldSvg);
        case 'device':
            return svgDataUri(uiSvg);
        default:
            throw new Error(`MailtoUI: unknown email app kind "${emailApp.kind}".`);
    }
}

/**
 * Embed the styles at the top of head, as 1.x did, so a site's overrides at equal
 * specificity win. Embedded at run(), not at the first click, so the page never shows the
 * modal unstyled.
 */
export function embedStyleTag() {
    // An unchanged re-run keeps the same node, so an open modal's animation never restarts.
    if (builtStyleTag !== null && builtStyleTag.isConnected) {
        return;
    }

    for (const styleTag of document.querySelectorAll('[data-mailtoui-built="styles"]')) {
        styleTag.remove();
    }
    builtStyleTag = null;

    // An unmarked element with this id is the site's own stylesheet, so none is embedded.
    if (document.getElementById('mailtoui-styles') !== null) {
        return;
    }

    const styleTag = document.createElement('style');
    styleTag.id = 'mailtoui-styles';
    styleTag.setAttribute('data-mailtoui-built', 'styles');
    styleTag.textContent = css;
    document.head.prepend(styleTag);
    builtStyleTag = styleTag;
}

/**
 * The one predicate for "the modal is open": a modal a router removed never counts.
 *
 * @return {Boolean}    True while the modal is open and in the page.
 */
export function isModalOpen() {
    return modalOpenFlag && activeBuild !== null && activeBuild.modal.isConnected;
}

/**
 * Check whether an element is part of the modal, which holds no mailto link to open.
 *
 * @param  {Element}    element     The element to check.
 * @return {Boolean}                True when the modal contains it.
 */
export function isInsideModal(element) {
    return activeBuild !== null && activeBuild.modal.contains(element);
}

/**
 * Clean up after a router that swapped or restored the page (Turbo, Astro view
 * transitions, htmx boost) without the library knowing. Stateless, so it holds whatever
 * the router did; the next link click rebuilds.
 */
export function removeRouterLeftovers() {
    for (const builtElement of document.querySelectorAll('[data-mailtoui-built]')) {
        if (builtElement !== activeBuild?.modal && builtElement !== builtStyleTag) {
            builtElement.remove();
        }
    }

    if (builtStyleTag !== null && !builtStyleTag.isConnected) {
        embedStyleTag();
    }

    // The modal's connection decides, not the class: a router that replaces body and
    // strips html's attributes would otherwise leave the flag set.
    if (activeBuild !== null && !isModalOpen()) {
        modalOpenFlag = false;
        if (
            document.documentElement.classList.contains('mailtoui-no-scroll') ||
            document.body.classList.contains('mailtoui-no-scroll')
        ) {
            releaseScrollLock();
        }
    }
}

/**
 * Act on a click inside the modal: the overlay and the close button close it, an email
 * app opens, and the copy button copies.
 *
 * @param {MouseEvent}  event   The click.
 * @param {Element}     target  The clicked element, inside the modal.
 */
export function onModalClick(event, target) {
    const { modal, options } = activeBuild;
    const findInModal = (selector) => {
        const match = target.closest(selector);
        return match !== null && modal.contains(match) ? match : null;
    };

    if (target === modal || findInModal('#mailtoui-modal-close') !== null) {
        event.preventDefault();
        closeModal();
        return;
    }

    const emailAppLink = findInModal(emailAppSelector);
    if (emailAppLink !== null) {
        // The browser follows the link itself: no preventDefault and no window.open,
        // which together opened two tabs (issue #12).
        dispatchMailtouiEvent(emailAppLink, 'mailtoui:compose');
        if (options.closeOnSelect) {
            closeModal();
        }
        return;
    }

    const copyButton = findInModal('#mailtoui-button-copy');
    if (copyButton !== null) {
        // Never submits a form the site wrapped around the modal.
        event.preventDefault();
        copyEmailAddress(
            copyButton,
            modal.querySelector('#mailtoui-button-text-copy'),
            modal.querySelector('#mailtoui-email-address')
        );
    }
}

/**
 * Get the modal ready for a mailto link: rebuild it when the options changed since it was
 * built, then fill it with the link's data. An open modal built with the current options
 * is updated in place, for a link above the overlay (a fixed header).
 *
 * @param {HTMLAnchorElement}   link            The clicked mailto link.
 * @param {Object}              mailtoFields    The fields parseMailtoLink() returned for it.
 * @param {Object}              options         The current options.
 */
export function prepareModalForLink(link, mailtoFields, options) {
    const buildIsCurrent = activeBuild !== null && activeBuild.options === options && activeBuild.modal.isConnected;

    if (!buildIsCurrent) {
        // An ordinary close, so no rebuild tears down an open modal.
        if (isModalOpen()) {
            closeModal();
        }
        buildModal(options);
    }

    hydrateModal(link, mailtoFields);
}

/**
 * Build the modal for the given options, replacing any earlier build.
 */
function buildModal(options) {
    // The previous build, or a router's cached clone of it.
    for (const builtModal of document.querySelectorAll('[data-mailtoui-built="modal"]')) {
        builtModal.remove();
    }

    const modal = createModal(options);
    document.body.prepend(modal);

    // navigator.clipboard only exists in a secure context.
    if (!window.isSecureContext) {
        modal.querySelector('#mailtoui-button-copy').remove();
        modal.querySelector('#mailtoui-email-address').classList.add('mailtoui-email-address-no-copy');
    }

    activeBuild = { options, modal, copyStatus: addCopyStatus(modal) };
}

/**
 * The live region that tells screen readers a copy worked: the button's own text changes
 * too, but a focused button's new text isn't announced, and marking it live would announce
 * the restored text as well. Placed next to the copy button so it's inside the dialog, since
 * aria-modal lets screen readers ignore whatever is outside it. Hidden by its own inline
 * styles, so a site that ships an older copy of the stylesheet never shows it.
 *
 * @param  {Element}        modal   The modal just built.
 * @return {Element|null}           The live region, or null when there is no copy button.
 */
function addCopyStatus(modal) {
    const copyButton = modal.querySelector('#mailtoui-button-copy');
    if (copyButton === null) {
        return null;
    }

    const copyStatus = document.createElement('span');
    copyStatus.id = 'mailtoui-copy-status';
    copyStatus.setAttribute('role', 'status');
    // Through element.style, which a CSP without 'unsafe-inline' still allows.
    Object.assign(copyStatus.style, {
        position: 'absolute',
        width: '1px',
        height: '1px',
        margin: '-1px',
        padding: '0',
        overflow: 'hidden',
        clip: 'rect(0, 0, 0, 0)',
        whiteSpace: 'nowrap',
        border: '0'
    });
    copyButton.after(copyStatus);

    return copyStatus;
}

/**
 * Build the modal from the markup, with the email apps' icons and the options' texts.
 */
function createModal(options) {
    const { texts } = options;

    if (modalMarkupTemplate === null) {
        modalMarkupTemplate = document.createElement('template');
        modalMarkupTemplate.innerHTML = modalMarkup;
    }

    // The cached template stays unfilled, so each build starts from it.
    const markup = modalMarkupTemplate.content.cloneNode(true);

    markup.getElementById('mailtoui-modal-title').textContent = texts.title;
    markup.getElementById('mailtoui-modal-close').setAttribute('aria-label', texts.close);
    for (const emailApp of emailApps) {
        markup.getElementById(`mailtoui-${emailApp.elementName}-text`).textContent = texts[emailApp.textKey];
        setButtonIcon(markup.getElementById(`mailtoui-${emailApp.elementName}-icon`), findEmailAppIconUrl(emailApp));
    }
    markup.getElementById('mailtoui-button-text-copy').textContent = texts.copy;
    setButtonIcon(markup.getElementById('mailtoui-button-icon-copy'), svgDataUri(clipboardSvg));

    const modal = document.createElement('div');
    modal.id = 'mailtoui-modal';
    modal.className = 'mailtoui-modal';
    modal.setAttribute('data-mailtoui-built', 'modal');
    // Through element.style, which a CSP without 'unsafe-inline' still allows.
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    modal.append(markup);

    return modal;
}

/**
 * Show an icon as a mask over the text color. The image is the only inline value; the
 * rest of the mask lives in the stylesheet.
 */
function setButtonIcon(iconSpan, iconUrl) {
    iconSpan.classList.add('mailtoui-button-icon-mask');
    iconSpan.style.setProperty('--mailtoui-button-icon-image', cssUrl(iconUrl));
}

/**
 * Fill the modal with the clicked link's data. Only per-link data: icons and texts are
 * set once at build.
 */
function hydrateModal(link, mailtoFields) {
    const { modal, options } = activeBuild;
    const composeUrls = buildComposeUrls(mailtoFields, options.outlookAccount);

    for (const emailApp of emailApps) {
        const emailAppLink = modal.querySelector('#mailtoui-' + emailApp.elementName);
        switch (emailApp.kind) {
            case 'web':
                emailAppLink.href = composeUrls[emailApp.id];
                emailAppLink.target = '_blank';
                emailAppLink.rel = 'noopener';
                break;
            case 'device':
                // The link itself, unchanged, so the device's email app gets every field it carried.
                emailAppLink.href = link.href;
                emailAppLink.removeAttribute('target');
                emailAppLink.removeAttribute('rel');
                break;
            default:
                throw new Error(`MailtoUI: unknown email app kind "${emailApp.kind}".`);
        }
    }

    emailAddress = mailtoFields.emailAddress;
    // textContent: the address comes from the page's link and may contain markup.
    modal.querySelector('#mailtoui-email-address').textContent = emailAddress;
    modal.querySelector('#mailtoui-copy').classList.toggle('mailtoui-is-hidden', emailAddress === '');
}

/**
 * Open the hydrated modal.
 */
export function openModal() {
    const { modal } = activeBuild;

    savedFocusElement = document.activeElement;
    // The no-scroll class fixes body in place, which would jump the page to the top.
    savedScrollPosition = window.scrollY;
    document.body.style.setProperty('top', -savedScrollPosition + 'px');
    modal.style.display = 'block';
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('mailtoui-no-scroll');
    document.body.classList.add('mailtoui-no-scroll');
    modalOpenFlag = true;
    modal.querySelector('#mailtoui-' + emailApps[0].elementName).focus();
    dispatchMailtouiEvent(modal, 'mailtoui:open');
}

/**
 * Close the modal and give the page back its scroll position and focus.
 */
export function closeModal() {
    const { modal } = activeBuild;

    if (savedFocusElement !== null && document.contains(savedFocusElement)) {
        savedFocusElement.focus({ preventScroll: true });
    }
    // Chrome refuses aria-hidden on an ancestor of the focused element, and Safari
    // doesn't focus a clicked link, so focus can still be on an email app here.
    if (modal.contains(document.activeElement)) {
        document.activeElement.blur();
    }

    modal.setAttribute('aria-hidden', 'true');
    modal.style.display = 'none';
    releaseScrollLock();
    // Instant, so a page with scroll-behavior: smooth never scrolls visibly.
    window.scrollTo({ top: savedScrollPosition, behavior: 'instant' });
    modalOpenFlag = false;
    dispatchMailtouiEvent(modal, 'mailtoui:close');
}

/**
 * Let the page scroll again. Shared by close and the router check.
 */
function releaseScrollLock() {
    document.documentElement.classList.remove('mailtoui-no-scroll');
    document.body.classList.remove('mailtoui-no-scroll');
    document.body.style.removeProperty('top');
}

/**
 * Keep focus inside the open modal, which is an aria-modal dialog.
 *
 * @param {KeyboardEvent}   event   The Tab key press.
 */
export function trapTabWithinModal(event) {
    const { modal } = activeBuild;
    // Built each time, without hidden elements, so a hidden copy button is never a stop.
    const focusableElements = [...modal.querySelectorAll(focusableSelector)].filter(
        (element) => element.closest('.mailtoui-is-hidden') === null
    );

    if (focusableElements.length === 0) {
        return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    const focusedIndex = focusableElements.indexOf(document.activeElement);

    // Focus outside the list (body, after a click on plain text) goes to an end.
    if (event.shiftKey && focusedIndex <= 0) {
        event.preventDefault();
        lastElement.focus();
    } else if (!event.shiftKey && (focusedIndex === -1 || focusedIndex === focusableElements.length - 1)) {
        event.preventDefault();
        firstElement.focus();
    }
}

/**
 * Copy the address to the clipboard, then show the copied state for 600 ms. Everything
 * the restore needs is captured now, so a later rebuild can't change what it restores.
 * When the browser refuses the write (NotAllowedError: a cross-origin iframe without
 * clipboard-write, or a denied permission), the address is selected, if its modal is still
 * open, so copying it by hand is one keystroke; any other error still rejects.
 *
 * @param  {Element}    button          The copy button.
 * @param  {Element}    textSpan        The copy button's text span.
 * @param  {Element}    emailElement    The element showing the address.
 * @return {Promise}                    Resolves once the copied state shows or the address is selected.
 */
export function copyEmailAddress(button, textSpan, emailElement) {
    const restoredText = activeBuild.options.texts.copy;
    const copiedText = activeBuild.options.texts.copied;
    const copyStatus = activeBuild.copyStatus;

    function onCopyResolved() {
        if (emailElement.isConnected) {
            dispatchMailtouiEvent(emailElement, 'mailtoui:copy');
        }
        if (!button.isConnected) {
            return;
        }

        // Cleared only here, so a second copy that rejects never cancels this restore.
        clearTimeout(copyRestoreTimer);
        textSpan.textContent = copiedText;
        button.classList.add('mailtoui-button-copy-clicked');
        if (copyStatus !== null) {
            copyStatus.textContent = copiedText;
        }
        copyRestoreTimer = setTimeout(() => restoreCopyButton(button, textSpan, restoredText, copyStatus), 600);
    }

    function onCopyRefused(error) {
        if (error?.name !== 'NotAllowedError') {
            throw error;
        }
        // Selecting in a closed modal would replace whatever the user selected since.
        if (emailElement.isConnected && isModalOpen()) {
            window.getSelection().selectAllChildren(emailElement);
        }
    }

    return navigator.clipboard.writeText(emailAddress).then(onCopyResolved, onCopyRefused);
}

function restoreCopyButton(button, textSpan, text, copyStatus) {
    textSpan.textContent = text;
    button.classList.remove('mailtoui-button-copy-clicked');
    // Emptied, so the next copy's message is a change a screen reader announces again.
    if (copyStatus !== null) {
        copyStatus.textContent = '';
    }
}

/**
 * Fire a MailtoUI event that bubbles, so listeners on document receive it.
 */
function dispatchMailtouiEvent(element, eventName) {
    element.dispatchEvent(new Event(eventName, { bubbles: true }));
}
