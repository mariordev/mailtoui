/**
 * Add a mailto link with the given class to the page and return it.
 */
export function addMailtoLink(href, linkClass = 'mailtoui') {
    const link = document.createElement('a');
    link.className = linkClass;
    link.setAttribute('href', href);
    link.textContent = 'Email me';
    document.body.appendChild(link);

    return link;
}

/**
 * Press a key on the focused element. Both key and keyCode are set, so the same tests
 * run against 1.x's keyCode checks and 2.0's event.key.
 */
export function pressKey(key, { shiftKey = false } = {}) {
    const keyCodes = { Escape: 27, Tab: 9 };
    const target = document.activeElement ?? document.body;
    target.dispatchEvent(new KeyboardEvent('keydown', { key, keyCode: keyCodes[key], shiftKey, bubbles: true }));
}

/**
 * Close any open modal, so no test leaks one into the next.
 */
export function closeOpenModal() {
    const modal = document.getElementById('mailtoui-modal');

    if (modal !== null && modal.style.display === 'block') {
        pressKey('Escape');
    }
}
