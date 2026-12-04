import { expect, test } from 'vitest';
import { readOptionsFromScript } from '../src/options.js';

function scriptWithOptions(optionsJson) {
    const script = document.createElement('script');
    if (optionsJson !== undefined) {
        script.setAttribute('data-options', optionsJson);
    }
    return script;
}

test('reads data-options from the given script element', () => {
    expect(readOptionsFromScript(scriptWithOptions('{ "texts": { "gmail": "Gmail" }, "closeOnSelect": false }'))).toEqual({
        texts: { gmail: 'Gmail' },
        closeOnSelect: false
    });
});

test('gives {} when the script element has no options', () => {
    expect(readOptionsFromScript(scriptWithOptions(undefined))).toEqual({});
    expect(readOptionsFromScript(scriptWithOptions('   '))).toEqual({});
});

test('throws on malformed JSON (issue #10)', () => {
    expect(() => readOptionsFromScript(scriptWithOptions('{ "closeOnSelect": false; }'))).toThrow(
        "MailtoUI: data-options isn't valid JSON"
    );
});

test("throws on JSON that isn't an object", () => {
    expect(() => readOptionsFromScript(scriptWithOptions('[]'))).toThrow('must be a JSON object');
    expect(() => readOptionsFromScript(scriptWithOptions('"x"'))).toThrow('must be a JSON object');
    expect(() => readOptionsFromScript(scriptWithOptions('null'))).toThrow('must be a JSON object');
});
