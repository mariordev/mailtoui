import modalMarkup from './modal.html?raw';
import css from './styles.css?inline';
import { buildComposeUrls } from './compose-urls.js';
import { isMobileDevice } from './device.js';
import { parseMailtoLink } from './mailto-link.js';
import { cssUrl, prefix, resolveOptions } from './options.js';

/*
 * Module state. Nothing outside this module writes it, and run() is the only way in.
 */

/** The options the latest run() resolved. */
let currentOptions = null;

/** The modal in the page and the options it was built with: { options, modal, initialButtonTextCopy, copyStatus }. */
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

let documentListenersAttached = false;

/** The modal markup, parsed on first use so importing never touches the document. */
let modalMarkupTemplate = null;

const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Required in a custom template: every element the library reads or acts on.
const requiredTemplateIdSuffixes = [
    '-button-1',
    '-button-2',
    '-button-3',
    '-button-4',
    '-email-address',
    '-copy',
    '-button-copy',
    '-button-text-copy',
    '-modal-close'
];

// A custom template keeps its own icons and texts, so these options can't apply to it.
const templateOptionNames = [
    'title',
    'buttonText1',
    'buttonText2',
    'buttonText3',
    'buttonText4',
    'buttonIcon1',
    'buttonIcon2',
    'buttonIcon3',
    'buttonIcon4',
    'buttonIconCopy',
    'buttonTextCopy'
];

/**
 * Apply a run()'s resolved options: store them, embed the styles, and attach the document
 * listeners once. Throws before changing anything.
 *
 * @param {Object}  resolvedOptions     The options resolveOptions() returned.
 */
