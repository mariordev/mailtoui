/**
 * The script-tag build's entry. It runs MailtoUI as soon as it loads, with the options in
 * the script tag's data-options, and exposes run() as the MailtoUI global.
 */
import { run } from './index.js';
import { readOptionsFromScript } from './options.js';

// The page's last script tag, as 1.x reads it.
const scripts = document.getElementsByTagName('script');
run(readOptionsFromScript(scripts[scripts.length - 1]));

export { run };
