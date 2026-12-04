import { expect, test } from 'vitest';
import { run } from '../src/index.js';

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

test('a site that ships its own stylesheet with the id mailtoui-styles gets none embedded', () => {
    libraryStyleTags()[0].remove();
    const siteStyles = document.createElement('style');
    siteStyles.id = 'mailtoui-styles';
    document.head.appendChild(siteStyles);

    run();

    expect(libraryStyleTags()).toHaveLength(0);
    expect(document.getElementById('mailtoui-styles')).toBe(siteStyles);
});

test("run() throws on an argument that isn't an options object", () => {
    expect(() => run(null)).toThrow('run() takes an options object, not null');
});
