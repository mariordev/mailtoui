// The script-tag build's entry: runs MailtoUI with its own tag's data-options, and exposes run() and destroy() as the MailtoUI global.
import { destroy, run } from './index.js';
import { readOptionsFromScript } from './options.js';

// The tag running this file, read now, while it's set. Unlike the page's last script tag,
// it's right under defer and async (issue #10).
const scriptElement = document.currentScript;

// Without it the data-options can't be found, and ignoring them silently was issue #10.
if (scriptElement === null) {
    throw new Error('MailtoUI: load the script-tag build with a classic <script> tag, or import "mailtoui" in a bundler.');
}

run(readOptionsFromScript(scriptElement));

export { destroy, run };
