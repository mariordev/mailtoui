import modalMarkup from './modal.html?raw';
import css from './styles.css?inline';
import { buildComposeUrls } from './compose-urls.js';
import { isMobileDevice } from './device.js';
import { parseMailtoLink } from './mailto-link.js';
import { options, prefix } from './options.js';

/**
 * The active MailtoUI modal.
 * @type {Element}
 */
let modal = null;

/**
 * The modal markup, parsed once on first use so importing never touches the document.
 * @type {HTMLTemplateElement}
 */
let modalMarkupTemplate = null;

/**
 * List of focusable elements within modal.
 * @type {String}
 */
const focusable = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * The last document element to have focus before the modal was opened.
 * Focus is to be set back on this element after the modal is closed.
 * @type {Element}
 */
let lastDocElementFocused = null;

/**
 * Keep track of the page's scroll position.
 * @type {Number}
 */
let scrollPosition = 0;

/**
 * Keep track of the page's original scroll behavior.
 * @type {String}
 */
let scrollBehavior = 'auto';

/**
 * Build a style tag with default styling to be embedded on the page.
 *
 * @return {Element}    The style tag.
 */
function buildStyleTag() {
    const styleTag = document.createElement('style');
    // Only selectors and the keyframes name; never a URL or a custom property.
    const prefixedCss = css
        .replace(/\.mailtoui-/g, '.' + prefix('-'))
        .replace(/#mailtoui-/g, '#' + prefix('-'))
        .replace(/\bmailtoui-appear\b/g, prefix('-appear'));

    styleTag.setAttribute('id', prefix('-styles'));
    styleTag.setAttribute('type', 'text/css');
    styleTag.appendChild(document.createTextNode(prefixedCss));

    return styleTag;
}

/**
 * Embed style tag on the page.
 */
export function embedStyleTag() {
    if (styleTagExists()) {
        return;
    }

    const firstHeadChild = document.head.firstChild;

    document.head.insertBefore(buildStyleTag(), firstHeadChild);
}

/**
 * Check if style tag has already been embedded on the page.
 *
 * @return {Boolean}    True if style tag is already embedded.
 */
function styleTagExists() {
    if (document.getElementById(prefix('-styles'))) {
        return true;
    }

    return false;
}

/**
 * Replace the `mailtoui-` prefix of every whitespace-separated token in every attribute
 * value. Tokens, unlike substrings, never touch URLs or the texts filled in later.
 *
 * @param {DocumentFragment}    fragment    The modal markup to prefix.
 */
function prefixAttributes(fragment) {
    for (const element of fragment.querySelectorAll('*')) {
        for (const attribute of element.attributes) {
            attribute.value = attribute.value
                .split(/(\s+)/)
                .map((token) => (token.startsWith('mailtoui-') ? prefix(token.slice('mailtoui'.length)) : token))
                .join('');
        }
    }
}

/**
 * Build the modal markup.
 *
 * @return {Element}    The modal.
 */
function buildModal() {
    const modal = document.createElement('div');

    if (modalMarkupTemplate === null) {
        modalMarkupTemplate = document.createElement('template');
        modalMarkupTemplate.innerHTML = modalMarkup;
    }

    // The cached template stays unprefixed and unfilled, so each build starts from it.
    const markup = modalMarkupTemplate.content.cloneNode(true);
    prefixAttributes(markup);

    markup.getElementById(prefix('-modal-title')).innerHTML = options.title;
    for (const n of [1, 2, 3, 4]) {
        markup.getElementById(prefix('-button-icon-' + n)).innerHTML = options['buttonIcon' + n];
        markup.getElementById(prefix('-button-text-' + n)).innerHTML = options['buttonText' + n];
    }
    markup.getElementById(prefix('-button-icon-copy')).innerHTML = options.buttonIconCopy;
    markup.getElementById(prefix('-button-text-copy')).innerHTML = options.buttonTextCopy;

    modal.setAttribute('id', prefix('-modal'));
    modal.setAttribute('class', prefix('-modal'));
    modal.setAttribute('style', 'display: none;');
    modal.setAttribute('aria-hidden', true);
    modal.appendChild(markup);

    return modal;
}

/**
 * Embed modal on the page.
 */
export function embedModal() {
    if (modalExists()) {
        return;
    }

    const modal = buildModal();
    const firstBodyChild = document.body.firstChild;

    document.body.insertBefore(modal, firstBodyChild);
}

/**
 * Check if modal markup has already been embedded on page.
 *
 * @return {Boolean}    True if modal markup ia already embedded.
 */
function modalExists() {
    if (document.getElementById(prefix('-modal'))) {
        return true;
    }

    return false;
}

/**
 * Get modal populated with data from the given link.
 *
 * @param   {Element} link  The link that was clicked.
 * @return  {Element}       The modal associated with the given link.
 */
function getModal(link) {
    hydrateModal(link);

    return document.getElementById(prefix('-modal'));
}

/**
 * Populate current modal with data from the link that was clicked.
 *
 * @param  {Element} link   The link that was clicked.
 */
function hydrateModal(link) {
    const mailtoFields = parseMailtoLink(link.href);
    const composeUrls = buildComposeUrls(mailtoFields);

    document.getElementById(prefix('-button-1')).href = composeUrls.gmail;
    document.getElementById(prefix('-button-2')).href = composeUrls.outlook;
    document.getElementById(prefix('-button-3')).href = composeUrls.yahoo;
    document.getElementById(prefix('-button-4')).href = composeUrls.defaultApp;

    const emailField = document.getElementById(prefix('-email-address'));
    emailField.innerHTML = mailtoFields.emailAddress;

    for (const n of [1, 2, 3, 4]) {
        document.getElementById(prefix('-button-icon-' + n)).innerHTML = options['buttonIcon' + n];
    }
    document.getElementById(prefix('-button-icon-copy')).innerHTML = options.buttonIconCopy;

    toggleHideCopyUi(mailtoFields.emailAddress);
}

/**
 * When the modal is displayed, the "no-scroll" class sets the body's position to fixed. This has the
 * side effect of the page getting scrolled to the top. To counter that, we need to save the scroll
 * position when the modal is displayed, so it can be restored later on when the modal is closed.
 */
function savePageScrollPosition() {
    scrollPosition = window.pageYOffset;
    document.body.style.top = -scrollPosition + 'px';
}

/**
 * When the modal is closed, we need to reset the page scroll position. Needed due to
 * the position:fixed being set by the "no-scroll" class on the body element when
 * the modal is open. Refer to savePageScrollPosition() method for details.
 */
function restorePageScrollPosition() {
    window.scrollTo(0, scrollPosition);
    document.body.style.top = 0;
}

/**
 * Save the page's current scroll behavior AND set it to auto, in case the current
 * scroll behavior is set to smooth. This prevents smooth scrolling from showing
 * when scrollPosition is restored via restorePageScrollPosition() method.
 */
function saveScrollBehavior() {
    scrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
}

/**
 * Restore the original page scroll behavior saved by saveScrollBehavior().
 */
function restoreScrollBehavior() {
    document.documentElement.style.scrollBehavior = scrollBehavior;
}

/**
 * Save the last doc element to have focus before displaying modal,
 * so that we can reset focus to it when the modal is closed.
 */
function saveLastDocElementFocused() {
    lastDocElementFocused = document.activeElement;
}

/**
 * Open modal.
 *
 * @param  {Object} event   The object created by the event.
 */
function openModal(event) {
    if (options.disableOnMobile && isMobileDevice()) {
        return;
    }

    event.preventDefault();

    saveLastDocElementFocused();
    savePageScrollPosition();
    saveScrollBehavior();

    displayModal(event);

    hideModalFromScreenReader(false);
    enablePageScrolling(false);
    modalFocus();
    triggerEvent(modal, 'open');
}

/**
 * Display modal and carry out other tasks needed when modal is open.
 *
 * @param  {Object} event   The object created by the event.
 */
function displayModal(event) {
    const link = getParentElement(event.target, 'a');
    modal = getModal(link);
    modal.style.display = 'block';
}

/**
 * Set focus on the first button in the modal.
 */
function modalFocus() {
    modal.focusableChildren = Array.from(modal.querySelectorAll(focusable));
    modal.focusableChildren[1].focus();
}

/**
 * Close modal.
 *
 * @param  {Object} event   The object created by the event.
 */
function closeModal(event) {
    event.preventDefault();

    hideModal();

    enablePageScrolling(true);
    restorePageScrollPosition();
    restoreScrollBehavior();
    docRefocus();
    triggerEvent(modal, 'close');
}

/**
 * Hide modal.
 */
function hideModal() {
    hideModalFromScreenReader(true);

    if (isDefined(modal)) {
        modal.style.display = 'none';
    }
}

/**
 * Set aria attributes to hide modal from screen readers.
 *
 * @param {Boolean}     hidden  True to hide modal from screen reader. False otherwise.
 */
function hideModalFromScreenReader(hidden) {
    if (isDefined(modal)) {
        modal.setAttribute('aria-hidden', hidden);
    }
}

/**
 * Toggle a css class to enable/disable page scrolling.
 *
 * @param  {Boolean} enabled    True to enable page scrolling. False to disable it.
 */
function enablePageScrolling(enabled) {
    if (enabled) {
        document.body.classList.remove(prefix('-no-scroll'));
        document.documentElement.classList.remove(prefix('-no-scroll'));
    } else {
        document.body.classList.add(prefix('-no-scroll'));
        document.documentElement.classList.add(prefix('-no-scroll'));
    }
}

/**
 * Set focus back on the last element focused on the page.
 */
function docRefocus() {
    lastDocElementFocused.focus();
}

/**
 * Open the given client link element.
 *
 * @param  {Element}    element     The client link that was clicked.
 * @param  {Object}     event       The object created by the event.
 */
function openClient(element, event) {
    let target = '_blank';

    if (isDefaultEmailAppButton(element)) {
        target = '_self';
    }

    window.open(element.href, target);

    triggerEvent(element, 'compose');

    if (options.autoClose) {
        closeModal(event);
    }
}

/**
 * Determine if the given element is the Default Email App button.
 *
 * @param {Element}     element     The element to be checked.
 * @return {Boolean}                True if the given element's id corresponds to button 4.
 */
function isDefaultEmailAppButton(element) {
    return element.id == prefix('-button-4');
}

/**
 * When an anchor tag (<a>) contains other elements, the element returned can vary
 * depending on where you click. We need to search up the DOM tree until we find
 * the parent anchor tag, which is the element that was intended to be clicked.
 *
 * @param   {Element}   element     The element that was clicked.
 * @return  {Element}               The parent anchor tag of the element that was clicked.
 */
function getParentElement(element, parentTag) {
    while (element !== null) {
        if (element.tagName.toUpperCase() == parentTag.toUpperCase()) {
            return element;
        }

        element = element.parentNode;
    }

    return null;
}

/**
 * Fire up an event for the given element.
 *
 * @param  {Element}    element     Trigger event for this element.
 * @param  {String}     eventName   The name of the event to be triggered.
 */
function triggerEvent(element, eventName) {
    const event = new Event(eventName);

    element.dispatchEvent(event);
}

/**
 * Listen for events.
 */
export function listenForEvents() {
    listenForClickOnLink();
    listenForClickOnClient();
    listenForClickOnCopy();
    listenForClickOnClose();
    listenForClickOnWindow();
    listenForKeys();
}

/**
 * Listen for click event on mailto links.
 */
function listenForClickOnLink() {
    const links = document.getElementsByClassName(prefix());

    for (let i = 0; i < links.length; i++) {
        links[i].addEventListener(
            'click',
            function (event) {
                openModal(event);
            },
            false
        );
    }
}

/**
 * Listen for click event on client links.
 */
function listenForClickOnClient() {
    const clients = document.getElementsByClassName(prefix('-button'));

    for (let i = 0; i < clients.length; i++) {
        clients[i].addEventListener(
            'click',
            function (event) {
                event.preventDefault();
                event.stopPropagation();

                const client = getParentElement(event.target, 'a');

                openClient(client, event);
            },
            false
        );
    }
}

/**
 * Listen for click event on Copy button.
 */
function listenForClickOnCopy() {
    const copyButton = document.getElementById(prefix('-button-copy'));

    copyButton.addEventListener(
        'click',
        function (event) {
            copy(event);
        },
        false
    );
}

/**
 * Listen for click event on Close button.
 */
function listenForClickOnClose() {
    const closeButton = document.getElementById(prefix('-modal-close'));

    closeButton.addEventListener(
        'click',
        function (event) {
            closeModal(event);
        },
        false
    );
}

/**
 * Listen for click event on window (to close modal).
 */
function listenForClickOnWindow() {
    window.addEventListener(
        'click',
        function (event) {
            const element = event.target;

            if (element !== null && element.classList.contains(prefix('-modal'))) {
                closeModal(event);
            }
        },
        false
    );
}

/**
 * Listen for keydown events to escape modal or tab within it.
 */
function listenForKeys() {
    document.addEventListener(
        'keydown',
        function (event) {
            escapeModal(event);
            trapTabWithinModal(event);
        },
        false
    );
}

/**
 * Close modal when Esc key is pressed.
 *
 * @param {KeyboardEvent}   event   The event generated by pressing a key.
 */
function escapeModal(event) {
    if (event.keyCode === 27) {
        closeModal(event);
    }
}

/**
 * Should not be able to tab outside the modal. Pressing the tab
 * key moves focus to the next focusable element within modal.
 *
 * @param {KeyboardEvent}   event     The event generated by pressing a key.
 */
function trapTabWithinModal(event) {
    if (event.keyCode === 9 && modal !== null) {
        const currentFocus = document.activeElement;
        const totalFocusable = modal.focusableChildren.length;
        const focusedIndex = modal.focusableChildren.indexOf(currentFocus);

        if (event.shiftKey) {
            if (focusedIndex === 0) {
                event.preventDefault();
                modal.focusableChildren[totalFocusable - 1].focus();
            }
        } else {
            if (focusedIndex == totalFocusable - 1) {
                event.preventDefault();
                modal.focusableChildren[0].focus();
            }
        }
    }
}

/**
 * Show or hide the Copy UI based on email address presence.
 *
 * @param {String} email    The email address to be checked.
 */
function toggleHideCopyUi(email) {
    const copyUi = document.getElementById(prefix('-copy'));

    if (email.length == 0) {
        copyUi.classList.add(getClassHideCopyUi());
    } else {
        copyUi.classList.remove(getClassHideCopyUi());
    }
}

/**
 * Build and return the class name used to hide the Copy UI.
 *
 * @return {String}     The CSS class name needed to hide the Copy UI.
 */
function getClassHideCopyUi() {
    return prefix('-is-hidden');
}

/**
 * Set copy button text to indicate the email address has been copied.
 */
function toggleCopyButton() {
    // Declared here: 1.x assigned undeclared globals, a ReferenceError in strict mode (issue #20).
    const button = document.getElementById(prefix('-button-copy'));
    const buttonText = document.getElementById(prefix('-button-text-copy'));
    buttonText.innerHTML = options.buttonTextCopyAction;
    button.classList.add(prefix('-button-copy-clicked'));

    setTimeout(function () {
        buttonText.innerHTML = options.buttonTextCopy;
        button.classList.remove(prefix('-button-copy-clicked'));
    }, 600);
}

/**
 * Copy email address to the clipboard.
 *
 * @param {String}  event   The event generated by clicking on Copy button.
 */
function copy(event) {
    event.preventDefault();

    const targetId = getParentElement(event.target, 'button').getAttribute('data-copytargetid');
    const email = document.getElementById(targetId);
    const range = document.createRange();

    range.selectNodeContents(email);

    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);

    document.execCommand('copy');
    triggerEvent(email, 'copy');

    toggleCopyButton();
}

/**
 * Check if the given item is defined.
 *
 * @param {mixed}      item    The item to be checked.
 * @return {Boolean}            True if the given item is defined. False otherwise.
 */
function isDefined(item) {
    return typeof item !== 'undefined';
}
