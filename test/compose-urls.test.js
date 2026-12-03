import { expect, test } from 'vitest';
import { buildComposeUrls } from '../src/compose-urls.js';

test('builds each client URL with only the non-empty fields, encoded', () => {
    const urls = buildComposeUrls({
        emailAddress: 'a@example.com,b@example.com',
        subject: 'Tom & Jerry',
        cc: 'c@example.com',
        bcc: '',
        body: 'Hi there'
    });

    expect(urls).toEqual({
        gmail: 'https://mail.google.com/mail/?view=cm&fs=1&to=a%40example.com%2Cb%40example.com&su=Tom%20%26%20Jerry&cc=c%40example.com&body=Hi%20there',
        outlook:
            'https://outlook.office.com/mail/deeplink/compose?to=a%40example.com%2Cb%40example.com&subject=Tom%20%26%20Jerry&body=Hi%20there',
        yahoo: 'https://compose.mail.yahoo.com/?to=a%40example.com%2Cb%40example.com&subject=Tom%20%26%20Jerry&cc=c%40example.com&body=Hi%20there'
    });
});

test('leaves out every empty field', () => {
    const urls = buildComposeUrls({ emailAddress: '', subject: 'Hi', cc: '', bcc: '', body: '' });

    expect(urls).toEqual({
        gmail: 'https://mail.google.com/mail/?view=cm&fs=1&su=Hi',
        outlook: 'https://outlook.office.com/mail/deeplink/compose?subject=Hi',
        yahoo: 'https://compose.mail.yahoo.com/?subject=Hi'
    });
});
