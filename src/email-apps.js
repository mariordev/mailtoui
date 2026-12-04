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
 * textKey names the app's entry in the texts option. elementName is the app's name in
 * ids and classes, kebab-case like every other one, since ids are case-sensitive and a
 * site styling #mailtoui-device-app must match.
 */
export const emailApps = Object.freeze([
    Object.freeze({
        id: 'gmail',
        elementName: 'gmail',
        textKey: 'gmail',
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
        elementName: 'outlook',
        textKey: 'outlook',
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
        elementName: 'yahoo',
        textKey: 'yahoo',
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
        elementName: 'device-app',
        textKey: 'deviceApp',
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
