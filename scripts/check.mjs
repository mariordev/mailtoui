// The one list of checks, shared by the pre-merge check, CI and prepublishOnly.
import { spawnSync } from 'node:child_process';

const steps = ['lint', 'format:check', 'test', 'build', 'test:package'];
const results = [];

for (const step of steps) {
    // Every step runs even after a failure, so one run reports them all.
    // Through a shell, which finds npm.cmd on Windows. The arguments are fixed, never user input.
    const { status, error } = spawnSync('npm', ['run', step], { stdio: 'inherit', shell: true });
    if (error) {
        console.error(`Couldn't run "npm run ${step}": ${error.message}`);
    }
    results.push({ step, passed: status === 0 });
}

console.log('');
for (const { step, passed } of results) {
    console.log(`${passed ? 'PASS' : 'FAIL'}  ${step}`);
}

process.exit(results.every(({ passed }) => passed) ? 0 : 1);
