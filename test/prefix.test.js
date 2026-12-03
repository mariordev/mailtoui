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

test('a custom linkClass renames every id and class', () => {
    link.click();
    const modal = document.getElementById('contact-modal');
    const names = [...modal.querySelectorAll('[id], [class]')].flatMap((element) => [element.id, ...element.classList]);

    expect(modal.classList.contains('contact-modal')).toBe(true);
    expect(names.filter((name) => name.startsWith('mailtoui-'))).toEqual([]);
    expect(names).toContain('contact-button-1');
    expect(names).toContain('contact-button-icon-mask');
    expect(modal.querySelector('[role="dialog"]').getAttribute('aria-labelledby')).toBe('contact-modal-title');
});

test('a custom linkClass leaves the footer URL alone', () => {
    link.click();

    expect(document.querySelector('.contact-brand a').getAttribute('href')).toBe('https://github.com/mariordev/mailtoui');
});

test('a custom linkClass prefixes the selectors and keyframes, but not the custom properties', () => {
    const css = document.getElementById('contact-styles').textContent;

    expect(css).toContain('.contact-modal');
    expect(css).toContain('contact-appear');
    // The reduced-motion copy of the keyframes is renamed too, or it would never apply.
    expect(css).not.toContain('mailtoui-appear');
    expect(css).toContain('--mailtoui-button-hover-bg-color');
    expect(css).not.toContain('--contact-');
    expect(css).not.toContain('.mailtoui-');
});

test('the custom properties are declared on the modal', () => {
    const css = document.getElementById('contact-styles').textContent;

    expect(css).toMatch(/\.contact-modal\s*\{[^}]*--mailtoui-button-hover-bg-color:/);
});

test('a later run() with another linkClass rebuilds the modal with it', () => {
    link.click();
    closeOpenModal('contact');
    run({ linkClass: 'second' });
    addMailtoLink('mailto:b@example.com', 'second').click();

    const modal = document.getElementById('second-modal');
    const ids = [...modal.querySelectorAll('[id]')].map((element) => element.id);

    expect(ids.every((id) => id.startsWith('second-'))).toBe(true);
    expect(document.getElementById('contact-modal')).toBeNull();
    closeOpenModal('second');
});
