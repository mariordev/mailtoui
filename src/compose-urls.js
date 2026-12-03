/**
 * Build the compose URL each web email client button opens. Only non-empty fields are
 * included, each encoded with encodeURIComponent, which gives %20 rather than the "+"
 * Outlook would show literally. The default app button uses the clicked link itself.
 *
 * @param  {Object} mailtoFields    The fields parseMailtoLink() returns.
 * @return {Object}                 The gmail, outlook and yahoo URLs.
 */
export function buildComposeUrls({ emailAddress, subject, cc, bcc, body }) {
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
        // Outlook's compose deeplink documents no cc or bcc.
        outlook: buildUrl('https://outlook.office.com/mail/deeplink/compose', [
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
