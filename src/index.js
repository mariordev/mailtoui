// The ES module entry: run() lets visitors pick an email app for every mailto link, destroy() removes it all again, and importing it touches no document.
import { applyRunOptions } from './controller.js';
import { resolveOptions } from './options.js';

export { destroy } from './controller.js';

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
