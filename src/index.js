/**
 * MailtoUI - A simple way to enhance your mailto links with a convenient user interface.
 *
 * It gives your site visitors the flexibility to compose a new email message using a
 * browser-based email client or their default local email application.
 *
 * Importing this module has no side effects: nothing touches the document until run().
 */
import { embedModal, embedStyleTag, listenForEvents } from './modal.js';
import { applyOptions } from './options.js';

/**
 * Let's kick things off.
 *
 * @param {Object}  options     An object containing user options.
 */
export function run(options = {}) {
    applyOptions(options);

    embedModal();

    embedStyleTag();

    listenForEvents();
}
