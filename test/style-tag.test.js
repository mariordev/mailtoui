import { expect, test } from 'vitest';
import { run } from '../src/index.js';

const libraryStyleTags = () => document.querySelectorAll('[data-mailtoui-built="styles"]');

test('two runs with different linkClass leave one style tag, first in head', () => {
    document.head.appendChild(document.createElement('meta'));

    run({ linkClass: 'first' });
    run({ linkClass: 'second' });

    expect(libraryStyleTags()).toHaveLength(1);
    expect(libraryStyleTags()[0].id).toBe('second-styles');
    expect(document.head.firstElementChild).toBe(libraryStyleTags()[0]);
});

test('two runs with the same styles keep the same node', () => {
    run({ linkClass: 'same' });
    const styleTag = document.getElementById('same-styles');
    document.head.prepend(document.createElement('meta'));

    run({ linkClass: 'same', title: 'Another title' });

    expect(document.getElementById('same-styles')).toBe(styleTag);
    expect(document.head.firstElementChild).not.toBe(styleTag);
});

test('a site that ships its own stylesheet gets none embedded', () => {
    const siteStyles = document.createElement('style');
    siteStyles.id = 'site-styles';
    document.head.appendChild(siteStyles);

    run({ linkClass: 'site' });

    expect(libraryStyleTags()).toHaveLength(0);
    expect(document.getElementById('site-styles')).toBe(siteStyles);
});

test("run() throws on an argument that isn't an options object", () => {
    expect(() => run(null)).toThrow('run() takes an options object, not null');
});
