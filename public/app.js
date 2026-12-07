const form = document.getElementById('start-form');
const startBtn = document.getElementById('start-btn');
const jobsEl = document.getElementById('jobs');

const jobTpl = document.getElementById('job-template');
const chapterTpl = document.getElementById('chapter-template');
const unitTpl = document.getElementById('unit-template');

const jobEls = new Map(); // jobId -> { root, chaptersEl, chapterEls: Map, unitEls: Map, logPre, ... }

function statusLabel(status) {
  return { starting: 'starting…', running: 'downloading…', done: 'complete', failed: 'stopped' }[status] || status;
}
function unitStatusLabel(status) {
  return { pending: 'pending', downloading: 'downloading…', done: 'done', skipped: 'skipped', failed: 'failed' }[status] || status;
}

function createJobCard(job) {
  const node = jobTpl.content.firstElementChild.cloneNode(true);
  jobsEl.prepend(node);

  const refs = {
    root: node,
    courseEl: node.querySelector('.job-course'),
    urlEl: node.querySelector('.job-url'),
    statusEl: node.querySelector('.job-status'),
    retryBtn: node.querySelector('.retry-job-btn'),
    outputEl: node.querySelector('.job-output'),
    errorsEl: node.querySelector('.job-errors'),
    summaryEl: node.querySelector('.job-summary'),
    chaptersEl: node.querySelector('.chapters'),
    logPre: node.querySelector('.log-pre'),
    jobId: job.id,
    chapterEls: new Map(), // index -> { el, unitsEl }
    unitEls: new Map(),    // "chapterIndex::fileName" -> li element
  };

  refs.urlEl.textContent = job.courseUrl;
  refs.courseEl.textContent = job.email;

  refs.retryBtn.addEventListener('click', () => retryJob(job.id, refs));

  jobEls.set(job.id, refs);
  return refs;
}

function setJobStatus(refs, status) {
  refs.statusEl.textContent = statusLabel(status);
  refs.statusEl.dataset.s = status;
  refs.retryBtn.disabled = status === 'running' || status === 'starting';
}

function getChapterEl(refs, chapterIndex, title) {
  let entry = refs.chapterEls.get(chapterIndex);
  if (!entry) {
    const node = chapterTpl.content.firstElementChild.cloneNode(true);
    node.querySelector('.chapter-title').textContent = title || `Chapter ${chapterIndex}`;
    refs.chaptersEl.appendChild(node);
    entry = { el: node, unitsEl: node.querySelector('.units') };
    refs.chapterEls.set(chapterIndex, entry);
  } else if (title) {
    entry.el.querySelector('.chapter-title').textContent = title;
  }
  return entry;
}

function getUnitEl(refs, chapterIndex, chapterTitle, unit) {
  const key = `${chapterIndex}::${unit.fileName}`;
  let li = refs.unitEls.get(key);
  if (!li) {
    const chapterEntry = getChapterEl(refs, chapterIndex, chapterTitle);
    li = unitTpl.content.firstElementChild.cloneNode(true);
    li.querySelector('.unit-name').textContent = unit.fileName;
    // download.mjs works per course, so retrying one session re-runs the job:
    // everything already on disk is skipped and only missing files download.
    li.querySelector('.unit-retry-btn').addEventListener('click', () => retryJob(refs.jobId, refs));
    chapterEntry.unitsEl.appendChild(li);
    refs.unitEls.set(key, li);
  }
  return li;
}

function renderUnit(refs, chapterIndex, chapterTitle, unit) {
  const li = getUnitEl(refs, chapterIndex, chapterTitle, unit);
  li.dataset.status = unit.status;
  li.querySelector('.unit-status-label').textContent = unitStatusLabel(unit.status);

  // A skipped lecture with a reason (locked, no video) never downloaded: keep its bar empty.
  const skippedWithReason = unit.status === 'skipped' && !unit.savedPath && unit.error;
  const pct = skippedWithReason ? 0 : (unit.percent == null ? (unit.status === 'done' || unit.status === 'skipped' ? 100 : 0) : unit.percent);
  li.querySelector('.bar-fill').style.width = `${Math.max(0, Math.min(100, pct))}%`;

  const metaParts = [];
  if (unit.percent != null) metaParts.push(`${unit.percent.toFixed ? unit.percent.toFixed(1) : unit.percent}%`);
  if (unit.sizeStr) metaParts.push(unit.sizeStr);
  if (unit.speedStr && unit.speedStr !== '-') metaParts.push(unit.speedStr);
  li.querySelector('.unit-meta').textContent = metaParts.join('  ·  ');

  const savedEl = li.querySelector('.unit-saved');
  savedEl.textContent = unit.savedPath ? `Saved to: ${unit.savedPath}` : (unit.status === 'skipped' ? (unit.error || 'Already downloaded') : '');

  const errEl = li.querySelector('.unit-error');
  errEl.textContent = unit.error || '';

  // "Retry 1/3: HTTP 403" while download.mjs is re-trying this file on its own
  const noteEl = li.querySelector('.unit-note');
  noteEl.textContent = unit.status === 'downloading' && unit.retryNote ? unit.retryNote : '';

  // subtitles / attachments saved next to the video
  const extrasEl = li.querySelector('.unit-extras');
  extrasEl.replaceChildren(...(unit.extras || []).map((x) => {
    const item = document.createElement('li');
    item.textContent = `${x.kind === 'subtitle' ? 'Subtitle' : 'Attachment'}: ${x.name}`;
    return item;
  }));
}

