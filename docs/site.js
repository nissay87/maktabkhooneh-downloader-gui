/* Project site behaviour: copy buttons, OS tabs, and the live demo.
   The demo imitates the real GUI; no network access, nothing is downloaded.
   Works for both pages: <html lang="en"> and <html lang="fa">. */

const LANG = (document.documentElement.lang || 'en').startsWith('fa') ? 'fa' : 'en';
const T = {
  en: {
    copy: 'Copy', copied: 'Copied', manual: 'Press Ctrl+C',
    waiting: 'waiting', run: 'downloading…', done: 'done', failed: 'failed', complete: 'complete', stopped: 'stopped',
    retryBtn: 'Retry this session', savedFmt: (p) => 'Saved to: ' + p, retryNote: 'Retry 1/3: HTTP 403',
    ch1: 'Introduction', ch2: 'Wait statistics',
    sum: (d, s, f) => `downloaded <b>${d}</b> · skipped <b>${s}</b> · failed <b>${f}</b>`,
    hintFail: 'One session failed. Press “Retry this session” (the real GUI re-runs the job and only the missing file downloads).',
    hintRetry: 'Finished lectures are skipped; only the failed one is fetched again.',
    hintDone: 'All three sessions are on disk, each with its path.',
  },
  fa: {
    copy: 'کپی', copied: 'کپی شد', manual: 'Ctrl+C بزنید',
    waiting: 'در انتظار', run: 'در حال دانلود…', done: 'انجام شد', failed: 'ناموفق', complete: 'کامل شد', stopped: 'متوقف شد',
    retryBtn: 'تلاش دوباره برای این جلسه', savedFmt: (p) => 'ذخیره شد در: \u2066' + p + '\u2069', retryNote: 'تلاش مجدد ۱ از ۳: HTTP 403',
    ch1: 'مقدمه', ch2: 'آمار انتظار',
    sum: (d, s, f) => `دانلود شده <b>${d}</b> · ردشده <b>${s}</b> · ناموفق <b>${f}</b>`,
    hintFail: 'یک جلسه ناموفق بود. «تلاش دوباره برای این جلسه» را بزنید (در برنامهٔ واقعی کار دوباره اجرا می‌شود و فقط فایل ناقص دانلود می‌شود).',
    hintRetry: 'جلسه‌های تمام‌شده رد می‌شوند و فقط جلسهٔ ناموفق دوباره گرفته می‌شود.',
    hintDone: 'هر سه جلسه روی دیسک هستند و مسیر هرکدام نمایش داده شده است.',
  },
}[LANG];

// ---------- copy buttons on every <pre> and the hero command ----------
function wireCopy(btn, getText) {
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(getText()); btn.textContent = T.copied; }
    catch { btn.textContent = T.manual; }
    setTimeout(() => (btn.textContent = T.copy), 1600);
  });
}
document.querySelectorAll('pre').forEach((pre) => {
  const b = document.createElement('button');
  b.className = 'copy'; b.type = 'button'; b.textContent = T.copy;
  b.setAttribute('aria-label', T.copy);
  pre.appendChild(b);
  wireCopy(b, () => pre.querySelector('code').innerText);
});
document.querySelectorAll('[data-copy]').forEach((b) => wireCopy(b, () => b.dataset.copy));

// ---------- OS tabs ----------
document.querySelectorAll('.os').forEach((group) => {
  const tabs = group.querySelectorAll('button');
  const panels = group.parentElement.querySelectorAll('.ospanel');
  tabs.forEach((t) => t.addEventListener('click', () => {
    tabs.forEach((x) => x.setAttribute('aria-selected', String(x === t)));
    panels.forEach((p) => (p.hidden = p.dataset.os !== t.dataset.os));
  }));
});

