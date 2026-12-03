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
export function closeOpenModal(linkClass = 'mailtoui') {
    const modal = document.getElementById(linkClass + '-modal');

    if (modal !== null && modal.style.display === 'block') {
        pressKey('Escape');
    }
}

/**
 * Add a custom modal template, as a site would ship one, with the required ids and its
 * own inline icon and texts. Returns the template's root.
 */
export function addCustomTemplate({ linkClass = 'mailtoui', copyButtonLast = false } = {}) {
    const p = (suffix) => linkClass + suffix;
    const copyMarkup = `<div id="${p('-copy')}" class="${p('-copy')}"><div id="${p('-email-address')}" class="${p('-email-address')}"></div><button type="button" id="${p('-button-copy')}" class="${p('-button-copy')}"><span class="${p('-button-icon')}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"></circle></svg></span> <span id="${p('-button-text-copy')}">Copy it</span></button></div>`;
    const clientsMarkup = [1, 2, 3, 4]
        .map((n) => `<a id="${p('-button-' + n)}" class="${p('-button')}" href="#"><span>Client ${n}</span></a>`)
        .join('');
    const closeMarkup = `<button type="button" id="${p('-modal-close')}">Close</button>`;

    const template = document.createElement('div');
    template.id = p('-modal');
    template.className = p('-modal');
    template.innerHTML = copyButtonLast
        ? `<div role="dialog" aria-modal="true">${closeMarkup}${clientsMarkup}${copyMarkup}</div>`
        : `<div role="dialog" aria-modal="true"><h2>Write to us</h2>${closeMarkup}${clientsMarkup}${copyMarkup}<a href="https://example.com">About</a></div>`;
    document.body.appendChild(template);

    return template;
}
