import { afterEach, beforeAll, expect, onTestFinished, test, vi } from 'vitest';
import { run } from '../src/index.js';
import { copyEmailAddress } from '../src/modal.js';
import { addMailtoLink, closeOpenModal } from './dom-helpers.js';

let link;
const byId = (id) => document.getElementById(id);

beforeAll(() => {
    link = addMailtoLink('mailto:a@example.com');
    run({ buttonTextCopyAction: 'Copiado!' });
});

afterEach(() => {
    closeOpenModal();
    vi.useRealTimers();
});

// Issue #20: the copy button threw a ReferenceError on undeclared variables.
test('a copy writes the address, shows the copied state, and then restores the button', async () => {
    vi.useFakeTimers();
    link.click();
    const onCopy = vi.fn();
    document.addEventListener('mailtoui:copy', onCopy);
    onTestFinished(() => document.removeEventListener('mailtoui:copy', onCopy));
    const iconSpan = byId('mailtoui-button-icon-copy');
    const iconSpanBefore = iconSpan.outerHTML;

    byId('mailtoui-button-copy').click();
    await vi.waitFor(() => expect(byId('mailtoui-button-text-copy').textContent).toBe('Copiado!'));

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('a@example.com');
    expect(globalThis.lastClickDefaultPrevented).toBe(true);
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(byId('mailtoui-button-copy').classList.contains('mailtoui-button-copy-clicked')).toBe(true);
    expect(byId('mailtoui-copy-status').getAttribute('role')).toBe('status');
    expect(byId('mailtoui-copy-status').textContent).toBe('Copiado!');

    vi.advanceTimersByTime(600);

    expect(byId('mailtoui-copy-status').textContent).toBe('');

    expect(byId('mailtoui-button-text-copy').textContent).toBe('Copy');
    expect(byId('mailtoui-button-copy').classList.contains('mailtoui-button-copy-clicked')).toBe(false);
    expect(iconSpan.outerHTML).toBe(iconSpanBefore);
});

test('a refused copy selects the address, so it can be copied by hand', async () => {
    link.click();
    navigator.clipboard.writeText.mockRejectedValueOnce(new DOMException('Denied', 'NotAllowedError'));

    byId('mailtoui-button-copy').click();

    await vi.waitFor(() => expect(window.getSelection().toString()).toBe('a@example.com'));
});

test('a refused copy shows no copied state and fires no event', async () => {
    link.click();
    navigator.clipboard.writeText.mockRejectedValueOnce(new DOMException('Denied', 'NotAllowedError'));
    const onCopy = vi.fn();
    document.addEventListener('mailtoui:copy', onCopy);
    onTestFinished(() => document.removeEventListener('mailtoui:copy', onCopy));

    await copyEmailAddress(byId('mailtoui-button-copy'), byId('mailtoui-button-text-copy'), byId('mailtoui-email-address'));

    expect(byId('mailtoui-button-text-copy').textContent).toBe('Copy');
    expect(byId('mailtoui-copy-status').textContent).toBe('');
    expect(onCopy).not.toHaveBeenCalled();
});

test('a copy that fails for another reason still rejects', async () => {
    link.click();
    navigator.clipboard.writeText.mockRejectedValueOnce(new Error('Broken'));

    await expect(
        copyEmailAddress(byId('mailtoui-button-copy'), byId('mailtoui-button-text-copy'), byId('mailtoui-email-address'))
    ).rejects.toThrow('Broken');
});

test('a refusal after the modal closed selects nothing', async () => {
    link.click();
    let refuse;
    navigator.clipboard.writeText.mockReturnValueOnce(new Promise((resolve, reject) => (refuse = reject)));
    window.getSelection().removeAllRanges();
    const copying = copyEmailAddress(
        byId('mailtoui-button-copy'),
        byId('mailtoui-button-text-copy'),
        byId('mailtoui-email-address')
    );

    closeOpenModal();
    refuse(new DOMException('Denied', 'NotAllowedError'));
    await copying;

    expect(window.getSelection().toString()).toBe('');
});
