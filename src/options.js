// The options run() accepts: their defaults, their checks, and reading them from a script tag.
import { emailApps, outlookAccounts } from './email-apps.js';

/** Every text the modal shows or announces, by key. The texts option overrides any of them. */
const defaultTexts = Object.freeze({
    title: 'New email',
    instruction: 'Select an email app to write your message.',
    subject: 'Subject:',
    gmail: 'Gmail',
    outlook: 'Outlook',
    yahoo: 'Yahoo Mail',
    deviceApp: 'Email app on this device',
    copy: 'Copy',
    copyAll: 'Copy all',
    copyLabel: 'Copy address',
    copyAllLabel: 'Copy all addresses',
    copied: 'Copied',
    close: 'Close',
    /** The recipients chip's accessible name; {count} is the number of addresses it hides. */
    moreRecipients: 'More recipients: {count}',
    /** The line under a recipients list too long to show whole; {count} is every address in it. */
    recipientCount: '{count} recipients, scroll for more',
    ccNotSupported: 'Cc not supported',
    bccNotSupported: 'Bcc not supported',
    ccAndBccNotSupported: 'Cc and bcc not supported'
});

/** The values the theme option accepts. */
export const themes = Object.freeze(['auto', 'light', 'dark', 'page']);

/**
 * The default options. Every option a run() accepts is listed here, and its default's
 * type is the only type the option accepts. Exported for the demo's test bench, which starts
 * from them, not from index.js: it isn't part of the public API.
 */
export const defaultOptions = Object.freeze({
    /** The class that marks mailto links. */
    linkClass: 'mailtoui',
    /** Close the modal when an email app is selected. */
    closeOnSelect: true,
    /** On touch-first devices, show the modal too, rather than opening the device's email app. */
    enableOnMobile: false,
    /** Which Outlook the Outlook email app opens: 'personal' (Outlook.com) or 'work' (Microsoft 365). */
    outlookAccount: 'personal',
    /** The modal's color scheme: 'auto' (the visitor's system setting), 'light', 'dark', or 'page'. */
    theme: 'auto',
    /** Embed the stylesheet in the page; false means the site links dist/mailtoui.css itself. */
    embedStyles: true,
    /** The modal's texts, merged key by key over the defaults. */
    texts: defaultTexts
});

/*
 * 1.x option names, each with what replaced it. A site upgrading from 1.x gets told what to
 * write instead, rather than a bare "unknown option" that sends it to the docs.
 */
const replacedOptionMessages = Object.freeze({
    disableOnMobile: 'is now "enableOnMobile", with the opposite meaning',
    autoClose: 'is now "closeOnSelect"',
    title: 'is now "texts.title"',
    // From the list, so the old numbers follow the email apps' order.
    ...Object.fromEntries(
        emailApps.map((emailApp, index) => ['buttonText' + (index + 1), `is now "texts.${emailApp.textKey}"`])
    ),
    buttonTextCopy: 'is now "texts.copy"',
    buttonTextCopyAction: 'is now "texts.copied"',
    ...Object.fromEntries(
        ['buttonIcon1', 'buttonIcon2', 'buttonIcon3', 'buttonIcon4', 'buttonIconCopy'].map((name) => [
            name,
            'was removed; the email apps show letters'
        ])
    )
});

// linkClass is joined into a selector, so it must be a plain CSS identifier.
const linkClassPattern = /^[A-Za-z_][\w-]*$/;

/**
 * Resolve the options for one run(): the defaults plus the given ones, fresh each time.
 * Throws on anything invalid.
 *
 * @param  {Object|undefined}   userOptions     The options passed to run().
 * @return {Object}                             The resolved options, frozen, texts included.
 */
export function resolveOptions(userOptions) {
    if (userOptions !== undefined && !isPlainObject(userOptions)) {
        throw new Error(`MailtoUI: run() takes an options object, not ${describeValue(userOptions)}.`);
    }

    const resolvedOptions = { ...defaultOptions };

    for (const [name, value] of Object.entries(userOptions ?? {})) {
        if (Object.hasOwn(replacedOptionMessages, name)) {
            throw new Error(`MailtoUI: the "${name}" option ${replacedOptionMessages[name]}.`);
        }
        if (!Object.hasOwn(defaultOptions, name)) {
            throw new Error(`MailtoUI: unknown option "${name}".`);
        }
        // As in 1.x, so run({ linkClass: config.linkClass }) with none set keeps the default.
        if (value === undefined) {
            continue;
        }
        if (name === 'texts') {
            resolvedOptions.texts = resolveTexts(value);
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
            `MailtoUI: the "outlookAccount" option must be ${listChoices(outlookAccounts)}, not "${resolvedOptions.outlookAccount}".`
        );
    }

    if (!themes.includes(resolvedOptions.theme)) {
        throw new Error(`MailtoUI: the "theme" option must be ${listChoices(themes)}, not "${resolvedOptions.theme}".`);
    }

    return Object.freeze(resolvedOptions);
}

/**
 * Merge the texts option over the default texts, so a site that translates one text
 * keeps every other default.
 */
function resolveTexts(userTexts) {
    // Not a typeof check, which would let null and arrays through.
    if (!isPlainObject(userTexts)) {
        throw new Error(`MailtoUI: the "texts" option must be an object, not ${describeValue(userTexts)}.`);
    }

    const resolvedTexts = { ...defaultTexts };

    for (const [key, text] of Object.entries(userTexts)) {
        if (!Object.hasOwn(defaultTexts, key)) {
            throw new Error(`MailtoUI: unknown text "texts.${key}".`);
        }
        if (text === undefined) {
            continue;
        }
        if (typeof text !== 'string') {
            throw new Error(`MailtoUI: the text "texts.${key}" must be a string, not ${describeValue(text)}.`);
        }
        resolvedTexts[key] = text;
    }

    return Object.freeze(resolvedTexts);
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

// '"a", "b", or "c"', or '"a" or "b"' for two.
function listChoices(choices) {
    const quotedChoices = choices.map((choice) => `"${choice}"`);
    if (quotedChoices.length === 2) {
        return quotedChoices.join(' or ');
    }
    return quotedChoices.slice(0, -1).join(', ') + ', or ' + quotedChoices.at(-1);
}
