/**
 * End-to-end smoke test (no dependencies, no network):
 * starts server.mjs on a free port with the mock downloader, creates a job over
 * the HTTP API, waits for it to finish and asserts what the parser produced.
 *
 *   node test/smoke.mjs      (or: npm test)
 */
import { spawn } from 'child_process';
import assert from 'assert/strict';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4781;
const base = `http://localhost:${PORT}`;

const server = spawn(process.execPath, [path.join(root, 'server.mjs')], {
    cwd: root,
    env: { ...process.env, PORT, MK_DOWNLOAD_SCRIPT: path.join(root, 'test', 'mock-download.mjs') },
    stdio: 'ignore',
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
    for (let i = 0; i < 40; i++) { try { await fetch(base + '/'); break; } catch { await sleep(100); } }

    const created = await (await fetch(base + '/api/jobs', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseUrl: 'https://maktabkhooneh.org/course/sample-mk1/', email: 't@example.com', password: 'x' }),
    })).json();
    assert.ok(created.id, 'job id returned');

    let job;
    for (let i = 0; i < 100; i++) {
        job = await (await fetch(`${base}/api/jobs/${created.id}`)).json();
        if (job.status === 'done' || job.status === 'failed') break;
        await sleep(100);
    }

    assert.equal(job.status, 'done');
    assert.equal(job.chapters.length, 2);
    const [c1, c2] = job.chapters;
    assert.equal(c1.title, 'Introduction');

    const welcome = c1.units.find((u) => u.fileName.startsWith('01'));
    assert.equal(welcome.status, 'done');
    assert.equal(welcome.percent, 100, 'subtitle progress must not overwrite the finished video bar');
    assert.deepEqual(welcome.extras, [{ kind: 'subtitle', name: '01 - Welcome.vtt' }]);
    assert.match(welcome.savedPath, /01 - Introduction[\\/]01 - Welcome\.mp4$/);

    const setup = c1.units.find((u) => u.fileName.startsWith('02'));
    assert.equal(setup.status, 'failed');
    assert.match(setup.error, /HTTP 403/);

    const locked = c2.units.find((u) => u.fileName.startsWith('01'));
    assert.equal(locked.status, 'skipped');
    assert.equal(locked.error, 'Locked / no access', 'warn-prefixed lock lines must be parsed');

    assert.equal(c2.units.find((u) => u.fileName.startsWith('02')).status, 'skipped');
    assert.equal(c2.units.find((u) => u.fileName.startsWith('03')).status, 'done');
    const broken = c2.units.find((u) => u.fileName.startsWith('04'));
    assert.equal(broken.status, 'failed', 'a failure with no Downloading line lands in the current chapter');
    assert.equal(c1.units.length, 2);
    assert.deepEqual(job.summary, { total: 5, downloaded: 2, skipped: 2, failed: 2 });

    console.log('smoke test passed ✔');
} catch (e) {
    console.error('smoke test FAILED:', e.message);
    process.exitCode = 1;
} finally {
    server.kill();
}
