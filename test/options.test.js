import { beforeAll, expect, test } from 'vitest';
import { run } from '../src/index.js';

beforeAll(() => {
    run({
        title: '<b>Write</b> with',
        buttonText1: 'Gmail',
        buttonText3: undefined,
        buttonTextCopy: 'Copia',
        autoClose: false
    });
});

test('an option passed as undefined keeps its default', () => {
    expect(document.getElementById('mailtoui-button-text-3').textContent).toBe('Yahoo in browser');
});

test('options passed to run() fill the modal', () => {
    expect(document.getElementById('mailtoui-modal-title').textContent).toBe('Write with');
    expect(document.getElementById('mailtoui-button-text-1').textContent).toBe('Gmail');
    expect(document.getElementById('mailtoui-button-text-2').textContent).toBe('Outlook in browser');
    expect(document.getElementById('mailtoui-button-text-copy').textContent).toBe('Copia');
});

test('the footer links to the GitHub repository', () => {
    const footerLink = document.querySelector('.mailtoui-brand a');

    expect(footerLink.getAttribute('href')).toBe('https://github.com/mariordev/mailtoui');
    expect(footerLink.textContent).toBe('Powered by MailtoUI');
});
