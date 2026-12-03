/**
 * The script-tag build's entry. It runs MailtoUI as soon as it loads, with the options in
 * its own tag's data-options, and exposes run() as the MailtoUI global.
 */
import { run } from './index.js';
import { readOptionsFromScript } from './options.js';

// The tag running this file, read now, while it's set. Unlike the page's last script tag,
// it's right under defer and async (issue #10).
const scriptElement = document.currentScript;

// Without it the data-options can't be found, and ignoring them silently was issue #10.
if (scriptElement === null) {
    throw new Error('MailtoUI: load the script-tag build with a classic <script> tag, or import "mailtoui" in a bundler.');
}

run(readOptionsFromScript(scriptElement));

export { run };
