import { describe, expect, test } from 'vitest';
import { parseMailtoLink } from '../src/mailto-link.js';

describe('parseMailtoLink', () => {
    test('reads comma-separated recipients and a subject', () => {
        expect(parseMailtoLink('mailto:user1@example.com,user2@example.com?subject=Hello!')).toEqual({
            emailAddress: 'user1@example.com,user2@example.com',
            subject: 'Hello!',
            cc: '',
            bcc: '',
            body: '',
            toAddresses: ['user1@example.com', 'user2@example.com'],
            ccAddresses: [],
            bccAddresses: []
        });
    });

    test('decodes field values', () => {
        expect(parseMailtoLink('mailto:a@example.com?body=Hello%20World!').body).toBe('Hello World!');
    });

    test('decodes the email address', () => {
        expect(parseMailtoLink('mailto:a%40example.com').emailAddress).toBe('a@example.com');
    });

    test('keeps an encoded "&" and "=" inside a body', () => {
        expect(parseMailtoLink('mailto:a@example.com?body=Tom%20%26%20Jerry%20%3D%20fun').body).toBe('Tom & Jerry = fun');
    });

    test('gives empty fields for a link with no query', () => {
        expect(parseMailtoLink('mailto:a@example.com')).toEqual({
            emailAddress: 'a@example.com',
            subject: '',
            cc: '',
            bcc: '',
            body: '',
            toAddresses: ['a@example.com'],
            ccAddresses: [],
            bccAddresses: []
        });
    });

    test('reads cc without a subject', () => {
        const fields = parseMailtoLink('mailto:a@example.com?cc=c@example.com&bcc=b@example.com');

        expect(fields.cc).toBe('c@example.com');
        expect(fields.bcc).toBe('b@example.com');
        expect(fields.subject).toBe('');
    });

    test('matches keys case-insensitively', () => {
        expect(parseMailtoLink('mailto:a@example.com?Subject=Hi&CC=c@example.com')).toMatchObject({
            subject: 'Hi',
            cc: 'c@example.com'
        });
    });

    test('merges to= fields and repeated address fields with commas', () => {
        expect(parseMailtoLink('mailto:a@example.com?to=b@example.com&cc=c@example.com&cc=d@example.com')).toMatchObject({
            emailAddress: 'a@example.com,b@example.com',
            cc: 'c@example.com,d@example.com'
        });
    });

    test('splits each address field into a list after decoding, trimmed, without empty parts', () => {
        const fields = parseMailtoLink(
            'mailto:a@example.com,%20b@example.com?to=c@example.com,,&cc=d@example.com%2Ce@example.com&bcc=f@example.com'
        );

        expect(fields.toAddresses).toEqual(['a@example.com', 'b@example.com', 'c@example.com']);
        expect(fields.ccAddresses).toEqual(['d@example.com', 'e@example.com']);
        expect(fields.bccAddresses).toEqual(['f@example.com']);
    });

    test('keeps the joined strings as the link wrote them, for the compose URLs', () => {
        expect(parseMailtoLink('mailto:a@example.com,%20b@example.com?cc=c@example.com').emailAddress).toBe(
            'a@example.com, b@example.com'
        );
    });

    test('gives empty lists for a link with no addresses', () => {
        expect(parseMailtoLink('mailto:?subject=Hi')).toMatchObject({ toAddresses: [], ccAddresses: [], bccAddresses: [] });
    });

    test('names MailtoUI in every error', () => {
        expect(() => parseMailtoLink('https://example.com')).toThrow(/^MailtoUI: invalid mailto link: /);
    });

    test('keeps "+" in an address literal', () => {
        expect(parseMailtoLink('mailto:a+news@example.com?subject=1+1').emailAddress).toBe('a+news@example.com');
        expect(parseMailtoLink('mailto:a@example.com?subject=1+1').subject).toBe('1+1');
    });

    test('keeps "#" as part of the last value', () => {
        expect(parseMailtoLink('mailto:a@example.com?body=Item%20#3').body).toBe('Item #3');
    });

    test('skips empty pairs', () => {
        expect(parseMailtoLink('mailto:a@example.com?').subject).toBe('');
        expect(parseMailtoLink('mailto:a@example.com?subject=Hi&&body=Yo&').body).toBe('Yo');
    });

    test('skips other header fields without decoding them', () => {
        expect(parseMailtoLink('mailto:a@example.com?in-reply-to=%3Cid@example.com%3E&subject=x').subject).toBe('x');
        expect(() => parseMailtoLink('mailto:a@example.com?keywords=100%&subject=x')).not.toThrow();
    });

    test('gives an empty address for a link with only parameters', () => {
        expect(parseMailtoLink('mailto:?subject=Hi').emailAddress).toBe('');
    });

    test('throws on a second subject or body', () => {
        expect(() => parseMailtoLink('mailto:a@example.com?subject=a&subject=b')).toThrow('more than one "subject"');
        expect(() => parseMailtoLink('mailto:a@example.com?body=a&body=b')).toThrow('more than one "body"');
    });

    test('throws on an unencoded " & " inside a value', () => {
        expect(() => parseMailtoLink('mailto:a@example.com?body=Tom%20&%20Jerry')).toThrow('has no "="');
        expect(() => parseMailtoLink('mailto:a@example.com?body=a%20&%20b%20&%20c')).toThrow('has no "="');
    });

    test('throws on a bare key', () => {
        expect(() => parseMailtoLink('mailto:a@example.com?cc')).toThrow('"cc" has no "="');
    });

    test('throws on a stray "%"', () => {
        expect(() => parseMailtoLink('mailto:a@example.com?subject=50%%20off')).toThrow(
            'MailtoUI: invalid mailto link: "mailto:a@example.com?subject=50%%20off" has a "%" that isn\'t a valid UTF-8 escape'
        );
    });

    test('throws on parameters with no "?" (issue #11)', () => {
        expect(() => parseMailtoLink('mailto:test@mail.com&subject=Hello')).toThrow('parameters must follow "?"');
    });
});
