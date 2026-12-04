import { expect, test } from 'vitest';
import { run } from '../src/index.js';
import { addMailtoLink, closeOpenModal, findModal } from './dom-helpers.js';

const libraryStyleTags = () => document.querySelectorAll('[data-mailtoui-built="styles"]');

test('two runs with different options leave one style tag, first in head', () => {
    document.head.appendChild(document.createElement('meta'));

    run({ linkClass: 'first' });
    run({ linkClass: 'second', texts: { title: 'Another title' } });

    expect(libraryStyleTags()).toHaveLength(1);
    expect(libraryStyleTags()[0].id).toBe('mailtoui-styles');
    expect(document.head.firstElementChild).toBe(libraryStyleTags()[0]);
});

test('the styles name only mailtoui classes, whatever linkClass is', () => {
    run({ linkClass: 'contact' });
    const css = document.getElementById('mailtoui-styles').textContent;

    expect(css).toContain('.mailtoui-modal');
    expect(css).not.toContain('contact');
});

test('two runs keep the same node', () => {
    run();
    const styleTag = document.getElementById('mailtoui-styles');
    document.head.prepend(document.createElement('meta'));

    run({ closeOnSelect: false });

    expect(document.getElementById('mailtoui-styles')).toBe(styleTag);
    expect(document.head.firstElementChild).not.toBe(styleTag);
});

test('with embedStyles off and no dialog open, the styles go at once', () => {
    run();

    run({ embedStyles: false });

    expect(libraryStyleTags()).toHaveLength(0);
});

test('with embedStyles off from the start, no styles are embedded, even at a link click', async () => {
    run({ embedStyles: false });

    addMailtoLink('mailto:a@example.com').click();

    expect(findModal().open).toBe(true);
    expect(libraryStyleTags()).toHaveLength(0);
    await closeOpenModal();
});

test('embedStyles off while the dialog is open keeps the styles until a link click after it closed', async () => {
    run();
    const link = addMailtoLink('mailto:b@example.com');
    link.click();

    run({ embedStyles: false });
    expect(libraryStyleTags()).toHaveLength(1);

    await closeOpenModal();
    expect(libraryStyleTags()).toHaveLength(1);

    link.click();
    expect(libraryStyleTags()).toHaveLength(0);
    await closeOpenModal();
});

test("run() throws on an argument that isn't an options object", () => {
    expect(() => run(null)).toThrow('run() takes an options object, not null');
});
