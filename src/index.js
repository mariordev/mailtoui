/**
 * MailtoUI - A simple way to enhance your mailto links with a convenient user interface.
 *
 * It gives your site visitors the flexibility to compose a new email message using a
 * browser-based email client or their default local email application.
 *
 * Importing this module has no side effects: nothing touches the document until run().
 */
import { applyRunOptions } from './modal.js';
import { resolveOptions } from './options.js';

/**
 * Start MailtoUI, or apply new options. Safe to call any number of times (React
 * StrictMode, SPA remounts): each call takes its options fresh from the defaults, and the
 * modal is built at the first mailto link click.
 *
 * @param {Object}  [userOptions]   The options to use.
 */
export function run(userOptions) {
    // Every throw comes before any state changes.
    applyRunOptions(resolveOptions(userOptions));
}
