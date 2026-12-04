// The one list of checks, shared by the pre-merge check, CI, the Publish workflow, and prepublishOnly.
import { spawnSync } from 'node:child_process';

const steps = ['lint', 'format:check', 'test', 'build', 'test:size', 'test:package', 'docs:build'];
const results = [];

for (const step of steps) {
    // Every step runs even after a failure, so one run reports them all.
    // Through a shell, which finds npm.cmd on Windows and reports a missing npm itself. One
    // command string, since Node deprecates args with shell: true. The steps are fixed.
    const { status } = spawnSync(`npm run ${step}`, { stdio: 'inherit', shell: true });
    results.push({ step, passed: status === 0 });
}

console.log('');
for (const { step, passed } of results) {
    console.log(`${passed ? 'PASS' : 'FAIL'}  ${step}`);
}

process.exit(results.every(({ passed }) => passed) ? 0 : 1);
