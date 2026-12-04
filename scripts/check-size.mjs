// Fails when the script-tag build outgrows its budget, so growing it is a decision, not a drift.
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const budgetBytes = 8192;
const builtFile = path.resolve(import.meta.dirname, '../dist/mailtoui-min.js');

// gzip's default level, which is what the budget is stated in.
const gzippedBytes = gzipSync(fs.readFileSync(builtFile), { level: 6 }).length;

console.log(`dist/mailtoui-min.js is ${gzippedBytes} bytes gzipped; the budget is ${budgetBytes}.`);

if (gzippedBytes > budgetBytes) {
    console.error('MailtoUI: the script-tag build is over its size budget.');
    process.exit(1);
}
