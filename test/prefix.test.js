import { afterEach, beforeAll, expect, test } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, closeOpenModal } from './dom-helpers.js';

let link;

beforeAll(() => {
    link = addMailtoLink('mailto:a@example.com', 'contact');
    run({ linkClass: 'contact' });
});

afterEach(() => {
    closeOpenModal('contact');
});

test('a custom linkClass renames every id, class, and the copy target', () => {
    const modal = document.getElementById('contact-modal');
    const prefixedValues = [...modal.querySelectorAll('[id], [class]')].flatMap((element) => [
        element.id,
        ...element.classList
    ]);

    expect(modal.classList.contains('contact-modal')).toBe(true);
    expect(prefixedValues.filter((value) => value.startsWith('mailtoui-'))).toEqual([]);
    expect(prefixedValues).toContain('contact-button-1');
    expect(document.getElementById('contact-button-copy').getAttribute('data-copytargetid')).toBe('contact-email-address');
});

test('a custom linkClass leaves the footer URL alone', () => {
    expect(document.querySelector('.contact-brand a').getAttribute('href')).toBe('https://github.com/mariordev/mailtoui');
});

test('a custom linkClass prefixes the CSS selectors and keyframes', () => {
    const css = document.getElementById('contact-styles').textContent;

    expect(css).toContain('.contact-modal');
    expect(css).toContain('contact-appear');
    expect(css).not.toContain('mailtoui-');
});

test('a link with the custom class opens the modal', () => {
    link.click();

    expect(document.getElementById('contact-modal').style.display).toBe('block');
});
