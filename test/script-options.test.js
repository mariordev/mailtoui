import { expect, test } from 'vitest';
import { readOptionsFromScript } from '../src/options.js';

test('reads data-options from the given script element', () => {
    const script = document.createElement('script');
    script.setAttribute('data-options', '{ "buttonText1": "Gmail", "autoClose": false }');

    expect(readOptionsFromScript(script)).toEqual({ buttonText1: 'Gmail', autoClose: false });
});

test('gives undefined when the script element has no options', () => {
    expect(readOptionsFromScript(document.createElement('script'))).toBeUndefined();
});
