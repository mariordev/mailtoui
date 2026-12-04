import { expect, test } from 'vitest';
import { buildComposeUrls, emailApps } from '../src/email-apps.js';

test('builds each web email app URL with only the non-empty fields, encoded', () => {
    const urls = buildComposeUrls(
        {
            emailAddress: 'a@example.com,b@example.com',
            subject: 'Tom & Jerry',
            cc: 'c@example.com',
            bcc: '',
            body: 'Hi there'
        },
        'personal'
    );

    expect(urls).toEqual({
        gmail: 'https://mail.google.com/mail/?view=cm&fs=1&to=a%40example.com%2Cb%40example.com&su=Tom%20%26%20Jerry&cc=c%40example.com&body=Hi%20there',
        outlook:
            'https://outlook.live.com/mail/0/deeplink/compose?to=a%40example.com%2Cb%40example.com&subject=Tom%20%26%20Jerry&body=Hi%20there',
        yahoo: 'https://compose.mail.yahoo.com/?to=a%40example.com%2Cb%40example.com&subject=Tom%20%26%20Jerry&cc=c%40example.com&body=Hi%20there'
    });
});

test('leaves out every empty field', () => {
    const urls = buildComposeUrls({ emailAddress: '', subject: 'Hi', cc: '', bcc: '', body: '' }, 'personal');

    expect(urls).toEqual({
        gmail: 'https://mail.google.com/mail/?view=cm&fs=1&su=Hi',
        outlook: 'https://outlook.live.com/mail/0/deeplink/compose?subject=Hi',
        yahoo: 'https://compose.mail.yahoo.com/?subject=Hi'
    });
});

// The work site's compose URL, which 2.0 used for everyone, opens no message for a personal account.
test('opens the Outlook site of the account type', () => {
    const fields = { emailAddress: 'a@example.com', subject: '', cc: '', bcc: '', body: '' };

    expect(buildComposeUrls(fields, 'personal').outlook).toBe(
        'https://outlook.live.com/mail/0/deeplink/compose?to=a%40example.com'
    );
    expect(buildComposeUrls(fields, 'work').outlook).toBe(
        'https://outlook.office.com/mail/deeplink/compose?to=a%40example.com'
    );
    expect(() => buildComposeUrls(fields, 'school')).toThrow('unknown Outlook account "school"');
});

test('lists the four email apps in order, frozen', () => {
    expect(emailApps.map((emailApp) => emailApp.id)).toEqual(['gmail', 'outlook', 'yahoo', 'deviceApp']);
    expect(Object.isFrozen(emailApps)).toBe(true);
    expect(emailApps.every((emailApp) => Object.isFrozen(emailApp))).toBe(true);
});

test('builds a URL for every web email app and none for the device app', () => {
    const fields = { emailAddress: 'a@example.com', subject: '', cc: '', bcc: '', body: '' };

    expect(Object.keys(buildComposeUrls(fields, 'personal'))).toEqual(['gmail', 'outlook', 'yahoo']);
    expect(emailApps.find((emailApp) => emailApp.id === 'deviceApp').kind).toBe('device');
});
