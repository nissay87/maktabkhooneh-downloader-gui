<div align="center">

<img src="docs/assets/banner.svg" alt="Maktabkhooneh Downloader GUI" width="100%">

<br>

[![Node.js](https://img.shields.io/badge/node-%E2%89%A5%2018-2b4eff?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-0b9a5d?style=for-the-badge)](package.json)
[![License](https://img.shields.io/badge/license-MIT%20%2B%20GPL--3.0-0e1a3a?style=for-the-badge)](LICENSE)
[![Website](https://img.shields.io/badge/website-live-d73a45?style=for-the-badge)](https://nissay87.github.io/maktabkhooneh-downloader-gui/)

**A small local web app that downloads a whole Maktabkhooneh course and shows you,
session by session, exactly what is happening.**

**English** | [فارسی](README.fa.md)

[Website](https://nissay87.github.io/maktabkhooneh-downloader-gui/) ·
[Quick start](#-quick-start) ·
[The session file](#-the-session-file-sessionjson) ·
[Source code tour](#-source-code-tour) ·
[FAQ](#-troubleshooting--faq)

</div>

<br>

<div align="center">
<img src="docs/assets/app-screenshot.png" alt="Screenshot of the GUI mid-download" width="640">
</div>

---

## Contents

1. [What it does](#-what-it-does)
2. [Quick start](#-quick-start)
3. [Using the GUI](#-using-the-gui)
4. [How it works](#-how-it-works)
5. [The session file (`session.json`)](#-the-session-file-sessionjson)
6. [Where files are saved](#-where-files-are-saved)
7. [What "Retry" really does](#-what-retry-really-does)
8. [Command-line use](#-command-line-use-without-the-gui)
9. [Source code tour](#-source-code-tour)
10. [HTTP API and live events](#-http-api-and-live-events)
11. [Configuration](#-configuration)
12. [Security notes](#-security-notes)
13. [Tests](#-tests)
14. [Troubleshooting / FAQ](#-troubleshooting--faq)
15. [License](#-license)

---

## ✨ What it does

You type **a course URL, your email and your password** into a web page. The page then
shows the course as a list of chapters and sessions (lectures), each with its own
progress bar, size, speed and status, until every file is on your disk.

| Feature | Details |
|---|---|
| **Live per-session progress** | One progress bar per lecture: percentage, `downloaded / total`, and speed, updated in real time. |
| **Saved-to path** | When a lecture finishes, the exact file path is shown right under it. |
| **Retry on failure** | A failed session turns red, shows the real error (for example `HTTP 403`) and gets a **Retry this session** button. |
| **Automatic retries too** | The downloader itself tries each file 3 times before giving up; you see `Retry 1/3: …` live. |
| **Resumable** | Interrupted files are kept as `*.part` and continue from where they stopped (HTTP `Range`). |
| **Subtitles and attachments** | `.vtt` subtitles and PDFs/zips attached to a lecture are saved next to the video and listed under it. |
| **Smart skipping** | Files already on disk are skipped. Locked lectures are skipped with the reason shown ("Locked / no access"). |
| **Login handled for you** | Logs in with email and password, then stores the session cookie in `session.json` so next time no login is needed. |
| **Force fresh login** | A checkbox for when the saved session has expired (`--force-login`). |
| **Survives page reloads** | Jobs live in the server, not the page. Refresh the browser and the progress is still there. |
| **Raw console panel** | A collapsible panel shows the original terminal output, so nothing is hidden. |
| **Zero dependencies** | Pure Node.js core modules. No `npm install`, no build step. |
| **Local only** | Listens on `127.0.0.1`. Nothing is sent anywhere except to maktabkhooneh.org. |

> **Only download content you have legitimate access to.** This tool automates what your own
> account is already allowed to do in a browser. It does not bypass paywalls: locked lectures are skipped.

---

## 🚀 Quick start

### 1. Install Node.js 18 or newer

Download it from <https://nodejs.org> (the LTS version is fine) and check:

```bash
node -v        # must print v18.x or higher
```

### 2. Get the code

```bash
git clone https://github.com/nissay87/maktabkhooneh-downloader-gui.git
cd maktabkhooneh-downloader-gui
```

No Git? Click **Code → Download ZIP** on GitHub, unzip it, and open a terminal in that folder
(Windows: open the folder, type `cmd` in the address bar, press Enter).

### 3. Start the server

```bash
node server.mjs
```

You will see:

```
Maktabkhooneh downloader GUI running at http://localhost:4680
```

> There is nothing to install. `npm start` does the same thing.

### 4. Open the page

Go to **<http://localhost:4680>**, fill in the three fields, and press **Start download**:

| Field | Example |
|---|---|
| Course URL | `https://maktabkhooneh.org/course/…-mk6185/` |
| Email | `you@example.com` |
| Password | your Maktabkhooneh password |

Leave the terminal window open while downloading. Press `Ctrl+C` there to stop the server.

---

## 🖥 Using the GUI

Each course you start becomes a **job card**:

```
┌ sql-server-performance-tuning-mk6185            [downloading…] [Retry]
│ /full/path/to/download/sql-server-performance-tuning-mk6185
│
│ Introduction                                    ← chapter
│  ┌ 01 - Welcome.mp4          100% · 48 MB · 2.4 MB/s     [done]
│  │ ████████████████████████████████████
│  │ + Subtitle: 01 - Welcome.vtt
│  │ Saved to: …/01 - Introduction/01 - Welcome.mp4
│  └
│  ┌ 02 - Setup.mp4                                       [failed]
│  │ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
│  │ HTTP 403 [server=ArvanCloud]
│  │ [ Retry this session ]
│  └
```

### Status colours

| Pill | Meaning |
|---|---|
| 🔵 **downloading…** | Bytes are arriving right now. |
| 🟢 **done** | Saved. The path is shown under the bar. |
| 🟠 **skipped** | Already on disk, **or** locked / no video. The reason is shown. |
| 🔴 **failed** | All 3 attempts failed. The error and a retry button are shown. |

### Job status (top right of the card)

`starting…` → `downloading…` → `complete` (the process exited normally) or `stopped`
(it exited with an error, for example a wrong password).

### Buttons

- **Retry** (job header): run the whole job again.
- **Retry this session** (on a failed row): same action, placed where you see the failure. See [What "Retry" really does](#-what-retry-really-does).
- **Force a fresh login** (form checkbox): ignore the saved cookie and log in again.

---

## 🧩 How it works

The GUI never re-implements the downloader. It **runs your original `download.mjs` as a child
process**, reads what it prints, and turns those lines into live events for the browser.

```mermaid
flowchart LR
    B["🌐 Browser<br/>public/index.html + app.js"]
    S["🟦 server.mjs<br/>HTTP + job manager + log parser"]
    D["⚙️ download.mjs<br/>(child process)"]
    M[("maktabkhooneh.org")]
    F[("💾 download/ folder")]
    J[("🔑 session.json")]

    B -- "POST /api/jobs<br/>(url, email, password)" --> S
    S -- "spawn: node download.mjs URL --user … --pass …" --> D
    D -- "stdout lines<br/>(📖 📥 ⬇️ ✅ ❌ …)" --> S
    S -- "Server-Sent Events<br/>(chapter, unit, progress…)" --> B
    D <--> M
    D --> F
    D <--> J
```

**Step by step**

1. You press *Start download*. The browser `POST`s `{courseUrl, email, password, forceLogin}` to `/api/jobs`.
2. `server.mjs` creates a **job** in memory and spawns
   `node download.mjs "<courseUrl>" --user <email> --pass <password> [--force-login]`.
3. `download.mjs` logs in (or reuses `session.json`), fetches the course outline, and downloads each lecture,
   printing human-readable lines such as `📥 Downloading: 01 - Welcome.mp4`.
4. The server splits that output into lines (on `\n` **and** `\r`, because progress bars redraw with `\r`),
   strips colour codes, and matches each line against a list of patterns ([table below](#the-log-parser)).
5. Every match updates the job's data (chapters → units) and is pushed to the browser over **Server-Sent Events**.
6. `app.js` renders the data: it creates chapter blocks and session rows, moves progress bars, and
   shows the *Saved to* path and the retry button.

Because the real downloader is untouched, **everything it can do on the command line still works**, and
upstream fixes to it can be dropped in by replacing `download.mjs`.

---

## 🔑 The session file (`session.json`)

### What it is

When you log in, Maktabkhooneh gives your client two cookies, `csrftoken` and `sessionid`.
`download.mjs` stores them in a small JSON file called **`session.json`** (next to `server.mjs`),
so the **next run does not need to log in again**.

```json
{
  "users": {
    "you@example.com": {
      "cookie": "csrftoken=AbC123…; sessionid=9f8e7d…",
      "updated": "2026-12-06T06:12:44.101Z"
    }
  },
  "lastUsed": "you@example.com"
}
```

| Key | Meaning |
|---|---|
| `users` | One entry per account. The key is the email, lower-cased. You can keep several accounts in one file. |
| `users[email].cookie` | The ready-to-send `Cookie:` header value. |
| `users[email].updated` | When this cookie was saved. |
| `lastUsed` | The account used when you run the downloader without `--user`. |

The file is created **automatically** by the first successful login. You never edit it by hand.

> ⚠️ **`session.json` is as sensitive as your password.** Anyone with the file can act as you on
> the site until the session expires. It is listed in `.gitignore` so it cannot be committed by accident.
> Never upload it, and never paste its contents into an issue.

### What happens on every start

```mermaid
flowchart TD
    A["Start: --user email --pass password"] --> F{"--force-login<br/>set?"}
    F -- "no" --> R{"email found in<br/>session.json?"}
    R -- "yes" --> V["Ask the site: GET /api/v1/general/core-data/?profile=1<br/>Is this cookie still logged in?"]
    V -- "valid ✅" --> GO["Use the stored cookie.<br/>No login. Start downloading."]
    V -- "expired ❌" --> L
    R -- "no" --> L
    F -- "yes" --> L
    L["Log in with email + password"] --> W["Save cookie to session.json"] --> V2["Verify again"] --> GO
```

### The login itself (what `loginWithCredentialsInline` does)

1. `GET /accounts/login/` to receive a fresh **`csrftoken`** cookie.
2. `POST /api/v1/auth/check-active-user` with your email. The site must answer `get-pass`
   (meaning "this account uses a password").
3. `POST /api/v1/auth/login-authentication` with email + password + the CSRF token.
4. The reply sets a **`sessionid`** cookie. The two cookies are joined as
   `csrftoken=…; sessionid=…` and written to `session.json`.

### The two commands, and which one the GUI runs

These are the two forms you gave, and the GUI builds the right one from the checkbox:

```bash
# Checkbox OFF: reuse session.json if it is still valid, otherwise log in
node download.mjs "COURSE_URL" --user you@example.com --pass "password"

# Checkbox ON: ignore session.json, log in again, overwrite it
node download.mjs "COURSE_URL" --user you@example.com --pass "password" --force-login
```

**When should I tick "Force a fresh login"?** When downloads fail immediately with 401/403 or
"Not logged in", or after you changed your password.

### Other ways to provide a session

| Method | How |
|---|---|
| Different file | `--session-file other.json` (CLI only) |
| Paste a cookie yourself | environment variable `MK_COOKIE="csrftoken=…; sessionid=…"` |
| Cookie from a file | environment variable `MK_COOKIE_FILE=/path/to/cookie.txt` |

If `MK_COOKIE` or `MK_COOKIE_FILE` is set and valid, it **overrides** `session.json`.

> Accounts that sign in with Google, a one-time SMS code, or a CAPTCHA cannot use the email +
> password login. For those, copy your browser cookie into `MK_COOKIE` instead.

---

## 📁 Where files are saved

Everything goes under a `download/` folder **inside the project folder** (the server runs the
downloader with that folder as its working directory):

```
maktabkhooneh-downloader-gui/
└── download/
    └── <course name>/
        ├── 01 - <chapter title>/
        │   ├── 01 - <lecture title>.mp4        ← the video
        │   ├── 01 - <lecture title>.vtt        ← subtitles (if the lecture has them)
        │   ├── 01 - <lecture title> - slides.pdf   ← attachments (if any)
        │   └── 02 - <lecture title>.mp4.part   ← a half-finished download (resumes next time)
        └── 02 - <chapter title>/
            └── …
```

- Numbers keep the original course order.
- Characters Windows does not allow in file names (`/ : * ? " < > |`) are replaced by spaces.
- The GUI shows the **full path of every finished file** under its row.
- `.part` files are intentionally kept after a failure so the next try resumes instead of restarting.

---

## 🔁 What "Retry" really does

`download.mjs` downloads **one whole course per run**; it has no switch to fetch a single lecture.
So both retry buttons do the same safe thing: **run the job again**.

| What the second run does | Why it is cheap |
|---|---|
| Finished lectures | Skipped almost instantly (size on disk ≥ size on server). |
| Half-finished lectures | **Resumed** from the `.part` file using an HTTP `Range` request. |
| Failed lectures | Tried again from scratch (or from the `.part`). |
| Login | Reuses `session.json` (unless you ticked *Force login*). |

Layered on top, the downloader already retries **every file up to 3 times** with a growing
pause (1 s, then 2 s), and gives up on a stalled connection after **45 seconds of silence**.
While that happens the row shows `Retry 1/3: <error>`.

---

## ⌨️ Command-line use (without the GUI)

`download.mjs` works on its own:

```bash
node download.mjs "<course_url>" [options]
```

| Option | What it does |
|---|---|
| `--user`, `--email <EMAIL>` | Account email. Enables login and selects the entry in `session.json`. |
| `--pass`, `--password <PASS>` | Account password. Quote it: `--pass "pa$$word!"`. |
| `--force-login` | Ignore the stored session and log in again. |
| `--session-file <FILE>` | Use another session file (default `session.json`). |
| `--sample-bytes <N>` | Download only the first *N* bytes of each video (saved as `.sample.mp4`). Handy for testing. |
| `--verbose`, `-v` | Print the HTTP flow and extra debug lines. |
| `--help`, `-h` | Show help. |

Accepted URL shapes:

```
https://maktabkhooneh.org/course/<slug>/                       (course page)
https://maktabkhooneh.org/lms/course/<slug>/unit/<unit_id>/    (new LMS player link)
```

The numeric course id is read from the `-mk<number>` at the end of the slug (for example `…-mk6185`).

---

## 🧭 Source code tour

```
maktabkhooneh-downloader-gui/
├── server.mjs            ← the GUI backend (HTTP server, job manager, log parser)
├── download.mjs          ← the downloader (run as a child process)
├── public/
│   ├── index.html        ← the page + <template>s for jobs, chapters, sessions
│   ├── app.js            ← browser logic (form, SSE, rendering, retry)
│   └── style.css         ← the look
├── test/
│   ├── mock-download.mjs ← fake downloader that prints the real output format
│   └── smoke.mjs         ← end-to-end test of the parser and the API
├── docs/                 ← the GitHub Pages website (English + Persian)
├── package.json          ← scripts: start, test
├── .gitignore            ← keeps session.json and download/ out of Git
├── LICENSE               ← MIT (everything except download.mjs)
└── LICENSE-GPL-3.0       ← GPL-3.0 (download.mjs)
```

### `server.mjs`: the backend (about 440 lines)

Pure Node core modules: `http`, `child_process`, `fs`, `path`, `crypto`, `url`.

| Piece | Purpose |
|---|---|
| `jobs` (a `Map`) | All jobs, keyed by a random UUID. Lives in memory only. |
| `newJob(params)` | Creates a job object (see [data model](#job-data-model)). Keeps the password **in memory** so *Retry* does not ask again. |
| `runJob(job)` | `spawn(process.execPath, [download.mjs, url, '--user', email, '--pass', password, (--force-login)])`. Reads `stdout` and `stderr`, splits on `\r` or `\n`, calls `handleLine` for each line, and on exit sets `status` to `done` (exit code 0) or `failed`. |
| `handleLine(job, raw)` | Strips ANSI colours, appends to the raw log, then matches the line against the patterns below and updates the job. |
| `findOrCreateChapter`, `addUnit` | Build the chapter → unit tree. |
| `finishUnit(job, file, status, error)` | Marks a unit `done` / `skipped` / `failed` and computes its `savedPath`. If the unit is not the one currently downloading, it falls back to the current chapter. |
| `addSkippedDirect` | For lectures that are skipped *before* a download starts (locked, no video). |
| `computeSavedPath` | Rebuilds the path exactly as `download.mjs` does: `<output>/<NN - chapter>/<file>`. |
| `broadcast(job, event, data)` | Writes one Server-Sent Event to every connected browser. |
| `snapshot(job)` | A JSON copy of the job, sent on connect (`init` event) and by `GET /api/jobs/:id`. |
| `sanitizeName`, `stripAnsi` | Mirror the downloader's name cleaning; remove terminal colour codes. |
| the `http.createServer` router | Static files (only three explicit paths, so no path-traversal is possible) and the JSON/SSE API. |

#### The log parser

`download.mjs` was written for humans, so `server.mjs` recognises its lines. (`⚠️ ` is an optional
prefix the downloader adds to warnings.)

| Line printed by `download.mjs` | Parsed into |
|---|---|
| `🔐 Auth check: Authenticated` | event `auth` |
| `📚 Course slug: <name>` | `courseTitle` |
| `📁 Output folder: <path>` | `outputFolder` (used to build every *Saved to* path) |
| `📖 Chapter 2/9: <title>` | new chapter; resets the "current unit" |
| `📥 Downloading: <file>` | new unit, status `downloading`; progress lines now belong to it |
| `⬇️ [████░░░] 37.5%  45.2 MB / 120.5 MB  2.4 MB/s` | `percent`, `sizeStr`, `speedStr` of the current unit |
| `⚠️ Retry 1/3 for <file> after error: <msg>` | `retryNote` on the current unit |
| `✅ DOWNLOADED: <file>` | unit `done`, `savedPath` set |
| `🟡 SKIP exists: <file>` | unit `skipped` ("already downloaded") |
| `❌ FAIL <file>: <message>` | unit `failed`, `error` = message |
| `⚠️ 🔒 Locked/No access: <file>` | unit `skipped`, reason "Locked / no access" |
| `⚠️ ⚠️ Could not fetch video for: <file> — <msg>` | unit `skipped`, reason = message |
| `⚠️ No video source found for: <file>` | unit `skipped`, reason "No video source found" |
| `📝 Subtitle: …` / `📎 Attachment: …` | pauses progress tracking, so these small files do not overwrite the video's bar |
| `✅ SUBTITLE: <file>` / `✅ ATTACHMENT: <file>` | added to the finished video's `extras` list |
| `⚠️ Inline login failed: …` | job error shown in red |
| `❌ …` (anything else) | job error shown in red |
| `📊 Total…` / `✅ Downloaded: n` / `🟡 Skipped: n` / `❌ Failed: n` | job `summary` |

Unknown lines are not lost: every line is still stored in the raw console panel.

#### Job data model

```jsonc
{
  "id": "6f1c…",                 // random UUID
  "courseUrl": "https://maktabkhooneh.org/course/…-mk6185/",
  "email": "you@example.com",    // the password is never sent back to the browser
  "forceLogin": false,
  "status": "running",           // starting | running | done | failed
  "courseTitle": "sql-server-performance-tuning-mk6185",
  "outputFolder": "/…/download/sql-server-performance-tuning-mk6185",
  "chapters": [
    {
      "index": 1, "order": "01", "title": "Introduction",
      "units": [
        {
          "fileName": "01 - Welcome.mp4",
          "status": "done",       // downloading | done | skipped | failed
          "percent": 100,
          "sizeStr": "48.2 MB / 48.2 MB",
          "speedStr": "2.4 MB/s",
          "retryNote": null,
          "extras": [{ "kind": "subtitle", "name": "01 - Welcome.vtt" }],
          "error": null,
          "savedPath": "/…/01 - Introduction/01 - Welcome.mp4"
        }
      ]
    }
  ],
  "errors": [],
  "summary": { "total": 12, "downloaded": 10, "skipped": 1, "failed": 1 }
}
```

### `public/`: the browser side (no framework)

| File | Role |
|---|---|
| `index.html` | The form and four `<template>` blocks (job, chapter, session row). Rows are cloned from templates, never built from strings, so course titles cannot inject HTML. |
| `app.js` | `submit` handler → `POST /api/jobs` → `createJobCard` → `connectStream` (an `EventSource`). One listener per event type updates the DOM through `renderUnit`. `retryJob` calls `POST /api/jobs/:id/retry`. `restoreJobs` re-attaches to running jobs after a page reload. |
| `style.css` | CSS variables for the palette, status colours, responsive layout, focus rings, reduced-motion support. System fonts only, so it works offline. |

### `download.mjs`: the downloader (about 1,200 lines)

You can read it top to bottom; the main building blocks:

| Function | What it does |
|---|---|
| `parseCLI` | Reads the flags listed [above](#-command-line-use-without-the-gui). |
| `prepareSession` | The decision flow in the [session section](#what-happens-on-every-start). |
| `loginWithCredentialsInline` | The 3-request login, with its own tiny cookie jar (`SimpleCookieStore`) built on `https.request`. |
| `readSessionFile` / `writeSessionFileMulti` | Read and write `session.json` (also understands an old single-cookie format). |
| `fetchChapters` | Tries the new API `/api/v1/lms/courses/<id>/outline/`, falls back to `/api/v1/courses/<slug>/chapters/`. |
| `fetchUnitVideoUrl`, `pickBestVideoUrl` | New API: lists the qualities and picks the **highest resolution** MP4. |
| `fetchUnitDetails` | New API: subtitle (`caption_file`) and attachments (`resources`). |
| `extractVideoSources`, `pickBestSource`, … | Old API: scrapes the lecture HTML for `<source>`, `<track>` and attachment links. |
| `downloadToFile` | The engine: resume via `.part` + `Range`, 3 attempts with back-off, 45 s inactivity timeout, size check, atomic rename, progress bar rendering. |
| `mediaHeaders` | Headers that look like a real `<video>` request (not an AJAX call), which avoids CDN 403 blocks. |
| `main` | Orchestrates it: session → outline → for each chapter and each video lecture → download video, subtitle, attachments → print totals. |

---

## 🔌 HTTP API and live events

The server exposes a small API. The page uses it, and so can your own scripts.

| Method and path | Body | Returns |
|---|---|---|
| `POST /api/jobs` | `{ courseUrl, email, password, forceLogin? }` | `{ id }` and starts the job |
| `GET /api/jobs` | none | list of jobs (`id`, `courseUrl`, `email`, `status`, `courseTitle`, `createdAt`) |
| `GET /api/jobs/:id` | none | the full job snapshot ([data model](#job-data-model)) |
| `GET /api/jobs/:id/stream` | none | a **Server-Sent Events** stream |
| `POST /api/jobs/:id/retry` | `{ forceLogin? }` (optional) | `{ ok: true }`; `409` if it is still running |

### Events on `/stream`

| Event | Payload | Used for |
|---|---|---|
| `init` | the whole snapshot | first paint, or after reconnect |
| `status` | `{ status, code? }` | the pill in the card header |
| `meta` | `{ courseTitle?, outputFolder? }` | card title and output path |
| `auth` | `{ text }` | login result |
| `chapter` | `{ index, title, order }` | create a chapter block |
| `unit` | `{ chapterIndex, unit }` | create or update a session row |
| `progress` | `{ chapterIndex, fileName, percent, sizeStr, speedStr }` | move the bar |
| `summary` | `{ total, downloaded, skipped, failed }` | totals line |
| `error` | `{ message }` | red error banner |
| `log` | `{ line }` | raw console panel |

Example with `curl`:

```bash
curl -s -X POST localhost:4680/api/jobs \
  -H 'Content-Type: application/json' \
  -d '{"courseUrl":"https://maktabkhooneh.org/course/…-mk6185/","email":"you@example.com","password":"…"}'
# → {"id":"6f1c…"}
curl -N localhost:4680/api/jobs/6f1c…/stream
```

---

## ⚙️ Configuration

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `4680` | Port of the GUI. `PORT=5000 node server.mjs` (Windows PowerShell: `$env:PORT=5000; node server.mjs`). |
| `HOST` | `127.0.0.1` | Interface to listen on. Leave it. See [security](#-security-notes). |
| `MK_COOKIE` | none | A cookie string that overrides `session.json`. |
| `MK_COOKIE_FILE` | none | Path of a file holding that cookie string. |
| `MK_SAMPLE_BYTES` | `0` | Download only the first *N* bytes of each video. Leave unset for full downloads. Environment variables are inherited by the downloader, so setting it also affects GUI jobs. |
| `MK_DOWNLOAD_SCRIPT` | `./download.mjs` | Swap the downloader (the tests use this to plug in a mock). |

---

## 🔒 Security notes

- **The server only listens on `127.0.0.1`.** Other devices on your Wi-Fi cannot open it. Do not change `HOST` to `0.0.0.0` unless you add your own authentication and HTTPS in front.
- **Your password** is sent from the browser to the local server over plain HTTP (fine on loopback), held in memory for the life of the job so *Retry* works, and handed to the downloader as a command-line argument. On a shared computer, other local users could see it in the process list while a job runs. It is never written to disk by the GUI.
- **`session.json`** holds a valid login cookie. It is git-ignored; keep it private.
- **Nothing is sent to third parties.** The only network traffic is to `maktabkhooneh.org` and its video CDN.
- Closing the server forgets all jobs and passwords.

---

## 🧪 Tests

```bash
npm test        # or: node test/smoke.mjs
```

The smoke test starts the real `server.mjs` on a spare port with a **mock downloader**
(`test/mock-download.mjs`) that prints the same line formats as the real one, including warnings,
a locked lecture, a failure, retries and a subtitle. It then calls the API and checks that every
session ended in the right state, that a subtitle download does not overwrite the video's progress bar,
and that the summary matches. No network or account needed.

---

## 🛠 Troubleshooting / FAQ

<details>
<summary><b>"Not logged in. Session invalid" or a wrong-password error</b></summary>

Check the email and password, then tick **Force a fresh login** and start again. Accounts that
use Google sign-in, SMS codes or a CAPTCHA cannot log in with email + password. Use
`MK_COOKIE` instead (copy `csrftoken` and `sessionid` from your browser's developer tools).
</details>

<details>
<summary><b>A session shows <code>HTTP 403</code></b></summary>

Video links are signed and expire, and the CDN can reject requests it thinks are bots.
Press **Retry this session**: a new run requests fresh links. If it persists, tick *Force login*.
</details>

<details>
<summary><b>A session is "skipped: Locked / no access"</b></summary>

Your account does not have access to that lecture (not purchased, or not free). It is not a bug,
and the tool will not bypass it.
</details>

<details>
<summary><b>The bar shows <code>--%</code> or no total</b></summary>

The server did not announce the file size, so the percentage is unknown. Downloaded bytes and speed still update.
</details>

<details>
<summary><b>I closed the browser tab. Did it stop?</b></summary>

No. The job runs in the server. Open <http://localhost:4680> again and the card reappears with live progress.
If you closed the **terminal** running `node server.mjs`, then it stopped; just start it again and press Start. Finished files are skipped and partial ones resume.
</details>

<details>
<summary><b>"Port 4680 is in use"</b></summary>

Another program uses it. Choose a different port: `PORT=4690 node server.mjs`.
</details>

<details>
<summary><b>Where is my file?</b></summary>

The *Saved to:* line under each finished session shows the full path. Everything lives under
the project's `download/` folder.
</details>

<details>
<summary><b>Can I download several courses at once?</b></summary>

Yes, start more jobs; each gets its own card. They share `session.json` and run in parallel,
so for large courses it is kinder to the site (and your bandwidth) to run them one at a time.
</details>

---

## 📄 License

- **The GUI** (`server.mjs`, `public/`, `test/`, `docs/`, this README) is released under the **MIT License**. See [`LICENSE`](LICENSE).
- **`download.mjs`** is third-party code under the **GNU General Public License v3.0** and **cannot be relicensed**. See [`LICENSE-GPL-3.0`](LICENSE-GPL-3.0). The GUI runs it as a separate program (a child process) and does not link to it.

Questions or ideas: **nissay87@gmail.com**

<div align="center">
<sub>Made for people who like to see their downloads finish.</sub>
</div>
