import { outlookAccounts } from './compose-urls.js';

/*
 * Default icons. An SVG loaded as an image needs its xmlns to render, and currentColor
 * inside one resolves to black, which the mask only uses for its shape.
 */
const worldSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g class="nc-icon-wrapper" stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" fill="currentColor" stroke="currentColor"><path data-cap="butt" data-color="color-2" fill="none" stroke-miterlimit="10" d="M5.704,2.979 c0.694,0.513,1.257,1.164,1.767,2.02C7.917,5.746,8.908,7.826,8,9c-1.027,1.328-4,1.776-4,3c0,0.921,1.304,1.972,2,3 c1.047,1.546,0.571,3.044,0,4c-0.296,0.496-0.769,0.92-1.293,1.234" stroke-linecap="butt"/> <path data-cap="butt" data-color="color-2" fill="none" stroke-miterlimit="10" d="M20.668,5.227 C18.509,6.262,15.542,6.961,15,7c-1.045,0.075-1.2-0.784-2-2c-0.6-0.912-2-2.053-2-3c0-0.371,0.036-0.672,0.131-0.966" stroke-linecap="butt"/> <circle fill="none" stroke="currentColor" stroke-miterlimit="10" cx="12" cy="12" r="11"/> <path data-cap="butt" data-color="color-2" fill="none" stroke-miterlimit="10" d="M19.014,12.903 C19.056,15.987,15.042,19.833,13,19c-1.79-0.73-0.527-2.138-0.986-6.097c-0.191-1.646,1.567-3,3.5-3S18.992,11.247,19.014,12.903z" stroke-linecap="butt"/></g></svg>`;
const uiSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g class="nc-icon-wrapper" stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" fill="currentColor" stroke="currentColor"><line data-color="color-2" fill="none" stroke-miterlimit="10" x1="5" y1="6" x2="6" y2="6"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="10" y1="6" x2="11" y2="6"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="15" y1="6" x2="19" y2="6"/> <line fill="none" stroke="currentColor" stroke-miterlimit="10" x1="1" y1="10" x2="23" y2="10"/> <rect x="1" y="2" fill="none" stroke="currentColor" stroke-miterlimit="10" width="22" height="20"/></g></svg>`;
const clipboardSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g class="nc-icon-wrapper" stroke-linecap="square" stroke-linejoin="miter" stroke-width="2" stroke="currentColor"><polyline fill="none" stroke="currentColor" stroke-miterlimit="10" points="20,4 22,4 22,23 2,23 2,4 4,4 "/> <path fill="none" stroke="currentColor" stroke-miterlimit="10" d="M14,3c0-1.105-0.895-2-2-2 s-2,0.895-2,2H7v4h10V3H14z"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="7" y1="11" x2="17" y2="11"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="7" y1="15" x2="17" y2="15"/> <line data-color="color-2" fill="none" stroke-miterlimit="10" x1="7" y1="19" x2="11" y2="19"/></g></svg>`;

const svgDataUri = (svg) => 'data:image/svg+xml,' + encodeURIComponent(svg);

/**
 * The default options. Every option a run() accepts is listed here, and its default's
 * type is the only type the option accepts.
 */
const defaultOptions = Object.freeze({
    /** The class that marks mailto links, and the prefix of every id and class the modal uses. */
    linkClass: 'mailtoui',
    /** Close the modal when an email client is clicked. */
    autoClose: true,
    /** On touch-first devices, skip the modal and open the default email app. */
    disableOnMobile: true,
    /** Which Outlook the Outlook button opens: 'personal' (Outlook.com) or 'work' (Microsoft 365). */
    outlookAccount: 'personal',
    title: 'Compose new email with',
    buttonText1: 'Gmail in browser',
    buttonText2: 'Outlook in browser',
    buttonText3: 'Yahoo in browser',
    buttonText4: 'Default email app',
    /** Icon URLs, rendered as single-color masks. */
    buttonIcon1: svgDataUri(worldSvg),
    buttonIcon2: svgDataUri(worldSvg),
    buttonIcon3: svgDataUri(worldSvg),
    buttonIcon4: svgDataUri(uiSvg),
    buttonIconCopy: svgDataUri(clipboardSvg),
    buttonTextCopy: 'Copy',
    /** The copy button's text once the address is copied. */
    buttonTextCopyAction: 'Copied!'
});

const iconOptionNames = ['buttonIcon1', 'buttonIcon2', 'buttonIcon3', 'buttonIcon4', 'buttonIconCopy'];
const allowedIconProtocols = ['http:', 'https:', 'data:'];

// linkClass is joined into selectors, so it must be a plain CSS identifier.
const linkClassPattern = /^[A-Za-z_][\w-]*$/;

/**
 * Resolve the options for one run(): the defaults plus the given ones, fresh each time,
 * with every icon resolved to an absolute URL. Throws on anything invalid.
 *
 * @param  {Object|undefined}   userOptions     The options passed to run().
 * @return {Object}                             The resolved options.
 */
export function resolveOptions(userOptions) {
    if (userOptions !== undefined && !isPlainObject(userOptions)) {
        throw new Error(`MailtoUI: run() takes an options object, not ${describeValue(userOptions)}.`);
    }

    const resolvedOptions = { ...defaultOptions };

    for (const [name, value] of Object.entries(userOptions ?? {})) {
        if (!Object.hasOwn(defaultOptions, name)) {
            throw new Error(`MailtoUI: unknown option "${name}".`);
        }
        // As in 1.x, so run({ title: config.title }) with no title set keeps the default.
        if (value === undefined) {
            continue;
        }
        if (typeof value !== typeof defaultOptions[name]) {
            throw new Error(
                `MailtoUI: the "${name}" option must be a ${typeof defaultOptions[name]}, not ${describeValue(value)}.`
            );
        }
        resolvedOptions[name] = value;
    }

    if (!linkClassPattern.test(resolvedOptions.linkClass)) {
        throw new Error(
            `MailtoUI: the "linkClass" option must be a CSS class name (a letter or underscore, then letters, digits, "-", or "_"), not "${resolvedOptions.linkClass}".`
        );
    }

    if (!outlookAccounts.includes(resolvedOptions.outlookAccount)) {
        throw new Error(
            `MailtoUI: the "outlookAccount" option must be ${outlookAccounts.map((account) => `"${account}"`).join(' or ')}, not "${resolvedOptions.outlookAccount}".`
        );
    }

    // The defaults go through the same step, so resolved values compare equal to them.
    for (const name of iconOptionNames) {
        resolvedOptions[name] = resolveIconUrl(name, resolvedOptions[name]);
    }

    return Object.freeze(resolvedOptions);
}

/**
 * Resolve an icon option to an absolute URL. Relative URLs resolve against the page, as
 * 1.x fetched them, rather than against whichever stylesheet uses the URL.
 *
 * @param  {String} name    The option's name, for the error message.
 * @param  {String} value   The option's value.
 * @return {String}         The absolute URL.
 */
function resolveIconUrl(name, value) {
    const trimmedValue = value.trim();

    if (trimmedValue === '') {
        throw new Error(`MailtoUI: the "${name}" option is empty; give it an image URL.`);
    }
    if (trimmedValue.startsWith('<')) {
        throw new Error(`MailtoUI: the "${name}" option must be an image URL, not markup.`);
    }

    let url;
    try {
        url = new URL(value, document.baseURI);
    } catch (error) {
        throw new Error(`MailtoUI: the "${name}" option isn't a valid URL: "${value}".`, { cause: error });
    }

    if (!allowedIconProtocols.includes(url.protocol)) {
        throw new Error(`MailtoUI: the "${name}" option must be an http:, https:, or data: URL, not ${url.protocol}`);
    }
    // An unencoded # (as in fill="#fff") would cut the image off at the fragment.
    if (url.protocol === 'data:' && url.hash !== '') {
        throw new Error(`MailtoUI: the "${name}" option's data: URL contains "#"; encode it as %23.`);
    }

    return url.href;
}

