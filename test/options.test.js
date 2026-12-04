import { describe, expect, test } from 'vitest';
import { emailApps } from '../src/email-apps.js';
import { resolveOptions } from '../src/options.js';

describe('resolveOptions', () => {
    test('starts fresh from the defaults each time', () => {
        expect(resolveOptions({ closeOnSelect: false }).closeOnSelect).toBe(false);
        expect(resolveOptions(undefined).closeOnSelect).toBe(true);
    });

    test('has the 2.0 defaults', () => {
        const { texts, ...options } = resolveOptions(undefined);

        expect(options).toEqual({
            linkClass: 'mailtoui',
            closeOnSelect: true,
            enableOnMobile: false,
            outlookAccount: 'personal',
            theme: 'auto',
            embedStyles: true
        });
        expect(texts.title).toBe('Send an email');
        expect(texts.deviceApp).toBe('Email app on this device');
    });

    test('throws on an unknown option', () => {
        expect(() => resolveOptions({ buttonText5: 'x' })).toThrow('unknown option "buttonText5"');
    });

    test('throws on a wrong type', () => {
        expect(() => resolveOptions({ closeOnSelect: 'false' })).toThrow('"closeOnSelect" option must be a boolean');
        expect(() => resolveOptions({ embedStyles: 1 })).toThrow('"embedStyles" option must be a boolean, not a number.');
        expect(() => resolveOptions({ linkClass: {} })).toThrow('must be a string, not an object.');
    });

    test('an option passed as undefined keeps its default', () => {
        expect(resolveOptions({ linkClass: undefined }).linkClass).toBe('mailtoui');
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

    test('theme takes auto, light, dark, or page, and nothing else', () => {
        for (const theme of ['auto', 'light', 'dark', 'page']) {
            expect(resolveOptions({ theme }).theme).toBe(theme);
        }
        expect(() => resolveOptions({ theme: 'system' })).toThrow(
            '"theme" option must be "auto", "light", "dark", or "page", not "system"'
        );
        expect(() => resolveOptions({ theme: true })).toThrow('"theme" option must be a string');
    });

    test("throws on a linkClass that isn't a CSS class name", () => {
        expect(() => resolveOptions({ linkClass: 'a b' })).toThrow('"linkClass" option must be a CSS class name');
        expect(() => resolveOptions({ linkClass: '1mail' })).toThrow('"linkClass" option must be a CSS class name');
    });

    test('the resolved options are frozen', () => {
        expect(Object.isFrozen(resolveOptions(undefined))).toBe(true);
    });
});

describe('1.x option names', () => {
    test.each([
        ['disableOnMobile', false, 'the "disableOnMobile" option is now "enableOnMobile", with the opposite meaning'],
        ['autoClose', false, 'the "autoClose" option is now "closeOnSelect"'],
        ['title', 'Hi', 'the "title" option is now "texts.title"'],
        ['buttonText1', 'Gmail', 'the "buttonText1" option is now "texts.gmail"'],
        ['buttonText2', 'Outlook', 'the "buttonText2" option is now "texts.outlook"'],
        ['buttonText3', 'Yahoo', 'the "buttonText3" option is now "texts.yahoo"'],
        ['buttonText4', 'App', 'the "buttonText4" option is now "texts.deviceApp"'],
        ['buttonTextCopy', 'Copia', 'the "buttonTextCopy" option is now "texts.copy"'],
        ['buttonTextCopyAction', 'Copiado', 'the "buttonTextCopyAction" option is now "texts.copied"'],
        ['buttonIcon1', '/icon.svg', 'the "buttonIcon1" option was removed; the email apps show letters'],
        ['buttonIconCopy', '/icon.svg', 'the "buttonIconCopy" option was removed; the email apps show letters']
    ])('%s throws, naming what replaced it', (name, value, message) => {
        expect(() => resolveOptions({ [name]: value })).toThrow('MailtoUI: ' + message + '.');
    });

    test('throw even when passed as undefined', () => {
        expect(() => resolveOptions({ autoClose: undefined })).toThrow('is now "closeOnSelect"');
    });
});

describe('texts', () => {
    test('merge key by key over the defaults', () => {
        const { texts } = resolveOptions({ texts: { copy: 'Copia' } });

        expect(texts.copy).toBe('Copia');
        expect(texts).toEqual({ ...resolveOptions(undefined).texts, copy: 'Copia' });
    });

    test('are frozen once merged', () => {
        expect(Object.isFrozen(resolveOptions({ texts: { copy: 'Copia' } }).texts)).toBe(true);
        expect(Object.isFrozen(resolveOptions(undefined).texts)).toBe(true);
    });

    test('keep the default for a text passed as undefined', () => {
        expect(resolveOptions({ texts: { title: undefined } }).texts.title).toBe('Send an email');
    });

    test('accept an empty string', () => {
        expect(resolveOptions({ texts: { copy: '' } }).texts.copy).toBe('');
    });

    test("throw on a value that isn't a plain object", () => {
        expect(() => resolveOptions({ texts: null })).toThrow('the "texts" option must be an object, not null.');
        expect(() => resolveOptions({ texts: ['Copia'] })).toThrow('the "texts" option must be an object, not an array.');
        expect(() => resolveOptions({ texts: 'Copia' })).toThrow('the "texts" option must be an object, not a string.');
    });

    test('throw on an unknown key', () => {
        expect(() => resolveOptions({ texts: { buttonTextCopy: 'Copia' } })).toThrow('unknown text "texts.buttonTextCopy"');
    });

    test("throw on a text that isn't a string", () => {
        expect(() => resolveOptions({ texts: { copy: 1 } })).toThrow(
            'the text "texts.copy" must be a string, not a number.'
        );
        expect(() => resolveOptions({ texts: { copy: null } })).toThrow('the text "texts.copy" must be a string, not null.');
    });

    test('have a default for every email app', () => {
        const { texts } = resolveOptions(undefined);

        for (const emailApp of emailApps) {
            expect(typeof texts[emailApp.textKey]).toBe('string');
        }
    });
});
