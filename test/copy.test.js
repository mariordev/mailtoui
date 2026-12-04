import { afterEach, beforeAll, expect, onTestFinished, test, vi } from 'vitest';
import { run } from '../src/index.js';
import { copyAddresses } from '../src/copy.js';
import { addMailtoLink, closeOpenModal, findModal } from './dom-helpers.js';

let link;
const inModal = (selector) => findModal().querySelector(selector);
const copyButton = () => inModal('.mailtoui-copy-button');
const copyIconPaths = () =>
    [...copyButton().querySelectorAll('.mailtoui-copy-icon path')].map((path) => path.getAttribute('d'));

beforeAll(() => {
    link = addMailtoLink('mailto:a@example.com');
    run({ texts: { copied: 'Copiado' } });
});

afterEach(async () => {
    vi.useRealTimers();
    await closeOpenModal();
});

// Issue #20: the copy button threw a ReferenceError on undeclared variables.
test('a copy writes the address, shows a check for 600 ms, and keeps the word', async () => {
    vi.useFakeTimers();
    link.click();
    const onCopy = vi.fn();
    document.addEventListener('mailtoui:copy', onCopy);
    onTestFinished(() => document.removeEventListener('mailtoui:copy', onCopy));
    const copyIcon = copyIconPaths();

    copyButton().click();
    await vi.waitFor(() => expect(copyButton().classList.contains('mailtoui-copy-button-copied')).toBe(true));

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('a@example.com');
    expect(globalThis.lastClickDefaultPrevented).toBe(true);
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(copyIconPaths()).not.toEqual(copyIcon);
    expect(inModal('.mailtoui-copy-label').textContent).toBe('Copy');
    expect(inModal('.mailtoui-copy-status').getAttribute('role')).toBe('status');
    expect(inModal('.mailtoui-copy-status').textContent).toBe('Copiado');

    vi.advanceTimersByTime(600);

    expect(copyButton().classList.contains('mailtoui-copy-button-copied')).toBe(false);
    expect(copyIconPaths()).toEqual(copyIcon);
    expect(inModal('.mailtoui-copy-label').textContent).toBe('Copy');
    expect(inModal('.mailtoui-copy-status').textContent).toBe('');
});

test('the copy button is named by copyLabel', () => {
    link.click();

    expect(copyButton().getAttribute('aria-label')).toBe('Copy address');
});

test('"Copy all" copies every to address, joined with commas and no spaces', async () => {
    addMailtoLink('mailto:a@example.com, b@example.com?to=c@example.com').click();

    expect(inModal('.mailtoui-copy-label').textContent).toBe('Copy all');
    expect(copyButton().getAttribute('aria-label')).toBe('Copy all addresses');

    copyButton().click();

    await vi.waitFor(() =>
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith('a@example.com,b@example.com,c@example.com')
    );
});

test('an empty copy text leaves an icon-only button that keeps its name', () => {
    run({ texts: { copy: '' } });
    onTestFinished(() => run({ texts: { copied: 'Copiado' } }));

    link.click();

    expect(inModal('.mailtoui-copy-label')).toBeNull();
    expect(copyButton().classList.contains('mailtoui-copy-button-icon-only')).toBe(true);
    expect(copyButton().querySelector('svg')).not.toBeNull();
    expect(copyButton().getAttribute('aria-label')).toBe('Copy address');
});

test('a refused copy selects the address, so it can be copied by hand', async () => {
    link.click();
    navigator.clipboard.writeText.mockRejectedValueOnce(new DOMException('Denied', 'NotAllowedError'));

    copyButton().click();

    await vi.waitFor(() => expect(window.getSelection().toString()).toBe('a@example.com'));
});

test('a refused "Copy all" opens the list and selects every address', async () => {
    addMailtoLink('mailto:a@example.com,b@example.com').click();
    navigator.clipboard.writeText.mockRejectedValueOnce(new DOMException('Denied', 'NotAllowedError'));

    copyButton().click();

    await vi.waitFor(() => expect(window.getSelection().toString()).toContain('b@example.com'));
    expect(inModal('.mailtoui-copy-field .mailtoui-recipient-list').hidden).toBe(false);
});

test('a refused copy shows no check and fires no event', async () => {
    link.click();
    navigator.clipboard.writeText.mockRejectedValueOnce(new DOMException('Denied', 'NotAllowedError'));
    const onCopy = vi.fn();
    document.addEventListener('mailtoui:copy', onCopy);
    onTestFinished(() => document.removeEventListener('mailtoui:copy', onCopy));

    await copyAddresses(inModal('.mailtoui-copy-field'), ['a@example.com'], 'Copiado');

    expect(copyButton().classList.contains('mailtoui-copy-button-copied')).toBe(false);
    expect(inModal('.mailtoui-copy-status').textContent).toBe('');
    expect(onCopy).not.toHaveBeenCalled();
});

test('a copy that fails for another reason rejects with a MailtoUI error that keeps the cause', async () => {
    link.click();
    const browserError = new Error('Broken');
    navigator.clipboard.writeText.mockRejectedValueOnce(browserError);

    const copying = copyAddresses(inModal('.mailtoui-copy-field'), ['a@example.com'], 'Copiado');

    await expect(copying).rejects.toThrow("MailtoUI: couldn't copy the addresses: Broken");
    await expect(copying).rejects.toHaveProperty('cause', browserError);
});

test('a refusal after the dialog closed selects nothing', async () => {
    link.click();
    let refuse;
    navigator.clipboard.writeText.mockReturnValueOnce(new Promise((resolve, reject) => (refuse = reject)));
    window.getSelection().removeAllRanges();
    const copying = copyAddresses(inModal('.mailtoui-copy-field'), ['a@example.com'], 'Copiado');

    findModal().close();
    refuse(new DOMException('Denied', 'NotAllowedError'));
    await copying;

    expect(window.getSelection().toString()).toBe('');
});
