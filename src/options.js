/**
 * The default svg icon for email client buttons.
 * @type {String}
 */
const worldSvg = `<svg viewBox="0 0 24 24"><g class="nc-icon-wrapper" stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" fill="currentColor" stroke="currentColor"><path data-cap="butt" data-color="color-2" fill="none" stroke-miterlimit="10" d="M5.704,2.979 c0.694,0.513,1.257,1.164,1.767,2.02C7.917,5.746,8.908,7.826,8,9c-1.027,1.328-4,1.776-4,3c0,0.921,1.304,1.972,2,3 c1.047,1.546,0.571,3.044,0,4c-0.296,0.496-0.769,0.92-1.293,1.234" stroke-linecap="butt"/> <path data-cap="butt" data-color="color-2" fill="none" stroke-miterlimit="10" d="M20.668,5.227 C18.509,6.262,15.542,6.961,15,7c-1.045,0.075-1.2-0.784-2-2c-0.6-0.912-2-2.053-2-3c0-0.371,0.036-0.672,0.131-0.966" stroke-linecap="butt"/> <circle fill="none" stroke="currentColor" stroke-miterlimit="10" cx="12" cy="12" r="11"/> <path data-cap="butt" data-color="color-2" fill="none" stroke-miterlimit="10" d="M19.014,12.903 C19.056,15.987,15.042,19.833,13,19c-1.79-0.73-0.527-2.138-0.986-6.097c-0.191-1.646,1.567-3,3.5-3S18.992,11.247,19.014,12.903z" stroke-linecap="butt"/></g></svg>`;

/**
 * The default svg icon for default email app button.
 * @type {String}
 */
const uiSvg = `<svg viewBox="0 0 24 24"><g class="nc-icon-wrapper" stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" fill="currentColor" stroke="currentColor"><line data-color="color-2" fill="none" stroke-miterlimit="10" x1="5" y1="6" x2="6" y2="6"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="10" y1="6" x2="11" y2="6"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="15" y1="6" x2="19" y2="6"/> <line fill="none" stroke="currentColor" stroke-miterlimit="10" x1="1" y1="10" x2="23" y2="10"/> <rect x="1" y="2" fill="none" stroke="currentColor" stroke-miterlimit="10" width="22" height="20"/></g></svg>`;

/**
 * The default svg icon for copy button.
 * @type {String}
 */
const clipboardSvg = `<svg viewBox="0 0 24 24"><g class="nc-icon-wrapper" stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" stroke="currentColor"><polyline fill="none" stroke="currentColor" stroke-miterlimit="10" points="20,4 22,4 22,23 2,23 2,4 4,4 "/> <path fill="none" stroke="currentColor" stroke-miterlimit="10" d="M14,3c0-1.105-0.895-2-2-2 s-2,0.895-2,2H7v4h10V3H14z"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="7" y1="11" x2="17" y2="11"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="7" y1="15" x2="17" y2="15"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="7" y1="19" x2="11" y2="19"/></g></svg>`;

/**
 * User options to change MailtoUI's behavior and/or appearance. One shared object that
 * every run() merges into, as 1.x does.
 * @type {Object}
 */
export const options = {
    /** Allows for a custom class to namespace css classes. */
    linkClass: 'mailtoui',
    /** When set to true, the modal is closed automatically when email client is clicked. */
    autoClose: true,
    /** When set to true, the modal is not displayed on mobile devices, and the local email app is used automatically. */
    disableOnMobile: true,
    /** The modal title. */
    title: 'Compose new email with',
    /** Text for button 1. */
    buttonText1: 'Gmail in browser',
    /** Text for button 2. */
    buttonText2: 'Outlook in browser',
    /** Text for button 3. */
    buttonText3: 'Yahoo in browser',
    /** Text for button 4. */
    buttonText4: 'Default email app',
    /** URL of svg file used as icon for button 1. */
    buttonIcon1: worldSvg,
    /** URL of svg file used as icon for button 2. */
    buttonIcon2: worldSvg,
    /** URL of svg file used as icon for button 3. */
    buttonIcon3: worldSvg,
    /** URL of svg file used as icon for button 4. */
    buttonIcon4: uiSvg,
    /** URL of svg file used as icon for Copy button. */
    buttonIconCopy: clipboardSvg,
    /** Text for Copy button. */
    buttonTextCopy: 'Copy',
    /** Text for Copy button when clicked. */
    buttonTextCopyAction: 'Copied!'
};

/**
 * Save the given user options in the shared options object.
 *
 * @param {Object}  userOptions     An object containing user options.
 */
