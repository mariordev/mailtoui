// The email apps the modal offers, in order, and the compose URL each web email app opens.

/*
 * Outlook on the web is two sites: outlook.live.com for personal accounts (Outlook.com,
 * Hotmail, Live) and outlook.office.com for work or school accounts (Microsoft 365). The
 * work site's compose URL opens no message for a personal account, so one URL can't
 * serve both.
 */
const outlookComposeUrls = Object.freeze({
    personal: 'https://outlook.live.com/mail/0/deeplink/compose',
    work: 'https://outlook.office.com/mail/deeplink/compose'
});

/** The values the outlookAccount option accepts. */
export const outlookAccounts = Object.freeze(Object.keys(outlookComposeUrls));

/**
 * The email apps, in the order the modal shows them. A web email app (kind 'web') opens
 * the URL its buildComposeUrl returns in a new tab; the device's own email app (kind
 * 'device') opens the clicked link itself, so it gets every field the link carried.
 * textKey names the app's entry in the texts option, and elementName names its element ids
 * and classes, which are kebab-case like every other id and class the modal uses.
 * supportsCcAndBcc is false for an app whose compose URL drops the link's cc and bcc, so
 * the modal can say so on its row.
 */
export const emailApps = Object.freeze([
    Object.freeze({
        id: 'gmail',
        textKey: 'gmail',
        elementName: 'gmail',
        supportsCcAndBcc: true,
        kind: 'web',
        letter: 'G',
        color: '#d93025',
        buildComposeUrl: ({ emailAddress, subject, cc, bcc, body }) =>
            buildUrl('https://mail.google.com/mail/', [
                ['view', 'cm'],
                ['fs', '1'],
                ['to', emailAddress],
                ['su', subject],
                ['cc', cc],
                ['bcc', bcc],
                ['body', body]
            ])
    }),
    Object.freeze({
        id: 'outlook',
        textKey: 'outlook',
        elementName: 'outlook',
        supportsCcAndBcc: false,
        kind: 'web',
        letter: 'O',
        color: '#0078d4',
        // Both Outlook sites ignore cc and bcc in a compose URL.
        buildComposeUrl: ({ emailAddress, subject, body }, outlookAccount) =>
            buildUrl(outlookComposeUrls[outlookAccount], [
                ['to', emailAddress],
                ['subject', subject],
                ['body', body]
            ])
    }),
    Object.freeze({
        id: 'yahoo',
        textKey: 'yahoo',
        elementName: 'yahoo',
        supportsCcAndBcc: true,
        kind: 'web',
        letter: 'Y',
        color: '#6001d2',
        buildComposeUrl: ({ emailAddress, subject, cc, bcc, body }) =>
            buildUrl('https://compose.mail.yahoo.com/', [
                ['to', emailAddress],
                ['subject', subject],
                ['cc', cc],
                ['bcc', bcc],
                ['body', body]
            ])
    }),
    // No letter or brand color: it's whichever app the device has, shown with a device icon.
    Object.freeze({
        id: 'deviceApp',
        textKey: 'deviceApp',
        elementName: 'device-app',
        supportsCcAndBcc: true,
        kind: 'device',
        letter: null,
        color: null,
        buildComposeUrl: null
    })
]);

/**
 * Build the compose URL each web email app opens, keyed by its id. Only non-empty fields
 * are included, each encoded with encodeURIComponent, which gives %20 rather than the "+"
 * Outlook would show literally.
 *
 * @param  {Object} mailtoFields    The fields parseMailtoLink() returns.
 * @param  {String} outlookAccount  Which Outlook site opens: 'personal' or 'work'.
 * @return {Object}                 The gmail, outlook and yahoo URLs.
 */
export function buildComposeUrls(mailtoFields, outlookAccount) {
    if (!Object.hasOwn(outlookComposeUrls, outlookAccount)) {
        throw new Error(`MailtoUI: unknown Outlook account "${outlookAccount}".`);
    }

    return Object.fromEntries(
        emailApps
            .filter((emailApp) => emailApp.kind === 'web')
            .map((emailApp) => [emailApp.id, emailApp.buildComposeUrl(mailtoFields, outlookAccount)])
    );
}

function buildUrl(baseUrl, parameters) {
    const query = parameters
        .filter(([, value]) => value !== '')
        .map(([name, value]) => name + '=' + encodeURIComponent(value))
        .join('&');

    return query === '' ? baseUrl : baseUrl + '?' + query;
}