// ---------- live demo ----------
(function demo() {
  const root = document.getElementById('demo');
  if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = root) => r.querySelector(s);
  const hint = (t) => { document.getElementById('demo-hint').textContent = t; }; // caption lives outside #demo

  const BASE = '~/maktabkhooneh-downloader-gui/download/sql-server-tuning-mk6185';
  const items = [
    { id: 'r1', chapter: 'ch1', file: '01 - Welcome.mp4', mb: 48.2, failAt: null, path: '/01 - Introduction/01 - Welcome.mp4' },
    { id: 'r2', chapter: null, file: '02 - Setup.mp4', mb: 63.7, failAt: 0.31, path: '/01 - Introduction/02 - Setup.mp4' },
    { id: 'r3', chapter: 'ch2', file: '01 - Indexes.mp4', mb: 120.5, failAt: null, path: '/02 - Wait statistics/01 - Indexes.mp4' },
  ];
  const state = { run: 0, retryUsed: false, timers: [], raf: [] };

  function build() {
    const list = $('#demo-list');
    list.innerHTML = '';
    items.forEach((it) => {
      if (it.chapter) { const h = document.createElement('div'); h.className = 'demo-chapter'; h.textContent = T[it.chapter]; list.appendChild(h); }
      const row = document.createElement('div');
      row.className = 'row'; row.id = it.id; row.dataset.s = 'wait';
      row.innerHTML = '<div class="row-top"><span class="row-name"></span><span class="row-meta"></span><span class="pill">'+T.waiting+'</span></div>' +
        '<div class="bar"><i></i></div><p class="row-note"></p><p class="row-info"></p>' +
        '<button type="button" class="row-retry">'+T.retryBtn+'</button>';
      $('.row-name', row).textContent = it.file;
      $('.row-retry', row).addEventListener('click', () => retry());
      list.appendChild(row);
    });
  }

  function set(it, s, o = {}) {
    const row = document.getElementById(it.id);
    row.dataset.s = s;
    const pill = $('.pill', row);
    pill.className = 'pill ' + ({ run: 'run', done: 'done', fail: 'fail', wait: '' }[s] || '');
    pill.textContent = { wait: T.waiting, run: T.run, done: T.done, fail: T.failed }[s];
    if (o.pct != null) {
      $('.bar > i', row).style.width = o.pct + '%';
      $('.row-meta', row).textContent = s === 'fail' ? '' : `${o.pct.toFixed(1)}% · ${(it.mb * o.pct / 100).toFixed(1)} / ${it.mb.toFixed(1)} MB · 2.4 MB/s`;
    }
    if (o.note !== undefined) $('.row-note', row).textContent = o.note;
    if (o.info !== undefined) $('.row-info', row).textContent = o.info;
  }

  function status(text, cls, summary) {
    const p = $('#demo-status'); p.textContent = text; p.className = 'pill ' + cls;
    $('#demo-summary').innerHTML = summary;
  }
  const later = (fn, ms) => state.timers.push(setTimeout(fn, ms));
  const clearAll = () => { state.timers.forEach(clearTimeout); state.raf.forEach(cancelAnimationFrame); state.timers = []; state.raf = []; };

  // animate one row from..to over ms, then call done
  function tween(it, from, to, ms, done) {
    if (reduce) { set(it, 'run', { pct: to * 100 }); return done(); }
    const t0 = performance.now();
    (function tick(now) {
      const k = Math.min(1, (now - t0) / ms);
      set(it, 'run', { pct: (from + (to - from) * k) * 100 });
      if (k < 1) state.raf.push(requestAnimationFrame(tick)); else done();
    })(t0);
  }

  const summary = T.sum;

  function start() {
    clearAll(); build(); state.retryUsed = false;
    $('#demo-replay').hidden = true;
    status(T.run, 'run', summary(0, 0, 0));
    const [a, b, c] = items;
    set(a, 'run', { pct: 0 });
    tween(a, 0, 1, 2200, () => {
      set(a, 'done', { pct: 100, info: T.savedFmt(BASE + a.path) });
      later(() => {
        set(b, 'run', { pct: 0 });
        tween(b, 0, b.failAt, 1500, () => {
          set(b, 'fail', { info: 'HTTP 403 [server=ArvanCloud]', pct: b.failAt * 100 });
          status(T.run, 'run', summary(1, 0, 1));
          later(() => {
            set(c, 'run', { pct: 0 });
            tween(c, 0, 1, 3000, () => {
              set(c, 'done', { pct: 100, info: T.savedFmt(BASE + c.path) });
              status(T.stopped, 'fail', summary(2, 0, 1));
              hint(T.hintFail);
            });
          }, 500);
        });
      }, 350);
    });
  }

  function retry() {
    if (state.retryUsed) return;
    state.retryUsed = true;
    const b = items[1];
    status(T.run, 'run', summary(2, 0, 1));
    set(b, 'run', { pct: 0, info: '', note: T.retryNote });
    hint(T.hintRetry);
    later(() => {
      set(b, 'run', { note: '' });
      tween(b, 0, 1, 2200, () => {
        set(b, 'done', { pct: 100, info: T.savedFmt(BASE + b.path), note: '' });
        status(T.complete, 'done', summary(3, 0, 0));
        hint(T.hintDone);
        $('#demo-replay').hidden = false;
      });
    }, reduce ? 0 : 900);
  }

  $('#demo-replay').addEventListener('click', start);
  start();
})();
