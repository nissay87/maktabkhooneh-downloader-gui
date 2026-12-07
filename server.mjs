/**
 * Simple local GUI server for download.mjs (Maktabkhooneh downloader).
 *
 * - No external dependencies (pure Node core modules).
 * - Serves a small web UI (public/) with a start form and live progress.
 * - Spawns `node download.mjs <courseUrl> --user ... --pass ...` per job,
 *   parses its stdout (which is written for humans, including \r-updated
 *   progress bars) into structured events, and pushes them to the browser
 *   over Server-Sent Events (SSE).
 * - "Retry" re-runs the same command. download.mjs already skips files
 *   that exist on disk, so a retry effectively only re-downloads whatever
 *   failed or is still missing.
 *
 * Run: node server.mjs   (then open http://localhost:4680)
 *
 * NOTE: this is meant for local/personal use. The password you type in the
 * form is sent to this server in plain text and kept in memory only for as
 * long as the job exists (used again if you click Retry). Don't expose this
 * server on a public network.
 */

import http from 'http';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// MK_DOWNLOAD_SCRIPT lets the tests swap in a mock downloader.
const DOWNLOAD_SCRIPT = process.env.MK_DOWNLOAD_SCRIPT || path.join(__dirname, 'download.mjs');
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = process.env.PORT || 4680;
// Bind to loopback only: the page takes your password, so it must not be reachable from the LAN.
// Set HOST=0.0.0.0 only if you really know what you are doing.
const HOST = process.env.HOST || '127.0.0.1';

// ---- In-memory job store ----
const jobs = new Map(); // id -> job

