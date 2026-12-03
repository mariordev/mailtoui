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
 * Press a key on the focused element. Both key and keyCode are set, so the event works
 * with 1.x's keyCode checks and the later switch to event.key.
 */
export function pressKey(key, keyCode, { shiftKey = false } = {}) {
    const target = document.activeElement ?? document.body;
    target.dispatchEvent(new KeyboardEvent('keydown', { key, keyCode, shiftKey, bubbles: true }));
}

/**
 * Close any open modal and clear the scroll lock, so no test leaks an open modal.
 */
export function closeOpenModal(linkClass = 'mailtoui') {
    const modal = document.getElementById(linkClass + '-modal');

    if (modal !== null && modal.style.display === 'block') {
        pressKey('Escape', 27);
    }

    document.body.classList.remove(linkClass + '-no-scroll');
    document.documentElement.classList.remove(linkClass + '-no-scroll');
}