/**
 * Read the options in a script tag's data-options attribute.
 *
 * @param  {Element}    scriptElement   The script tag that loaded MailtoUI.
 * @return {Object}                     The options, or {} when there are none.
 */
export function readOptionsFromScript(scriptElement) {
    const optionsJson = scriptElement.getAttribute('data-options');

    if (optionsJson === null || optionsJson.trim() === '') {
        return {};
    }

    let parsedOptions;
    try {
        parsedOptions = JSON.parse(optionsJson);
    } catch (error) {
        throw new Error(`MailtoUI: data-options isn't valid JSON: ${error.message}`, { cause: error });
    }

    if (!isPlainObject(parsedOptions)) {
        throw new Error(`MailtoUI: data-options must be a JSON object, not ${describeValue(parsedOptions)}.`);
    }

    return parsedOptions;
}

/**
 * Join a linkClass and a suffix that carries its own leading dash ('-no-scroll').
 *
 * @param  {String} linkClass   The linkClass option.
 * @param  {String} suffix      The suffix, or '' for the linkClass alone.
 * @return {String}             The prefixed name.
 */
export function prefix(linkClass, suffix) {
    return linkClass + suffix;
}

/**
 * Wrap an absolute URL as a quoted CSS url(), escaping the characters that could end the
 * string early. The URL parser already stripped newlines.
 *
 * @param  {String} absoluteUrl     The URL to wrap.
 * @return {String}                 The CSS url() value.
 */
export function cssUrl(absoluteUrl) {
    return 'url("' + absoluteUrl.replaceAll('\\', '\\\\').replaceAll('"', '\\"') + '")';
}

/**
 * Check for an object literal (or JSON object), never an array, null or a class instance.
 */
function isPlainObject(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
}

function describeValue(value) {
    if (value === null) {
        return 'null';
    }
    if (Array.isArray(value)) {
        return 'an array';
    }
    const type = typeof value;
    return `${type === 'object' ? 'an' : 'a'} ${type}`;
}