function sanitizeName(name) {
    // Mirrors download.mjs's sanitizeName() so we can reconstruct the same
    // chapter-folder names it writes to disk, just from console output.
    return name.replace(/[\/:*?"<>|]/g, ' ').replace(/[\s\u200c\u200f\u202a\u202b]+/g, ' ').trim().slice(0, 150);
}

function stripAnsi(s) {
    return s.replace(/\x1b\[[0-9;]*m/g, '');
}

function newJob(params) {
    const id = crypto.randomUUID();
    const job = {
        id,
        courseUrl: params.courseUrl,
        email: params.email,
        password: params.password, // kept in memory only, never written to disk by this server
        forceLogin: !!params.forceLogin,
        status: 'starting', // starting | running | done | failed
        courseTitle: null,
        outputFolder: null,
        chapters: [], // [{ index, title, order, units: [] }]
        currentChapter: null,
        currentUnitRef: null, // { chapter, unit } — the unit the next progress lines belong to (null while a subtitle/attachment downloads)
        lastUnitRef: null,    // the most recent video unit, so subtitles/attachments can be attached to it
        errors: [],
        summary: null,
        log: [],
        createdAt: Date.now(),
        clients: new Set(),
        child: null,
    };
    jobs.set(id, job);
    return job;
}

function broadcast(job, event, data) {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const res of job.clients) {
        try { res.write(payload); } catch { /* client gone */ }
    }
}

function publicChapters(job) {
    return job.chapters.map(c => ({
        index: c.index, title: c.title, order: c.order,
        units: c.units.map(u => ({ ...u })),
    }));
}

function snapshot(job) {
    return {
        id: job.id,
        courseUrl: job.courseUrl,
        email: job.email,
        forceLogin: job.forceLogin,
        status: job.status,
        courseTitle: job.courseTitle,
        outputFolder: job.outputFolder,
        chapters: publicChapters(job),
        errors: job.errors,
        summary: job.summary,
    };
}

function findOrCreateChapter(job, index, title) {
    let ch = job.chapters.find(c => c.index === index);
    if (!ch) {
        ch = { index, title, order: String(index).padStart(2, '0'), units: [] };
        job.chapters.push(ch);
    } else if (title) {
        ch.title = title;
    }
    return ch;
}

function addUnit(job, chapter, fileName) {
    let unit = chapter.units.find(u => u.fileName === fileName);
    if (!unit) {
        unit = { fileName, status: 'downloading', percent: 0, sizeStr: '', speedStr: '', error: null, retryNote: null, extras: [], savedPath: null };
        chapter.units.push(unit);
    } else {
        unit.status = 'downloading';
        unit.error = null;
        unit.retryNote = null;
    }
    return unit;
}

function computeSavedPath(job, chapter, fileName) {
    if (!job.outputFolder) return null;
    const chapterFolder = `${chapter.order} - ${sanitizeName(chapter.title || '')}`;
    return path.join(job.outputFolder, chapterFolder, fileName);
}

function finishUnit(job, fileName, status, error) {
    // Prefer the unit we know is downloading; otherwise (e.g. a failure before the
    // "Downloading" line was printed) use the chapter currently being processed.
    const ref = job.currentUnitRef;
    const chapter = (ref && ref.unit.fileName === fileName) ? ref.chapter : job.currentChapter;
    if (!chapter) return;
    let unit = chapter.units.find(u => u.fileName === fileName);
    if (!unit) unit = addUnit(job, chapter, fileName);
    unit.status = status;
    if (status === 'done' || status === 'skipped') unit.percent = 100;
    if (error) unit.error = error;
    unit.savedPath = computeSavedPath(job, chapter, fileName);
    broadcast(job, 'unit', { chapterIndex: chapter.index, unit });
}

function addSkippedDirect(job, fileName, reason) {
    const chapter = job.currentChapter || findOrCreateChapter(job, 0, 'Unknown');
    let unit = chapter.units.find(u => u.fileName === fileName);
    if (!unit) {
        unit = { fileName, status: 'skipped', percent: null, sizeStr: '', speedStr: '', error: reason, retryNote: null, extras: [], savedPath: null };
        chapter.units.push(unit);
    } else {
        unit.status = 'skipped';
        unit.error = reason;
    }
    broadcast(job, 'unit', { chapterIndex: chapter.index, unit });
}

function handleLine(job, rawLine) {
    const line = stripAnsi(rawLine).trim();
    if (!line) return;
    job.log.push(line);
    if (job.log.length > 3000) job.log.shift();
    broadcast(job, 'log', { line });

    let m;

    if ((m = line.match(/^📁 Output folder: (.+)$/))) {
        job.outputFolder = m[1].trim();
        broadcast(job, 'meta', { outputFolder: job.outputFolder });
        return;
    }
    if ((m = line.match(/^📚 Course slug: (.+)$/))) {
        job.courseTitle = m[1].trim();
        broadcast(job, 'meta', { courseTitle: job.courseTitle });
        return;
    }
    if ((m = line.match(/^🔐 Auth check: (.+)$/))) {
        broadcast(job, 'auth', { text: m[1].trim() });
        return;
    }
    if ((m = line.match(/^📖 Chapter (\d+)\/(\d+): (.+)$/))) {
        const index = parseInt(m[1], 10);
        const chapter = findOrCreateChapter(job, index, m[3].trim());
        job.currentChapter = chapter;
        job.currentUnitRef = null;
        broadcast(job, 'chapter', { index: chapter.index, title: chapter.title, order: chapter.order });
        return;
    }
    if ((m = line.match(/^📥 Downloading: (.+)$/))) {
        const chapter = job.currentChapter || findOrCreateChapter(job, 0, 'Unknown');
        const fileName = m[1].trim();
        const unit = addUnit(job, chapter, fileName);
        job.currentUnitRef = { chapter, unit };
        job.lastUnitRef = job.currentUnitRef;
        broadcast(job, 'unit', { chapterIndex: chapter.index, unit });
        return;
    }
    // Subtitles and attachments print their own progress bars; don't let those
    // overwrite the finished video's bar. Remember them as "extras" instead.
    if ((m = line.match(/^(?:📝 Subtitle|📎 Attachment): (.+)$/))) {
        job.currentUnitRef = null;
        return;
    }
    if ((m = line.match(/^✅ (SUBTITLE|ATTACHMENT): (.+)$/))) {
        const ref = job.lastUnitRef;
        if (ref) {
            ref.unit.extras.push({ kind: m[1].toLowerCase(), name: m[2].trim() });
            broadcast(job, 'unit', { chapterIndex: ref.chapter.index, unit: ref.unit });
        }
        return;
    }
    // download.mjs prints "⚠️ Retry 1/3 for <file> after error: <msg>" before re-trying a file.
    if ((m = line.match(/^⚠️ Retry (\d+)\/(\d+) for (.+?) after error: (.+)$/))) {
        const ref = job.currentUnitRef;
        if (ref) {
            ref.unit.retryNote = `Retry ${m[1]}/${m[2]}: ${m[4].trim()}`;
            broadcast(job, 'unit', { chapterIndex: ref.chapter.index, unit: ref.unit });
        }
        return;
    }
    if (line.includes('⬇️') && line.includes('[')) {
        const pm = line.match(/⬇️\s*\[[█░]*\]\s*(\S+)\s{2,}(.+)$/);
        if (pm && job.currentUnitRef) {
            const pctStr = pm[1];
            const segs = pm[2].split(/\s{2,}/).filter(s => s !== '' && s !== '-');
            const { chapter, unit } = job.currentUnitRef;
            unit.percent = pctStr === '--%' ? null : parseFloat(pctStr);
            unit.sizeStr = segs[0] || '';
            unit.speedStr = segs[1] || '';
            broadcast(job, 'progress', {
                chapterIndex: chapter.index, fileName: unit.fileName,
                percent: unit.percent, sizeStr: unit.sizeStr, speedStr: unit.speedStr,
            });
        }
        return;
    }
    if ((m = line.match(/^✅ DOWNLOADED: (.+)$/))) {
        finishUnit(job, m[1].trim(), 'done');
        return;
    }
    if ((m = line.match(/^🟡 SKIP exists: (.+)$/))) {
        finishUnit(job, m[1].trim(), 'skipped');
        return;
    }
    if ((m = line.match(/^❌ FAIL (.+?): (.+)$/))) {
        finishUnit(job, m[1].trim(), 'failed', m[2].trim());
        return;
    }
    if ((m = line.match(/^(?:⚠️ )?🔒 Locked\/No access: (.+)$/))) {
        addSkippedDirect(job, m[1].trim(), 'Locked / no access');
        return;
    }
    if ((m = line.match(/^(?:⚠️ )?⚠️ Could not fetch video for: (.+?) [—-] (.+)$/))) {
        addSkippedDirect(job, m[1].trim(), m[2].trim());
        return;
    }
    if ((m = line.match(/^(?:⚠️ )?No video source found for: (.+)$/))) {
        addSkippedDirect(job, m[1].trim(), 'No video source found');
        return;
    }
    if ((m = line.match(/^📊 Total lecture units: (\d+)$/))) {
        job.summary = job.summary || {};
        job.summary.total = parseInt(m[1], 10);
        return;
    }
    if ((m = line.match(/^✅ Downloaded: (\d+)$/))) {
        job.summary = job.summary || {};
        job.summary.downloaded = parseInt(m[1], 10);
        return;
    }
    if ((m = line.match(/^🟡 Skipped: (\d+)$/))) {
        job.summary = job.summary || {};
        job.summary.skipped = parseInt(m[1], 10);
        return;
    }
    if ((m = line.match(/^❌ Failed: (\d+)$/))) {
        job.summary = job.summary || {};
        job.summary.failed = parseInt(m[1], 10);
        broadcast(job, 'summary', job.summary);
        return;
    }
    if ((m = line.match(/^⚠️ (Inline login failed: .+|No usable session found.+)$/))) {
        job.errors.push(m[1]);
        broadcast(job, 'error', { message: m[1] });
        return;
    }
    if (line.startsWith('❌')) {
        const msg = line.replace(/^❌\s*/, '');
        job.errors.push(msg);
        broadcast(job, 'error', { message: msg });
        return;
    }
}

function runJob(job) {
    job.status = 'running';
    broadcast(job, 'status', { status: job.status });

    const args = [DOWNLOAD_SCRIPT, job.courseUrl, '--user', job.email, '--pass', job.password];
    if (job.forceLogin) args.push('--force-login');

    const child = spawn(process.execPath, args, { cwd: __dirname });
    job.child = child;

    let buf = '';
    const onChunk = (chunk) => {
        buf += chunk.toString('utf8');
        let idx;
        // download.mjs writes progress with \r and regular lines with \n
        while ((idx = buf.search(/[\r\n]/)) !== -1) {
            const rawLine = buf.slice(0, idx);
            buf = buf.slice(idx + 1);
            handleLine(job, rawLine);
        }
    };
    child.stdout.on('data', onChunk);
    child.stderr.on('data', onChunk);

    child.on('close', (code) => {
        if (buf.trim()) handleLine(job, buf);
        buf = '';
        job.child = null;
        job.status = code === 0 ? 'done' : 'failed';
        broadcast(job, 'status', { status: job.status, code });
    });
    child.on('error', (err) => {
        job.child = null;
        job.status = 'failed';
        job.errors.push('Failed to start process: ' + err.message);
        broadcast(job, 'error', { message: err.message });
        broadcast(job, 'status', { status: job.status });
    });
}

// ---- Tiny HTTP framework bits ----
function sendJson(res, status, obj) {
    const body = JSON.stringify(obj);
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
    res.end(body);
}

function readJson(req) {
    return new Promise((resolve, reject) => {
        let data = '';
        req.on('data', c => { data += c; if (data.length > 1_000_000) req.destroy(); });
        req.on('end', () => {
            try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); }
        });
        req.on('error', reject);
    });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
function serveFile(res, filePath) {
    fs.readFile(filePath, (err, data) => {
        if (err) { res.writeHead(404); return res.end('Not found'); }
        const ext = path.extname(filePath);
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(data);
    });
}

const server = http.createServer(async (req, res) => {
    let url;
    try { url = new URL(req.url, `http://${req.headers.host}`); }
    catch { res.writeHead(400); return res.end('Bad request'); }

    try {
        if (req.method === 'GET' && url.pathname === '/') return serveFile(res, path.join(PUBLIC_DIR, 'index.html'));
        if (req.method === 'GET' && url.pathname === '/app.js') return serveFile(res, path.join(PUBLIC_DIR, 'app.js'));
        if (req.method === 'GET' && url.pathname === '/style.css') return serveFile(res, path.join(PUBLIC_DIR, 'style.css'));

        if (req.method === 'GET' && url.pathname === '/api/jobs') {
            return sendJson(res, 200, Array.from(jobs.values()).map(j => ({
                id: j.id, courseUrl: j.courseUrl, email: j.email, status: j.status,
                courseTitle: j.courseTitle, createdAt: j.createdAt,
            })).sort((a, b) => b.createdAt - a.createdAt));
        }

        const jobIdMatch = url.pathname.match(/^\/api\/jobs\/([^/]+)(\/stream|\/retry)?$/);
        if (jobIdMatch) {
            const job = jobs.get(jobIdMatch[1]);
            const suffix = jobIdMatch[2];

            if (req.method === 'GET' && !suffix) {
                if (!job) return sendJson(res, 404, { error: 'Job not found' });
                return sendJson(res, 200, snapshot(job));
            }
            if (req.method === 'GET' && suffix === '/stream') {
                if (!job) { res.writeHead(404); return res.end(); }
                res.writeHead(200, {
                    'Content-Type': 'text/event-stream; charset=utf-8',
                    'Cache-Control': 'no-cache',
                    Connection: 'keep-alive',
                });
                res.write(`event: init\ndata: ${JSON.stringify(snapshot(job))}\n\n`);
                job.clients.add(res);
                const ping = setInterval(() => { try { res.write(': ping\n\n'); } catch { } }, 25000);
                req.on('close', () => { clearInterval(ping); job.clients.delete(res); });
                return;
            }
            if (req.method === 'POST' && suffix === '/retry') {
                if (!job) return sendJson(res, 404, { error: 'Job not found' });
                if (job.child) return sendJson(res, 409, { error: 'Job is already running' });
                let body = {};
                try { body = await readJson(req); } catch { }
                if (typeof body.forceLogin === 'boolean') job.forceLogin = body.forceLogin;
                job.errors = [];
                job.summary = null;
                job.currentUnitRef = null;
                runJob(job);
                return sendJson(res, 200, { ok: true });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/jobs') {
            let body;
            try { body = await readJson(req); } catch { return sendJson(res, 400, { error: 'Invalid JSON body' }); }
            if (!body.courseUrl || !body.email || !body.password) {
                return sendJson(res, 400, { error: 'courseUrl, email and password are required' });
            }
            const job = newJob(body);
            runJob(job);
            return sendJson(res, 200, { id: job.id });
        }

        res.writeHead(404); res.end('Not found');
    } catch (e) {
        sendJson(res, 500, { error: e.message });
    }
});

server.listen(PORT, HOST, () => {
    console.log(`Maktabkhooneh downloader GUI running at http://${HOST === '127.0.0.1' ? 'localhost' : HOST}:${PORT}`);
});
