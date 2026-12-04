import { describe, expect, test } from 'vitest';
import { cssUrl, resolveOptions } from '../src/options.js';

describe('resolveOptions', () => {
    test('starts fresh from the defaults each time', () => {
        expect(resolveOptions({ title: 'Hi' }).title).toBe('Hi');
        expect(resolveOptions(undefined).title).toBe('Compose new email with');
    });

    test('throws on an unknown option', () => {
        expect(() => resolveOptions({ buttonText5: 'x' })).toThrow('unknown option "buttonText5"');
    });

    test('throws on a wrong type', () => {
        expect(() => resolveOptions({ autoClose: 'false' })).toThrow('"autoClose" option must be a boolean');
        expect(() => resolveOptions({ title: {} })).toThrow('must be a string, not an object.');
    });

    test('an option passed as undefined keeps its default', () => {
        expect(resolveOptions({ title: undefined }).title).toBe('Compose new email with');
    });

    test("throws on an argument that isn't a plain object", () => {
        expect(() => resolveOptions(null)).toThrow('not null');
        expect(() => resolveOptions([])).toThrow('not an array');
        expect(() => resolveOptions('x')).toThrow('not a string');
    });

    test('outlookAccount takes personal by default, or work, and nothing else', () => {
        expect(resolveOptions(undefined).outlookAccount).toBe('personal');
        expect(resolveOptions({ outlookAccount: 'work' }).outlookAccount).toBe('work');
        expect(() => resolveOptions({ outlookAccount: 'business' })).toThrow(
            '"outlookAccount" option must be "personal" or "work", not "business"'
        );
    });

    test("throws on a linkClass that isn't a CSS class name", () => {
        expect(() => resolveOptions({ linkClass: 'a b' })).toThrow('"linkClass" option must be a CSS class name');
        expect(() => resolveOptions({ linkClass: '1mail' })).toThrow('"linkClass" option must be a CSS class name');
    });
});

describe('icon options', () => {
    test('resolve to absolute URLs against the page', () => {
        expect(resolveOptions({ buttonIcon1: '/icons/gmail.svg' }).buttonIcon1).toBe(
            new URL('/icons/gmail.svg', document.baseURI).href
        );
    });

    test('default to SVG data URIs with an xmlns', () => {
        const defaultIcon = resolveOptions(undefined).buttonIcon1;

        expect(defaultIcon.startsWith('data:image/svg+xml,')).toBe(true);
        expect(decodeURIComponent(defaultIcon)).toContain('xmlns="http://www.w3.org/2000/svg"');
        expect(new URL(defaultIcon).hash).toBe('');
    });

    test('throw on markup', () => {
        expect(() => resolveOptions({ buttonIcon1: '<svg viewBox="0 0 24 24"></svg>' })).toThrow(
            '"buttonIcon1" option must be an image URL, not markup'
        );
    });

    test('throw on a javascript: URL', () => {
        expect(() => resolveOptions({ buttonIconCopy: 'javascript:alert(1)' })).toThrow(
            '"buttonIconCopy" option must be an http:, https:, or data: URL'
        );
    });

    test('throw on an empty or whitespace-only value', () => {
        expect(() => resolveOptions({ buttonIcon2: '' })).toThrow('"buttonIcon2" option is empty');
        expect(() => resolveOptions({ buttonIcon2: '   ' })).toThrow('"buttonIcon2" option is empty');
    });

    test('throw on a data: URL with an unencoded "#"', () => {
        expect(() => resolveOptions({ buttonIcon3: 'data:image/svg+xml,<svg fill="#fff"></svg>' })).toThrow(
            'encode it as %23'
        );
    });

    test('throw on an unparseable URL, naming the option and keeping the cause', () => {
        let thrownError;
        try {
            resolveOptions({ buttonIcon4: 'http://exa mple.com/icon.svg' });
        } catch (error) {
            thrownError = error;
        }

        expect(thrownError.message).toContain('"buttonIcon4" option isn\'t a valid URL');
        expect(thrownError.cause).toBeInstanceOf(TypeError);
    });
});

describe('cssUrl', () => {
    test('wraps a URL as a quoted CSS url()', () => {
        expect(cssUrl('https://example.com/icon.svg')).toBe('url("https://example.com/icon.svg")');
    });

    test('escapes backslashes and quotes', () => {
        expect(cssUrl('data:image/svg+xml,<svg a="b\\c"/>')).toBe('url("data:image/svg+xml,<svg a=\\"b\\\\c\\"/>")');
    });
});
