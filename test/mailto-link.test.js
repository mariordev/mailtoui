import { describe, expect, test } from 'vitest';
import { parseMailtoLink } from '../src/mailto-link.js';

describe('parseMailtoLink', () => {
    test('reads comma-separated recipients and a subject', () => {
        expect(parseMailtoLink('mailto:user1@example.com,user2@example.com?subject=Hello!')).toEqual({
            emailAddress: 'user1@example.com,user2@example.com',
            subject: 'Hello!',
            cc: '',
            bcc: '',
            body: ''
        });
    });

    test('leaves field values encoded', () => {
        expect(parseMailtoLink('mailto:user2@example.com?body=Hello%20World!').body).toBe('Hello%20World!');
    });

    test('reads cc and bcc', () => {
        const fields = parseMailtoLink('mailto:user4@example.com?cc=user1@example.com&bcc=user3@example.com');

        expect(fields.cc).toBe('user1@example.com');
        expect(fields.bcc).toBe('user3@example.com');
    });

    test('decodes the email address', () => {
        expect(parseMailtoLink('mailto:a%40example.com').emailAddress).toBe('a@example.com');
    });

    test('gives empty fields for a link with no query', () => {
        expect(parseMailtoLink('mailto:user@example.com')).toEqual({
            emailAddress: 'user@example.com',
            subject: '',
            cc: '',
            bcc: '',
            body: ''
        });
    });

    test('keeps an encoded " & " inside a value', () => {
        expect(parseMailtoLink('mailto:a@example.com?subject=Tom%20&%20Jerry&body=Hi').subject).toBe('Tom%20%26%20Jerry');
    });

    test('gives undefined for a key with no value', () => {
        expect(parseMailtoLink('mailto:a@example.com?cc').cc).toBeUndefined();
    });
});