export function applyRunOptions(resolvedOptions) {
    // Removing the open modal's styles would leave it unstyled over a page that scrolls.
    if (isModalOpen() && resolvedOptions.linkClass !== activeBuild.options.linkClass) {
        throw new Error('MailtoUI: close the modal before calling run() with another linkClass.');
    }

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
 * Embed the styles for the current linkClass, at the top of head as 1.x did, so a site's
 * overrides at equal specificity win. The styles are embedded at run(), not at the first
 * click, because their display: none is what hides a custom template already in the page.
 */
function embedStyleTag() {
    const linkClass = currentOptions.linkClass;
    const prefixedCss = prefixCss(css, linkClass);

    // An unchanged re-run keeps the same node, so an open modal's animation never restarts.
    if (builtStyleTag !== null && builtStyleTag.isConnected && builtStyleTag.textContent === prefixedCss) {
        return;
    }

    for (const styleTag of document.querySelectorAll('[data-mailtoui-built="styles"]')) {
        styleTag.remove();
    }
    builtStyleTag = null;

    // An unmarked element with this id is the site's own stylesheet, so none is embedded.
    if (document.getElementById(prefix(linkClass, '-styles')) !== null) {
        return;
    }

    const styleTag = document.createElement('style');
    styleTag.id = prefix(linkClass, '-styles');
    styleTag.setAttribute('data-mailtoui-built', 'styles');
    styleTag.textContent = prefixedCss;
    document.head.prepend(styleTag);
    builtStyleTag = styleTag;
}

/**
 * Rename the CSS selectors and keyframes for linkClass. Custom property names stay
 * --mailtoui-*, so the theming API doesn't change with linkClass.
 */
function prefixCss(cssText, linkClass) {
    return cssText
        .replace(/\.mailtoui-/g, '.' + prefix(linkClass, '-'))
        .replace(/#mailtoui-/g, '#' + prefix(linkClass, '-'))
        .replace(/\bmailtoui-appear\b/g, prefix(linkClass, '-appear'));
}

/**
 * The one predicate for "the modal is open": a modal a router removed never counts.
 */
function isModalOpen() {
    return modalOpenFlag && activeBuild !== null && activeBuild.modal.isConnected;
}

/**
 * Clean up after a router that swapped or restored the page (Turbo, Astro view
 * transitions, htmx boost) without the library knowing. Stateless, so it holds whatever
 * the router did; the next link click rebuilds.
 */
function removeRouterLeftovers() {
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
        const noScrollClassName = prefix(activeBuild.options.linkClass, '-no-scroll');
        if (
            document.documentElement.classList.contains(noScrollClassName) ||
            document.body.classList.contains(noScrollClassName)
        ) {
            releaseScrollLock();
        }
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

    if (activeBuild !== null && activeBuild.modal.contains(target)) {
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
 * Dispatch a click inside the modal by the required ids, so a custom template only has
 * to carry the ids.
 */
function onModalClick(event, target) {
    const { modal, options } = activeBuild;
    const idSelector = (suffix) => '#' + prefix(options.linkClass, suffix);
    const findInModal = (selector) => {
        const match = target.closest(selector);
        return match !== null && modal.contains(match) ? match : null;
    };

    if (target === modal || findInModal(idSelector('-modal-close')) !== null) {
        event.preventDefault();
        closeModal();
        return;
    }

    const client = findInModal(['-button-1', '-button-2', '-button-3', '-button-4'].map(idSelector).join(', '));
    if (client !== null) {
        // The browser follows the link itself: no preventDefault and no window.open,
        // which together opened two tabs (issue #12).
        dispatchMailtouiEvent(client, 'mailtoui:compose');
        if (options.autoClose) {
            closeModal();
        }
        return;
    }

    const copyButton = findInModal(idSelector('-button-copy'));
    if (copyButton !== null) {
        // Never submits a form around a custom template.
        event.preventDefault();
        copyEmailAddress(
            copyButton,
            modal.querySelector(idSelector('-button-text-copy')),
            modal.querySelector(idSelector('-email-address'))
        );
    }
}

/**
 * Open the modal for a mailto link. Everything that can throw (parsing, the template
 * check) runs before preventDefault, so an error is loud and the native mailto still runs.
 */
function onMailtoLinkClick(event, link) {
    if (currentOptions.disableOnMobile && isMobileDevice()) {
        return;
    }

    const mailtoFields = parseMailtoLink(link.href);
    const buildIsCurrent = activeBuild !== null && activeBuild.options === currentOptions && activeBuild.modal.isConnected;

    // A link above the overlay (a fixed header) updates the open modal in place.
    if (isModalOpen() && buildIsCurrent) {
        hydrateModal(link, mailtoFields);
        event.preventDefault();
        return;
    }

    if (!buildIsCurrent) {
        // An ordinary close, so no rebuild tears down an open modal.
        if (isModalOpen()) {
            closeModal();
        }
        const options = currentOptions;
        const customTemplate = findCheckedCustomTemplate(options);
        buildModal(options, customTemplate);
    }

    hydrateModal(link, mailtoFields);
    event.preventDefault();
    openModal();
}

/**
 * Find the site's custom modal template, if any, and check it carries everything the
 * library reads. Changes nothing, so a throw leaves the page as it was.
 *
 * @param  {Object} options     The options the modal will be built with.
 * @return {Element|null}       The template, or null when the site has none.
 */
export function findCheckedCustomTemplate(options) {
    const linkClass = options.linkClass;
    const modalName = prefix(linkClass, '-modal');
    // Never getElementById, which would find the built modal first.
    const template = document.querySelector(`#${modalName}:not([data-mailtoui-built])`);

    if (template === null) {
        if (document.querySelector(`.${modalName}:not([data-mailtoui-built])`) !== null) {
            throw new Error(
                `MailtoUI: an element has the class "${modalName}" but not the id; a custom modal template needs both.`
            );
        }
        return null;
    }

    for (const suffix of requiredTemplateIdSuffixes) {
        if (template.querySelector('#' + prefix(linkClass, suffix)) === null) {
            throw new Error(
                `MailtoUI: the custom modal template has no element with the id "${prefix(linkClass, suffix)}".`
            );
        }
    }

    for (const suffix of ['-button-1', '-button-2', '-button-3', '-button-4']) {
        if (!(template.querySelector('#' + prefix(linkClass, suffix)) instanceof HTMLAnchorElement)) {
            throw new Error(`MailtoUI: "${prefix(linkClass, suffix)}" in the custom modal template must be an <a> element.`);
        }
    }

    if (!(template.querySelector('#' + prefix(linkClass, '-button-copy')) instanceof HTMLButtonElement)) {
        throw new Error(
            `MailtoUI: "${prefix(linkClass, '-button-copy')}" in the custom modal template must be a <button> element.`
        );
    }

    const defaultOptions = resolveOptions(undefined);
    for (const name of templateOptionNames) {
        if (options[name] !== defaultOptions[name]) {
            throw new Error(
                `MailtoUI: the "${name}" option doesn't apply to a custom modal template, which shows its own icons and texts. Remove the option.`
            );
        }
    }

    return template;
}

/**
 * Build the modal for the given options, or adopt the custom template. The only place
 * that decides which modal is in use.
 *
 * @param {Object}          options         The options to build with.
 * @param {Element|null}    customTemplate  What findCheckedCustomTemplate() returned.
 */
export function buildModal(options, customTemplate) {
    const linkClass = options.linkClass;

    // The previous build, or a router's cached clone of it.
    for (const builtModal of document.querySelectorAll('[data-mailtoui-built="modal"]')) {
        builtModal.remove();
    }

    let modal;
    if (customTemplate !== null) {
        modal = customTemplate;
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
    } else {
        modal = createLibraryModal(options);
        document.body.prepend(modal);
    }

    // navigator.clipboard only exists in a secure context.
    if (!window.isSecureContext) {
        const copyButton = modal.querySelector('#' + prefix(linkClass, '-button-copy'));
        if (customTemplate !== null) {
            copyButton.classList.add(prefix(linkClass, '-is-hidden'));
        } else {
            copyButton.remove();
        }
        modal
            .querySelector('#' + prefix(linkClass, '-email-address'))
            .classList.add(prefix(linkClass, '-email-address-no-copy'));
    }

    let initialButtonTextCopy;
    if (customTemplate !== null && activeBuild !== null && customTemplate === activeBuild.modal) {
        // The same node as last time, whose span may read "Copied!" right now.
        initialButtonTextCopy = activeBuild.initialButtonTextCopy;
    } else if (modal.querySelector('#' + prefix(linkClass, '-button-copy')) === null) {
        initialButtonTextCopy = null;
    } else {
        initialButtonTextCopy = modal.querySelector('#' + prefix(linkClass, '-button-text-copy')).textContent;
    }

    activeBuild = { options, modal, initialButtonTextCopy, copyStatus: findOrAddCopyStatus(modal, linkClass) };
}

/**
 * The live region that tells screen readers a copy worked: the button's own text changes
 * too, but a focused button's new text isn't announced, and marking it live would announce
 * the restored text as well. Placed next to the copy button so it's inside the dialog, since
 * aria-modal lets screen readers ignore whatever is outside it, and that works in a custom
 * template too. Hidden by its own inline styles, so a site that ships an older copy of the
 * stylesheet never shows it.
 *
 * @param  {Element}        modal       The modal in use.
 * @param  {String}         linkClass   The class that marks the links.
 * @return {Element|null}               The live region, or null when there is no copy button.
 */
function findOrAddCopyStatus(modal, linkClass) {
    const copyButton = modal.querySelector('#' + prefix(linkClass, '-button-copy'));
    if (copyButton === null || !window.isSecureContext) {
        return null;
    }

    // A custom template is the same node on every build, so it may have one already.
    const existingStatus = modal.querySelector('#' + prefix(linkClass, '-copy-status'));
    if (existingStatus !== null) {
        existingStatus.textContent = '';
        return existingStatus;
    }

    const copyStatus = document.createElement('span');
    copyStatus.id = prefix(linkClass, '-copy-status');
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
 * Build the library's own modal from the markup, with the options' icons and texts.
 */
function createLibraryModal(options) {
    const linkClass = options.linkClass;

    if (modalMarkupTemplate === null) {
        modalMarkupTemplate = document.createElement('template');
        modalMarkupTemplate.innerHTML = modalMarkup;
    }

    // The cached template stays unprefixed and unfilled, so each build starts from it.
    const markup = modalMarkupTemplate.content.cloneNode(true);
    prefixAttributes(markup, linkClass);

    const findById = (suffix) => markup.getElementById(prefix(linkClass, suffix));
    findById('-modal-title').textContent = options.title;
    for (const buttonNumber of [1, 2, 3, 4]) {
        findById('-button-text-' + buttonNumber).textContent = options['buttonText' + buttonNumber];
        setButtonIcon(findById('-button-icon-' + buttonNumber), options['buttonIcon' + buttonNumber], linkClass);
    }
    findById('-button-text-copy').textContent = options.buttonTextCopy;
    setButtonIcon(findById('-button-icon-copy'), options.buttonIconCopy, linkClass);

    const modal = document.createElement('div');
    modal.id = prefix(linkClass, '-modal');
    modal.className = prefix(linkClass, '-modal');
    modal.setAttribute('data-mailtoui-built', 'modal');
    // Through element.style, which a CSP without 'unsafe-inline' still allows.
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    modal.append(markup);

    return modal;
}

/**
 * Replace the `mailtoui-` prefix of every whitespace-separated token in every attribute
 * value. Tokens, unlike substrings, never touch URLs.
 */
function prefixAttributes(fragment, linkClass) {
    for (const element of fragment.querySelectorAll('*')) {
        for (const attribute of element.attributes) {
            attribute.value = attribute.value
                .split(/(\s+)/)
                .map((token) => (token.startsWith('mailtoui-') ? prefix(linkClass, token.slice('mailtoui'.length)) : token))
                .join('');
        }
    }
}

/**
 * Show an icon as a mask over the text color. The image is the only inline value; the
 * rest of the mask lives in the stylesheet.
 */
function setButtonIcon(iconSpan, iconUrl, linkClass) {
    iconSpan.classList.add(prefix(linkClass, '-button-icon-mask'));
    iconSpan.style.setProperty('--mailtoui-button-icon-image', cssUrl(iconUrl));
}

/**
 * Fill the modal with the clicked link's data. Only per-link data: icons and texts are
 * set once at build, so a custom template keeps its own.
 */
function hydrateModal(link, mailtoFields) {
    const { modal, options } = activeBuild;
    const findInModal = (suffix) => modal.querySelector('#' + prefix(options.linkClass, suffix));
    const composeUrls = buildComposeUrls(mailtoFields, options.outlookAccount);

    for (const [buttonNumber, composeUrl] of [
        [1, composeUrls.gmail],
        [2, composeUrls.outlook],
        [3, composeUrls.yahoo]
    ]) {
        const webClientButton = findInModal('-button-' + buttonNumber);
        webClientButton.href = composeUrl;
        webClientButton.target = '_blank';
        webClientButton.rel = 'noopener';
    }

    // The link itself, unchanged, so the default app gets every field it carried.
    const defaultAppButton = findInModal('-button-4');
    defaultAppButton.href = link.href;
    defaultAppButton.removeAttribute('target');
    defaultAppButton.removeAttribute('rel');

    emailAddress = mailtoFields.emailAddress;
    // textContent: the address comes from the page's link and may contain markup.
    findInModal('-email-address').textContent = emailAddress;
    findInModal('-copy').classList.toggle(prefix(options.linkClass, '-is-hidden'), emailAddress === '');
}

/**
 * Open the hydrated modal.
 */
function openModal() {
    const { modal, options } = activeBuild;
    const noScrollClassName = prefix(options.linkClass, '-no-scroll');

    savedFocusElement = document.activeElement;
    // The no-scroll class fixes body in place, which would jump the page to the top.
    savedScrollPosition = window.scrollY;
    document.body.style.setProperty('top', -savedScrollPosition + 'px');
    modal.style.display = 'block';
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add(noScrollClassName);
    document.body.classList.add(noScrollClassName);
    // Set before the event, so a run() with another linkClass in an open handler throws.
    modalOpenFlag = true;
    modal.querySelector('#' + prefix(options.linkClass, '-button-1')).focus();
    dispatchMailtouiEvent(modal, 'mailtoui:open');
}

/**
 * Close the modal and give the page back its scroll position and focus.
 */
function closeModal() {
    const { modal } = activeBuild;

    if (savedFocusElement !== null && document.contains(savedFocusElement)) {
        savedFocusElement.focus({ preventScroll: true });
    }
    // Chrome refuses aria-hidden on an ancestor of the focused element, and Safari
    // doesn't focus a clicked link, so focus can still be on a client button here.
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
    const noScrollClassName = prefix(activeBuild.options.linkClass, '-no-scroll');

    document.documentElement.classList.remove(noScrollClassName);
    document.body.classList.remove(noScrollClassName);
    document.body.style.removeProperty('top');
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

/**
 * Keep focus inside the modal, which is an aria-modal dialog.
 */
function trapTabWithinModal(event) {
    const { modal, options } = activeBuild;
    // Built each time, without hidden elements, so a hidden copy button is never a stop.
    const focusableElements = [...modal.querySelectorAll(focusableSelector)].filter(
        (element) => element.closest('.' + prefix(options.linkClass, '-is-hidden')) === null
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
    const restoredText = activeBuild.initialButtonTextCopy;
    const copiedText = activeBuild.options.buttonTextCopyAction;
    const clickedClassName = prefix(activeBuild.options.linkClass, '-button-copy-clicked');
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
        button.classList.add(clickedClassName);
        if (copyStatus !== null) {
            copyStatus.textContent = copiedText;
        }
        copyRestoreTimer = setTimeout(
            () => restoreCopyButton(button, textSpan, restoredText, clickedClassName, copyStatus),
            600
        );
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

function restoreCopyButton(button, textSpan, text, clickedClassName, copyStatus) {
    textSpan.textContent = text;
    button.classList.remove(clickedClassName);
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