export function applyOptions(userOptions) {
    if (!userOptions) {
        return;
    }

    for (const name in options) {
        // 1.x round-tripped the options through JSON, which dropped undefined values.
        if (Object.hasOwn(userOptions, name) && userOptions[name] !== undefined) {
            options[name] = sanitizeUserOption(name, userOptions[name]);
        }
    }
}

/**
 * Read options passed in the data-options attribute of the given script tag.
 *
 * @param  {Element}    scriptElement   The script tag that loaded MailtoUI.
 * @return {Object|undefined}           The parsed options, or undefined when none are given.
 */
export function readOptionsFromScript(scriptElement) {
    const userOptions = scriptElement.getAttribute('data-options');

    if (userOptions && userOptions.trim().length > 0) {
        return JSON.parse(userOptions);
    }

    return undefined;
}

/**
 * Append the linkClass user option to the given string.
 *
 * @param   {String}  text      The string to which the linkClass will be appended.
 * @return  {String}            The linkClass user option appended to the given string.
 */
export function prefix(text = '') {
    return options.linkClass + text;
}

/**
 * Clean up given user options.
 *
 * @param  {String} name    The name of the user option to be sanitized.
 * @param  {mixed} value    The value of the user option.
 * @return {mixed}          The sanitized value when applicable, or the original value.
 */
function sanitizeUserOption(name, value) {
    if (stringContains(name, 'icon')) {
        return validateSvg(name, value);
    }

    if (isString(value)) {
        return stripHtml(value);
    }

    return value;
}

/**
 * Check svg file for possible problems or tampering.
 *
 * @param   {String} name   The name of an 'icon' user option (must exist in options array).
 * @param   {String} url    The url to an svg file.
 */
function validateSvg(name, url) {
    getSvg(name, url)
        .then(function (promise) {
            if (!stringIsSvg(promise.responseText)) {
                throw new Error(name + ': ' + url + ' is not an SVG file.');
            }

            if (stringHasScript(promise.responseText)) {
                throw new Error(name + ': ' + url + ' is an invalid SVG file.');
            } else {
                options[name] = promise.responseText;
            }
        })
        .catch(function (error) {
            if (name == 'buttonIconCopy') {
                options[name] = clipboardSvg;
            } else {
                options[name] = worldSvg;
            }
            console.log(error);
        });
}

/**
 * Load an svg file from the given url.
 *
 * @param   {String} name   The name of an 'icon' user option (must exist in options array).
 * @param   {String} url    The url to an svg file.
 * @return  {Promise}       The resolved or rejected promise after ajax call to load svg file.
 */
function loadSvg(name, url) {
    return new Promise((resolve, reject) => {
        const ajax = new XMLHttpRequest();

        ajax.open('GET', url, true);

        ajax.onload = function () {
            if (ajax.status == 200) {
                resolve(ajax);
            } else {
                reject(ajax);
            }
        };

        ajax.send();
    });
}

/**
 * Async method to load svg file from given url.
 *
 * @param  {String} name    The name of an 'icon' user option (must exist in options array).
 * @param  {String} url     The url to an svg file.
 * @return {Promise}        The Promise with the result returned by loadSvg().
 */
async function getSvg(name, url) {
    return await loadSvg(name, url);
}

/**
 * Check if given value is a string.
 *
 * @param  {mixed}  value   The value to be checked.
 * @return {Boolean}        True if value is a string. False otherwise.
 */
function isString(value) {
    return typeof value === 'string';
}

/**
 * Remove html tags from given string.
 *
 * @param  {String} text    The string to be stripped.
 * @return {String}         The given string stripped off markup tags.
 */
function stripHtml(text) {
    return text.replace(/(<([^>]+)>)/g, '');
}

/**
 * Check if a string contains another string ("needle in a haystack").
 *
 * @param  {String} haystack    The string where to search.
 * @param  {String} needle      The string to search for.
 * @return {Boolean}            True if needle is found in haystack. False otherwise.
 */
function stringContains(haystack, needle) {
    return haystack.toLowerCase().indexOf(needle.toLowerCase()) !== -1;
}

/**
 * Check if given string is an svg file.
 *
 * @param  {String} text    The string to be checked.
 * @return {Boolean}        True if string starts with '<svg'. False otherwise.
 */
function stringIsSvg(text) {
    return text.startsWith('<svg');
}

/**
 * Check if given string contains an embedded <script> tag.
 *
 * @param  {String} text    The string to be checked.
 * @return {Boolean}        True if given string contains <script>. False otherwise.
 */
function stringHasScript(text) {
    return stringContains(text, '<script');
}
