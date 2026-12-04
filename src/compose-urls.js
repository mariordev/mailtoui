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
 * Build the compose URL each web email client button opens. Only non-empty fields are
 * included, each encoded with encodeURIComponent, which gives %20 rather than the "+"
 * Outlook would show literally. The default app button uses the clicked link itself.
 *
 * @param  {Object} mailtoFields    The fields parseMailtoLink() returns.
 * @param  {String} outlookAccount  Which Outlook site opens: 'personal' or 'work'.
 * @return {Object}                 The gmail, outlook and yahoo URLs.
 */
export function buildComposeUrls({ emailAddress, subject, cc, bcc, body }, outlookAccount) {
    if (!Object.hasOwn(outlookComposeUrls, outlookAccount)) {
        throw new Error(`MailtoUI: unknown Outlook account "${outlookAccount}".`);
    }

    return {
        gmail: buildUrl('https://mail.google.com/mail/', [
            ['view', 'cm'],
            ['fs', '1'],
            ['to', emailAddress],
            ['su', subject],
            ['cc', cc],
            ['bcc', bcc],
            ['body', body]
        ]),
        // Both Outlook sites ignore cc and bcc in a compose URL.
        outlook: buildUrl(outlookComposeUrls[outlookAccount], [
            ['to', emailAddress],
            ['subject', subject],
            ['body', body]
        ]),
        yahoo: buildUrl('https://compose.mail.yahoo.com/', [
            ['to', emailAddress],
            ['subject', subject],
            ['cc', cc],
            ['bcc', bcc],
            ['body', body]
        ])
    };
}

function buildUrl(baseUrl, parameters) {
    const query = parameters
        .filter(([, value]) => value !== '')
        .map(([name, value]) => name + '=' + encodeURIComponent(value))
        .join('&');

    return query === '' ? baseUrl : baseUrl + '?' + query;
}
