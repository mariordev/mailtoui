/**
 * Build the compose URL each email client button opens.
 *
 * @param  {Object} mailtoFields    The fields parseMailtoLink() returns.
 * @return {Object}                 The gmail, outlook, yahoo and defaultApp URLs.
 */
export function buildComposeUrls({ emailAddress, subject, cc, bcc, body }) {
    return {
        gmail:
            'https://mail.google.com/mail/?view=cm&fs=1&to=' +
            emailAddress +
            '&su=' +
            subject +
            '&cc=' +
            cc +
            '&bcc=' +
            bcc +
            '&body=' +
            body,
        outlook:
            'https://outlook.office.com/owa/?path=/mail/action/compose&to=' +
            emailAddress +
            '&subject=' +
            subject +
            '&body=' +
            body,
        yahoo:
            'https://compose.mail.yahoo.com/?to=' +
            emailAddress +
            '&subject=' +
            subject +
            '&cc=' +
            cc +
            '&bcc=' +
            bcc +
            '&body=' +
            body,
        defaultApp: 'mailto:' + emailAddress + '?subject=' + subject + '&cc=' + cc + '&bcc=' + bcc + '&body=' + body
    };
}
