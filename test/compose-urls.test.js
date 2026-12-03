import { expect, test } from 'vitest';
import { buildComposeUrls } from '../src/compose-urls.js';

test('builds the compose URL for each client', () => {
    const urls = buildComposeUrls({
        emailAddress: 'a@example.com',
        subject: 'Hello',
        cc: 'c@example.com',
        bcc: '',
        body: 'Hi%20there'
    });

    expect(urls).toEqual({
        gmail: 'https://mail.google.com/mail/?view=cm&fs=1&to=a@example.com&su=Hello&cc=c@example.com&bcc=&body=Hi%20there',
        outlook: 'https://outlook.office.com/owa/?path=/mail/action/compose&to=a@example.com&subject=Hello&body=Hi%20there',
        yahoo: 'https://compose.mail.yahoo.com/?to=a@example.com&subject=Hello&cc=c@example.com&bcc=&body=Hi%20there',
        defaultApp: 'mailto:a@example.com?subject=Hello&cc=c@example.com&bcc=&body=Hi%20there'
    });
});