function renderChaptersFromSnapshot(refs, chapters) {
  for (const chapter of chapters) {
    for (const unit of chapter.units) {
      renderUnit(refs, chapter.index, chapter.title, unit);
    }
  }
}

function renderSummary(refs, summary) {
  if (!summary) { refs.summaryEl.textContent = ''; return; }
  const parts = [];
  if (summary.total != null) parts.push(`total <b>${summary.total}</b>`);
  if (summary.downloaded != null) parts.push(`downloaded <b>${summary.downloaded}</b>`);
  if (summary.skipped != null) parts.push(`skipped <b>${summary.skipped}</b>`);
  if (summary.failed != null) parts.push(`failed <b>${summary.failed}</b>`);
  refs.summaryEl.innerHTML = parts.join('  ·  ');
}

function addErrorLine(refs, message) {
  const div = document.createElement('div');
  div.className = 'job-error-line';
  div.textContent = message;
  refs.errorsEl.appendChild(div);
}

function appendLog(refs, line) {
  refs.logPre.textContent += line + '\n';
  refs.logPre.scrollTop = refs.logPre.scrollHeight;
}

function connectStream(jobId, refs) {
  const es = new EventSource(`/api/jobs/${jobId}/stream`);

  es.addEventListener('init', (ev) => {
    const snap = JSON.parse(ev.data);
    setJobStatus(refs, snap.status);
    if (snap.courseTitle) refs.courseEl.textContent = snap.courseTitle;
    if (snap.outputFolder) refs.outputEl.textContent = snap.outputFolder;
    refs.errorsEl.innerHTML = '';
    (snap.errors || []).forEach(m => addErrorLine(refs, m));
    renderChaptersFromSnapshot(refs, snap.chapters || []);
    renderSummary(refs, snap.summary);
  });

  es.addEventListener('status', (ev) => setJobStatus(refs, JSON.parse(ev.data).status));

  es.addEventListener('meta', (ev) => {
    const d = JSON.parse(ev.data);
    if (d.courseTitle) refs.courseEl.textContent = d.courseTitle;
    if (d.outputFolder) refs.outputEl.textContent = d.outputFolder;
  });

  es.addEventListener('chapter', (ev) => {
    const d = JSON.parse(ev.data);
    getChapterEl(refs, d.index, d.title);
  });

  es.addEventListener('unit', (ev) => {
    const d = JSON.parse(ev.data);
    renderUnit(refs, d.chapterIndex, null, d.unit);
  });

  es.addEventListener('progress', (ev) => {
    const d = JSON.parse(ev.data);
    renderUnit(refs, d.chapterIndex, null, { fileName: d.fileName, status: 'downloading', percent: d.percent, sizeStr: d.sizeStr, speedStr: d.speedStr, error: null, savedPath: null });
  });

  es.addEventListener('summary', (ev) => renderSummary(refs, JSON.parse(ev.data)));

  es.addEventListener('error', (ev) => {
    if (!ev.data) return; // native connection-error events have no data
    const d = JSON.parse(ev.data);
    addErrorLine(refs, d.message);
  });

  es.addEventListener('log', (ev) => appendLog(refs, JSON.parse(ev.data).line));

  refs._es = es;
}

async function retryJob(jobId, refs) {
  refs.retryBtn.disabled = true;
  refs.errorsEl.innerHTML = '';
  try {
    const r = await fetch(`/api/jobs/${jobId}/retry`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    if (!r.ok) {
      const d = await r.json().catch(() => ({}));
      addErrorLine(refs, d.error || 'Could not restart the download.');
      refs.retryBtn.disabled = false;
    }
  } catch {
    addErrorLine(refs, 'Could not reach the server to retry.');
    refs.retryBtn.disabled = false;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  startBtn.disabled = true;
  const courseUrl = document.getElementById('courseUrl').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const forceLogin = document.getElementById('forceLogin').checked;

  try {
    const r = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseUrl, email, password, forceLogin }),
    });
    const data = await r.json();
    if (!r.ok) {
      alert(data.error || 'Could not start the download.');
      return;
    }
    const refs = createJobCard({ id: data.id, courseUrl, email });
    setJobStatus(refs, 'starting');
    connectStream(data.id, refs);
    form.reset();
  } catch (err) {
    alert('Could not reach the server: ' + err.message);
  } finally {
    startBtn.disabled = false;
  }
});

// Re-attach to jobs that are still alive on the server after a page reload.
(async function restoreJobs() {
  try {
    const list = await (await fetch('/api/jobs')).json();
    for (const j of list.slice().reverse()) {
      const snap = await (await fetch(`/api/jobs/${j.id}`)).json();
      const refs = createJobCard({ id: snap.id, courseUrl: snap.courseUrl, email: snap.email });
      connectStream(snap.id, refs);
    }
  } catch { /* server not reachable yet: nothing to restore */ }
})();
