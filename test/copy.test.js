import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink } from './dom-helpers.js';

let link;

beforeAll(() => {
    // 1.x copies with execCommand, which jsdom doesn't implement.
    Object.defineProperty(document, 'execCommand', { configurable: true, writable: true, value: vi.fn(() => true) });
    link = addMailtoLink('mailto:a@example.com');
    run();
});

afterEach(() => {
    vi.useRealTimers();
});

// Issue #20: the copy button threw a ReferenceError on undeclared variables in strict mode.
test('the copy button shows "Copied!" and then restores its text', () => {
    vi.useFakeTimers();
    link.click();
    const copyEvents = vi.fn();
    document.getElementById('mailtoui-email-address').addEventListener('copy', copyEvents);
    const buttonText = document.getElementById('mailtoui-button-text-copy');

    document.getElementById('mailtoui-button-copy').click();

    expect(document.execCommand).toHaveBeenCalledWith('copy');
    expect(copyEvents).toHaveBeenCalledTimes(1);
    expect(buttonText.textContent).toBe('Copied!');

    vi.advanceTimersByTime(600);

    expect(buttonText.textContent).toBe('Copy');
});
