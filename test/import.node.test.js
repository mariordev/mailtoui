// @vitest-environment node
import { expect, test } from 'vitest';

test('importing the ESM entry touches no document', async () => {
    const { run } = await import('../src/index.js');

    expect(typeof run).toBe('function');
});

test('destroy() does nothing on a server, where there is no document', async () => {
    const { destroy } = await import('../src/index.js');

    expect(() => destroy()).not.toThrow();
});
