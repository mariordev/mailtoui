// Shows a link's to addresses: the first one, then a +n chip that opens the full list.

/** How many addresses the open list shows before it scrolls; the stylesheet sizes it to match. */
const visibleRecipientCount = 3;

/**
 * Build the recipients for the header or the copy field. One address shows alone; several
 * show the first, then a chip that toggles the list of all of them.
 *
 * @param  {String[]}   addresses   The link's to addresses, at least one.
 * @param  {Object}     texts       The resolved texts.
 * @param  {String}     listId      A page-unique id for the list, which the chip controls.
 * @return {Element}                The recipients element.
 */
export function createRecipients(addresses, texts, listId) {
    if (addresses.length === 0) {
        throw new Error('MailtoUI: recipients need at least one address.');
    }

    const recipients = document.createElement('div');
    recipients.className = 'mailtoui-recipients';

    const firstAddress = document.createElement('span');
    firstAddress.className = 'mailtoui-recipient-first';
    // textContent: the addresses come from the page's link and may contain markup.
    firstAddress.textContent = addresses[0];
    recipients.append(firstAddress);

    if (addresses.length === 1) {
        return recipients;
    }

    const hiddenCount = addresses.length - 1;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'mailtoui-recipients-chip';
    chip.textContent = '+' + hiddenCount;
    chip.setAttribute('aria-label', texts.moreRecipients.replaceAll('{count}', String(hiddenCount)));
    chip.setAttribute('aria-expanded', 'false');
    chip.setAttribute('aria-controls', listId);

    const recipientList = document.createElement('div');
    recipientList.className = 'mailtoui-recipient-list';
    recipientList.id = listId;
    recipientList.hidden = true;

    const addressList = document.createElement('ul');
    for (const address of addresses) {
        const item = document.createElement('li');
        item.textContent = address;
        addressList.append(item);
    }
    recipientList.append(addressList);

    // Only a list that scrolls needs telling that it holds more than it shows.
    if (addresses.length > visibleRecipientCount) {
        const countLine = document.createElement('p');
        countLine.className = 'mailtoui-recipient-count';
        countLine.textContent = texts.recipientCount.replaceAll('{count}', String(addresses.length));
        recipientList.append(countLine);
    }

    recipients.append(chip, recipientList);

    return recipients;
}

/**
 * Open or close the list a recipients chip controls.
 *
 * @param {Element} chip    The chip that was clicked or tapped.
 */
export function toggleRecipientList(chip) {
    setRecipientListOpen(chip, chip.getAttribute('aria-expanded') !== 'true');
}

/**
 * Close every open recipients list inside a container, except the one inside keptRecipients.
 *
 * @param  {Element}        container       The element to search, usually the dialog.
 * @param  {Element|null}   keptRecipients  A recipients element whose list stays as it is.
 * @return {Boolean}                        True when a list was closed.
 */
export function closeRecipientLists(container, keptRecipients) {
    let closedAny = false;

    for (const chip of container.querySelectorAll('.mailtoui-recipients-chip[aria-expanded="true"]')) {
        if (keptRecipients !== null && keptRecipients.contains(chip)) {
            continue;
        }
        setRecipientListOpen(chip, false);
        closedAny = true;
    }

    return closedAny;
}

/**
 * Open or close the list a recipients chip controls.
 *
 * @param {Element} chip    The recipients chip.
 * @param {Boolean} isOpen  True to open the list, false to close it.
 */
export function setRecipientListOpen(chip, isOpen) {
    chip.setAttribute('aria-expanded', String(isOpen));
    chip.closest('.mailtoui-recipients').querySelector('.mailtoui-recipient-list').hidden = !isOpen;
}
