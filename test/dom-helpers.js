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
 * The library's dialog, or null before the first link click.
 */
export function findModal() {
    return document.getElementById('mailtoui-modal');
}

/**
 * Let the queued tasks run, such as the close event a dialog fires after close().
 */
export function runQueuedTasks() {
    return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Click the dialog's backdrop as a pointer does: pressed and released on the dialog itself,
 * outside its box (jsdom gives every box zero size at 0, 0).
 */
export function clickBackdrop(dialog) {
    const outsideTheBox = { bubbles: true, clientX: -1, clientY: -1 };
    dialog.dispatchEvent(new PointerEvent('pointerdown', outsideTheBox));
    dialog.dispatchEvent(new MouseEvent('click', outsideTheBox));
}

/**
 * Click the dialog's own border or scrollbar: pressed and released on the dialog, inside its box.
 */
export function clickDialogEdge(dialog) {
    dialog.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    dialog.click();
}

/**
 * Close any open dialog and let its close event run, so no test leaks one into the next.
 */
export async function closeOpenModal() {
    const dialog = findModal();

    if (dialog !== null && dialog.open) {
        dialog.close();
    }
    await runQueuedTasks();
}
