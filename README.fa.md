<div align="center">

<img src="docs/assets/banner.svg" alt="Maktabkhooneh Downloader GUI" width="100%">

<br>

[![Node.js](https://img.shields.io/badge/node-%E2%89%A5%2018-2b4eff?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-0b9a5d?style=for-the-badge)](package.json)
[![License](https://img.shields.io/badge/license-MIT%20%2B%20GPL--3.0-0e1a3a?style=for-the-badge)](LICENSE)
[![Website](https://img.shields.io/badge/website-live-d73a45?style=for-the-badge)](https://nissay87.github.io/maktabkhooneh-downloader-gui/)

[English](README.md) | **فارسی**

<div dir="rtl">

**یک برنامهٔ وب کوچک و محلی که کل یک دوره از مکتب‌خونه را دانلود می‌کند و جلسه به جلسه نشان می‌دهد دقیقاً چه اتفاقی در حال رخ دادن است.**

[وب‌سایت](https://nissay87.github.io/maktabkhooneh-downloader-gui/) ·
[شروع سریع](#quickstart) ·
[فایل نشست](#session) ·
[معرفی کد منبع](#source) ·
[پرسش‌های متداول](#faq)

</div>

</div>

<br>

<div align="center">
<img src="docs/assets/app-screenshot.png" alt="تصویر رابط کاربری در حال دانلود" width="640">
</div>

---

<div dir="rtl">

## فهرست مطالب

1. [امکانات](#features)
2. [شروع سریع](#quickstart)
3. [استفاده از رابط کاربری](#gui)
4. [نحوهٔ کار](#how)
5. [فایل نشست (`session.json`)](#session)
6. [محل ذخیرهٔ فایل‌ها](#saved)
7. [«تلاش دوباره» دقیقاً چه می‌کند؟](#retry)
8. [استفاده از خط فرمان (بدون رابط کاربری)](#cli)
9. [معرفی کد منبع](#source)
10. [API‌ی HTTP و رویدادهای زنده](#api)
11. [پیکربندی](#config)
12. [نکات امنیتی](#security)
13. [آزمون‌ها](#tests)
14. [عیب‌یابی و پرسش‌های متداول](#faq)
15. [مجوز](#license)

---

<a id="features"></a>

## ✨ امکانات

شما **نشانی دوره، ایمیل و رمز عبور** را در یک صفحهٔ وب وارد می‌کنید. سپس صفحه دوره را به‌صورت فهرستی از فصل‌ها و جلسه‌ها (درس‌ها) نشان می‌دهد؛ هر جلسه نوار پیشرفت، اندازه، سرعت و وضعیت خودش را دارد، تا وقتی که همهٔ فایل‌ها روی دیسک شما ذخیره شوند.

| امکان | توضیح |
|---|---|
| **پیشرفت زندهٔ هر جلسه** | برای هر درس یک نوار پیشرفت: درصد، `downloaded / total` و سرعت، به‌صورت لحظه‌ای به‌روز می‌شود. |
| **نمایش مسیر ذخیره** | وقتی دانلود یک جلسه تمام شود، مسیر دقیق فایل درست زیر آن نمایش داده می‌شود. |
| **تلاش دوباره پس از شکست** | جلسهٔ ناموفق قرمز می‌شود، خطای واقعی (مثلاً `HTTP 403`) را نشان می‌دهد و دکمهٔ **تلاش دوباره برای این جلسه** پیدا می‌کند. |
| **تلاش خودکار هم دارد** | خود دانلودر هر فایل را ۳ بار امتحان می‌کند و بعد منصرف می‌شود؛ پیام `Retry 1/3: …` را به‌صورت زنده می‌بینید. |
| **قابل ازسرگیری** | فایل‌های ناتمام به‌صورت `*.part` نگه داشته می‌شوند و از همان‌جا که قطع شده‌اند ادامه می‌یابند (`Range` در HTTP). |
| **زیرنویس و پیوست‌ها** | زیرنویس‌های `.vtt` و فایل‌های PDF یا zip پیوست‌شده به درس کنار ویدیو ذخیره و زیر همان جلسه فهرست می‌شوند. |
| **رد کردن هوشمند** | فایل‌هایی که از قبل روی دیسک هستند رد می‌شوند. درس‌های قفل‌شده هم با ذکر دلیل («Locked / no access») رد می‌شوند. |
| **ورود خودکار** | با ایمیل و رمز عبور وارد می‌شود و کوکی نشست را در `session.json` ذخیره می‌کند تا دفعهٔ بعد نیازی به ورود نباشد. |
| **ورود مجدد اجباری** | یک چک‌باکس برای وقتی که نشست ذخیره‌شده منقضی شده است (`--force-login`). |
| **با تازه کردن صفحه از بین نمی‌رود** | وظیفه‌ها در سرور نگه داشته می‌شوند، نه در صفحه. مرورگر را تازه کنید؛ پیشرفت همچنان آنجاست. |
| **پنل خروجی خام** | یک پنل جمع‌شونده خروجی اصلی ترمینال را نشان می‌دهد، تا هیچ چیزی پنهان نماند. |
| **بدون وابستگی** | فقط ماژول‌های هستهٔ Node.js. نه `npm install`، نه مرحلهٔ build. |
| **فقط محلی** | روی `127.0.0.1` گوش می‌دهد. جز maktabkhooneh.org هیچ‌جا چیزی ارسال نمی‌شود. |

> **فقط محتوایی را دانلود کنید که دسترسی قانونی به آن دارید.** این ابزار کاری را خودکار می‌کند که حساب خودتان از قبل اجازهٔ انجامش را در مرورگر دارد. محدودیت پرداخت را دور نمی‌زند: درس‌های قفل‌شده رد می‌شوند.

---

<a id="quickstart"></a>

## 🚀 شروع سریع

### ۱. نصب Node.js نسخهٔ 18 یا بالاتر

آن را از <https://nodejs.org> دانلود کنید (نسخهٔ LTS مناسب است) و بررسی کنید:

```bash
node -v        # must print v18.x or higher
```

### ۲. دریافت کد

```bash
git clone https://github.com/nissay87/maktabkhooneh-downloader-gui.git
cd maktabkhooneh-downloader-gui
```

Git ندارید؟ در GitHub روی **Code → Download ZIP** بزنید، فایل را از حالت فشرده خارج کنید و در همان پوشه یک ترمینال باز کنید (در ویندوز: پوشه را باز کنید، در نوار آدرس `cmd` را بنویسید و Enter بزنید).

### ۳. اجرای سرور

```bash
node server.mjs
```

چنین چیزی می‌بینید:

```
Maktabkhooneh downloader GUI running at http://localhost:4680
```

> چیزی برای نصب کردن وجود ندارد. `npm start` هم همین کار را می‌کند.

### ۴. باز کردن صفحه

به **<http://localhost:4680>** بروید، سه فیلد را پر کنید و روی **Start download** بزنید:

| فیلد | نمونه |
|---|---|
| نشانی دوره (Course URL) | `https://maktabkhooneh.org/course/…-mk6185/` |
| ایمیل (Email) | `you@example.com` |
| رمز عبور (Password) | رمز عبورٔ حساب مکتب‌خونهٔ شما |

در طول دانلود پنجرهٔ ترمینال را باز نگه دارید. برای توقف سرور در همان‌جا `Ctrl+C` را بزنید.

---

<a id="gui"></a>

## 🖥 استفاده از رابط کاربری

هر دوره‌ای که شروع کنید یک **کارت وظیفه** می‌شود:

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

### رنگ‌های وضعیت

| برچسب | معنی |
|---|---|
| 🔵 **در حال دانلود…** (downloading…) | همین حالا بایت‌ها در حال دریافت‌اند. |
| 🟢 **انجام شد** (done) | ذخیره شد. مسیر زیر نوار نمایش داده می‌شود. |
| 🟠 **رد شد** (skipped) | از قبل روی دیسک بوده، **یا** قفل است / ویدیو ندارد. دلیل نمایش داده می‌شود. |
| 🔴 **ناموفق** (failed) | هر ۳ تلاش شکست خورد. خطا و دکمهٔ تلاش دوباره نمایش داده می‌شوند. |

### وضعیت وظیفه (بالا سمت راست کارت)

`starting…` («در حال آغاز») ← `downloading…` («در حال دانلود») ← `complete` («کامل شد»؛ فرایند به‌طور عادی پایان یافته) یا `stopped` («متوقف شد»؛ فرایند با خطا پایان یافته، مثلاً به‌خاطر رمز عبورٔ اشتباه).

### دکمه‌ها

- **Retry** («تلاش دوباره»، در سرایند وظیفه): کل وظیفه را دوباره اجرا می‌کند.
- **Retry this session** («تلاش دوباره برای این جلسه»، روی ردیف ناموفق): همان عمل، ولی درست کنار جایی که شکست را می‌بینید. به [«تلاش دوباره» دقیقاً چه می‌کند؟](#retry) نگاه کنید.
- **Force a fresh login** («ورود مجدد اجباری»، چک‌باکس فرم): کوکی ذخیره‌شده را نادیده می‌گیرد و دوباره وارد می‌شود.

---

<a id="how"></a>

## 🧩 نحوهٔ کار

رابط کاربری هرگز دانلودر را دوباره پیاده‌سازی نمی‌کند. **`download.mjs` اصلی شما را به‌عنوان یک فرایند فرزند اجرا می‌کند**، خروجی چاپ‌شدهٔ آن را می‌خواند و آن خطوط را به رویدادهای زنده برای مرورگر تبدیل می‌کند.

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

**گام‌به‌گام**

1. روی *Start download* می‌زنید. مرورگر مقدار `{courseUrl, email, password, forceLogin}` را با `POST` به `/api/jobs` می‌فرستد.
2. `server.mjs` یک **وظیفه** در حافظه می‌سازد و این دستور را اجرا می‌کند:
   `node download.mjs "<courseUrl>" --user <email> --pass <password> [--force-login]`.
3. `download.mjs` وارد می‌شود (یا از `session.json` استفاده مجدد می‌کند)، فهرست مطالب دوره را می‌گیرد و هر درس را دانلود می‌کند و خطوطی خوانا برای انسان چاپ می‌کند، مثل `📥 Downloading: 01 - Welcome.mp4`.
4. سرور آن خروجی را به خط‌ها تقسیم می‌کند (هم روی `\n` **و** هم `\r`، چون نوار پیشرفت با `\r` دوباره کشیده می‌شود)، کدهای رنگ را حذف می‌کند و هر خط را با فهرستی از الگوها تطبیق می‌دهد ([جدول زیر](#parser)).
5. هر تطبیق داده‌های وظیفه (فصل‌ها ← واحدها) را به‌روز می‌کند و از طریق **Server-Sent Events** به مرورگر فرستاده می‌شود.
6. `app.js` داده‌ها را نمایش می‌دهد: بلوک فصل‌ها و ردیف جلسه‌ها را می‌سازد، نوارهای پیشرفت را حرکت می‌دهد و مسیر *ذخیره شد در* (Saved to) و دکمهٔ تلاش دوباره را نشان می‌دهد.

چون دانلودر اصلی دست‌نخورده می‌ماند، **هر کاری که در خط فرمان از آن برمی‌آید همچنان کار می‌کند** و اصلاحات بالادستی را می‌توان با جایگزین کردن `download.mjs` وارد کرد.

---

<a id="session"></a>

## 🔑 فایل نشست (`session.json`)

### این فایل چیست؟

وقتی وارد می‌شوید، مکتب‌خونه دو کوکی به برنامهٔ شما می‌دهد: `csrftoken` و `sessionid`. فایل `download.mjs` آن‌ها را در یک فایل JSON کوچک به نام **`session.json`** (کنار `server.mjs`) ذخیره می‌کند، تا **اجرای بعدی نیازی به ورود دوباره نداشته باشد**.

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

| کلید | معنی |
|---|---|
| `users` | برای هر حساب یک مدخل. کلید همان ایمیل با حروف کوچک است. می‌توانید چند حساب را در یک فایل نگه دارید. |
| `users[email].cookie` | مقدار آمادهٔ ارسال برای سرایند `Cookie:`. |
| `users[email].updated` | زمان ذخیره شدن این کوکی. |
| `lastUsed` | حسابی که وقتی دانلودر را بدون `--user` اجرا می‌کنید استفاده می‌شود. |

این فایل با نخستین ورود موفق **خودکار** ساخته می‌شود. هیچ‌وقت لازم نیست آن را دستی ویرایش کنید.

> ⚠️ **`session.json` به‌اندازهٔ رمز عبورٔ شما حساس است.** هر کسی این فایل را داشته باشد تا زمان انقضای نشست می‌تواند در سایت به‌جای شما عمل کند. این فایل در `.gitignore` فهرست شده تا به‌اشتباه commit نشود. هرگز آن را آپلود نکنید و محتوایش را در یک issue نچسبانید.

<a id="startflow"></a>

### در هر بار شروع چه اتفاقی می‌افتد؟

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

### خود فرایند ورود (کاری که `loginWithCredentialsInline` انجام می‌دهد)

1. `GET /accounts/login/` برای دریافت یک کوکی تازهٔ **`csrftoken`**.
2. `POST /api/v1/auth/check-active-user` همراه ایمیل شما. سایت باید پاسخ `get-pass` بدهد (یعنی «این حساب از رمز عبور استفاده می‌کند»).
3. `POST /api/v1/auth/login-authentication` همراه ایمیل + رمز عبور + توکن CSRF.
4. پاسخ یک کوکی **`sessionid`** تنظیم می‌کند. این دو کوکی به شکل `csrftoken=…; sessionid=…` به هم متصل و در `session.json` نوشته می‌شوند.

### دو دستور، و اینکه رابط کاربری کدام را اجرا می‌کند

این همان دو شکلی است که شما داده بودید و رابط کاربری بر اساس چک‌باکس شکل درست را می‌سازد:

```bash
# Checkbox OFF: reuse session.json if it is still valid, otherwise log in
node download.mjs "COURSE_URL" --user you@example.com --pass "password"

# Checkbox ON: ignore session.json, log in again, overwrite it
node download.mjs "COURSE_URL" --user you@example.com --pass "password" --force-login
```

**کِی باید «ورود مجدد اجباری» را تیک بزنم؟** وقتی دانلودها بلافاصله با خطای 401/403 یا «Not logged in» شکست می‌خورند، یا پس از تغییر رمز عبور.

### راه‌های دیگر برای دادن نشست

| روش | چگونه |
|---|---|
| فایل دیگر | `--session-file other.json` (فقط در خط فرمان) |
| چسباندن دستی کوکی | متغیر محیطی `MK_COOKIE="csrftoken=…; sessionid=…"` |
| کوکی از یک فایل | متغیر محیطی `MK_COOKIE_FILE=/path/to/cookie.txt` |

اگر `MK_COOKIE` یا `MK_COOKIE_FILE` تنظیم و معتبر باشد، **بر `session.json` غلبه می‌کند**.

> حساب‌هایی که با Google، کد یک‌بارمصرف پیامکی یا CAPTCHA وارد می‌شوند نمی‌توانند از ورود با ایمیل + رمز عبور استفاده کنند. برای آن‌ها، به‌جایش کوکی مرورگرتان را در `MK_COOKIE` کپی کنید.

---

<a id="saved"></a>

## 📁 محل ذخیرهٔ فایل‌ها

همه‌چیز زیر پوشهٔ `download/` **داخل پوشهٔ پروژه** ذخیره می‌شود (سرور دانلودر را با آن پوشه به‌عنوان پوشهٔ کاری اجرا می‌کند):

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

- شماره‌ها ترتیب اصلی دوره را حفظ می‌کنند.
- نویسه‌هایی که ویندوز در نام فایل نمی‌پذیرد (`/ : * ? " < > |`) با فاصله جایگزین می‌شوند.
- رابط کاربری **مسیر کامل هر فایل تمام‌شده** را زیر ردیف آن نشان می‌دهد.
- فایل‌های `.part` پس از شکست عمداً نگه داشته می‌شوند تا تلاش بعدی از ابتدا شروع نکند و ادامه دهد.

---

<a id="retry"></a>

## 🔁 «تلاش دوباره» دقیقاً چه می‌کند؟

`download.mjs` در هر اجرا **یک دورهٔ کامل** را دانلود می‌کند؛ گزینه‌ای برای دانلود فقط یک درس ندارد. بنابراین هر دو دکمهٔ تلاش دوباره یک کار امن و یکسان انجام می‌دهند: **وظیفه را دوباره اجرا می‌کنند**.

| اجرای دوم چه می‌کند | چرا کم‌هزینه است |
|---|---|
| درس‌های تمام‌شده | تقریباً بلافاصله رد می‌شوند (اندازهٔ روی دیسک ≥ اندازهٔ روی سرور). |
| درس‌های نیمه‌کاره | با استفاده از درخواست HTTP `Range` از فایل `.part` **ازسر گرفته می‌شوند**. |
| درس‌های ناموفق | دوباره از اول (یا از `.part`) امتحان می‌شوند. |
| ورود | از `session.json` استفاده مجدد می‌کند (مگر اینکه *Force login* را تیک زده باشید). |

علاوه بر این، دانلودر از قبل **هر فایل را تا ۳ بار** با مکثی فزاینده (۱ ثانیه، سپس ۲ ثانیه) دوباره امتحان می‌کند و اگر اتصالی **۴۵ ثانیه ساکت بماند** رهایش می‌کند. در این مدت ردیف پیام `Retry 1/3: <error>` را نشان می‌دهد.

---

<a id="cli"></a>

## ⌨️ استفاده از خط فرمان (بدون رابط کاربری)

`download.mjs` به‌تنهایی هم کار می‌کند:

```bash
node download.mjs "<course_url>" [options]
```

| گزینه | کاری که می‌کند |
|---|---|
| `--user`, `--email <EMAIL>` | ایمیل حساب. ورود را فعال می‌کند و مدخل مربوطه در `session.json` را انتخاب می‌کند. |
| `--pass`, `--password <PASS>` | رمز عبورٔ حساب. آن را داخل نقل‌قول بگذارید: `--pass "pa$$word!"`. |
| `--force-login` | نشست ذخیره‌شده را نادیده می‌گیرد و دوباره وارد می‌شود. |
| `--session-file <FILE>` | از فایل نشست دیگری استفاده می‌کند (پیش‌فرض `session.json`). |
| `--sample-bytes <N>` | فقط *N* بایت اول هر ویدیو را دانلود می‌کند (با نام `.sample.mp4` ذخیره می‌شود). برای آزمایش مفید است. |
| `--verbose`, `-v` | جریان HTTP و خطوط اشکال‌زدایی اضافه را چاپ می‌کند. |
| `--help`, `-h` | راهنما را نشان می‌دهد. |

شکل‌های پذیرفته‌شدهٔ نشانی:

```
https://maktabkhooneh.org/course/<slug>/                       (course page)
https://maktabkhooneh.org/lms/course/<slug>/unit/<unit_id>/    (new LMS player link)
```

شناسهٔ عددی دوره از بخش `-mk<number>` در انتهای slug خوانده می‌شود (مثلاً `…-mk6185`).

---

<a id="source"></a>

## 🧭 معرفی کد منبع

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
├── docs/                 ← the GitHub Pages website
├── package.json          ← scripts: start, test
├── .gitignore            ← keeps session.json and download/ out of Git
├── LICENSE               ← MIT (everything except download.mjs)
└── LICENSE-GPL-3.0       ← GPL-3.0 (download.mjs)
```

### `server.mjs`: بک‌اند (حدود ۴۴۰ خط)

فقط ماژول‌های هستهٔ Node: `http`، `child_process`، `fs`، `path`، `crypto`، `url`.

| بخش | هدف |
|---|---|
| `jobs` (یک `Map`) | همهٔ وظیفه‌ها، با کلید یک UUID تصادفی. فقط در حافظه نگه داشته می‌شود. |
| `newJob(params)` | یک شیء وظیفه می‌سازد (نگاه کنید به [مدل داده](#datamodel)). رمز عبور را **در حافظه** نگه می‌دارد تا *Retry* دوباره نپرسد. |
| `runJob(job)` | `spawn(process.execPath, [download.mjs, url, '--user', email, '--pass', password, (--force-login)])`. `stdout` و `stderr` را می‌خواند، روی `\r` یا `\n` تقسیم می‌کند، برای هر خط `handleLine` را صدا می‌زند و هنگام خروج `status` را روی `done` (کد خروج 0) یا `failed` می‌گذارد. |
| `handleLine(job, raw)` | رنگ‌های ANSI را حذف می‌کند، خط را به لاگ خام اضافه می‌کند، سپس آن را با الگوهای زیر تطبیق می‌دهد و وظیفه را به‌روز می‌کند. |
| `findOrCreateChapter`, `addUnit` | درخت فصل ← واحد را می‌سازند. |
| `finishUnit(job, file, status, error)` | یک واحد را `done` / `skipped` / `failed` علامت می‌زند و `savedPath` آن را محاسبه می‌کند. اگر واحد همانی نباشد که اکنون در حال دانلود است، به فصل جاری بازمی‌گردد. |
| `addSkippedDirect` | برای درس‌هایی که *پیش از* شروع دانلود رد می‌شوند (قفل‌شده، بدون ویدیو). |
| `computeSavedPath` | مسیر را دقیقاً مثل `download.mjs` بازسازی می‌کند: `<output>/<NN - chapter>/<file>`. |
| `broadcast(job, event, data)` | یک Server-Sent Event را برای هر مرورگر متصل می‌نویسد. |
| `snapshot(job)` | یک نسخهٔ JSON از وظیفه، که هنگام اتصال (رویداد `init`) و توسط `GET /api/jobs/:id` ارسال می‌شود. |
| `sanitizeName`, `stripAnsi` | پاک‌سازی نام در دانلودر را بازتاب می‌دهند؛ کدهای رنگ ترمینال را حذف می‌کنند. |
| مسیریاب `http.createServer` | فایل‌های ایستا (فقط سه مسیر صریح، پس پیمایش مسیر ممکن نیست) و API‌ی JSON/SSE. |

<a id="parser"></a>

#### تجزیه‌گر لاگ

`download.mjs` برای انسان‌ها نوشته شده، پس `server.mjs` خطوط آن را تشخیص می‌دهد. (`⚠️ ` پیشوندی اختیاری است که دانلودر به هشدارها اضافه می‌کند.)

| خطی که `download.mjs` چاپ می‌کند | به چه تبدیل می‌شود |
|---|---|
| `🔐 Auth check: Authenticated` | رویداد `auth` |
| `📚 Course slug: <name>` | `courseTitle` |
| `📁 Output folder: <path>` | `outputFolder` (برای ساختن هر مسیر *ذخیره شد در* استفاده می‌شود) |
| `📖 Chapter 2/9: <title>` | فصل جدید؛ «واحد جاری» را بازنشانی می‌کند |
| `📥 Downloading: <file>` | واحد جدید با وضعیت `downloading`؛ خطوط پیشرفت از اینجا به آن تعلق دارند |
| `⬇️ [████░░░] 37.5%  45.2 MB / 120.5 MB  2.4 MB/s` | مقادیر `percent`، `sizeStr`، `speedStr` واحد جاری |
| `⚠️ Retry 1/3 for <file> after error: <msg>` | `retryNote` روی واحد جاری |
| `✅ DOWNLOADED: <file>` | واحد `done`، `savedPath` مقداردهی می‌شود |
| `🟡 SKIP exists: <file>` | واحد `skipped` («از قبل دانلود شده») |
| `❌ FAIL <file>: <message>` | واحد `failed`، `error` = پیام |
| `⚠️ 🔒 Locked/No access: <file>` | واحد `skipped`، دلیل «Locked / no access» |
| `⚠️ ⚠️ Could not fetch video for: <file> — <msg>` | واحد `skipped`، دلیل = پیام |
| `⚠️ No video source found for: <file>` | واحد `skipped`، دلیل «No video source found» |
| `📝 Subtitle: …` / `📎 Attachment: …` | ردیابی پیشرفت را متوقف می‌کند تا این فایل‌های کوچک نوار ویدیو را بازنویسی نکنند |
| `✅ SUBTITLE: <file>` / `✅ ATTACHMENT: <file>` | به فهرست `extras` ویدیوی تمام‌شده اضافه می‌شود |
| `⚠️ Inline login failed: …` | خطای وظیفه به رنگ قرمز نمایش داده می‌شود |
| `❌ …` (هر چیز دیگر) | خطای وظیفه به رنگ قرمز نمایش داده می‌شود |
| `📊 Total…` / `✅ Downloaded: n` / `🟡 Skipped: n` / `❌ Failed: n` | `summary` وظیفه |

خطوط ناشناخته گم نمی‌شوند: هر خط همچنان در پنل خروجی خام ذخیره می‌شود.

<a id="datamodel"></a>

#### مدل دادهٔ وظیفه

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

### `public/`: سمت مرورگر (بدون فریم‌ورک)

| فایل | نقش |
|---|---|
| `index.html` | فرم و چهار بلوک `<template>` (وظیفه، فصل، ردیف جلسه). ردیف‌ها از روی قالب‌ها کلون می‌شوند و هرگز از رشته ساخته نمی‌شوند، پس عنوان دوره‌ها نمی‌توانند HTML تزریق کنند. |
| `app.js` | کنترل‌گر `submit` ← `POST /api/jobs` ← `createJobCard` ← `connectStream` (یک `EventSource`). برای هر نوع رویداد یک شنونده، DOM را از طریق `renderUnit` به‌روز می‌کند. `retryJob` مسیر `POST /api/jobs/:id/retry` را صدا می‌زند. `restoreJobs` پس از تازه کردن صفحه دوباره به وظیفه‌های در حال اجرا متصل می‌شود. |
| `style.css` | متغیرهای CSS برای پالت رنگ، رنگ‌های وضعیت، چیدمان واکنش‌گرا، حلقهٔ فوکوس و پشتیبانی از کاهش حرکت. فقط فونت‌های سیستمی، پس بدون اینترنت هم کار می‌کند. |

### `download.mjs`: دانلودر (حدود ۱٬۲۰۰ خط)

می‌توانید آن را از بالا تا پایین بخوانید؛ بلوک‌های اصلی:

| تابع | کاری که می‌کند |
|---|---|
| `parseCLI` | گزینه‌های فهرست‌شده در [بالا](#cli) را می‌خواند. |
| `prepareSession` | جریان تصمیم‌گیری در [بخش نشست](#startflow). |
| `loginWithCredentialsInline` | ورود سه‌درخواستی، با یک «جعبهٔ کوکی» کوچک مخصوص خودش (`SimpleCookieStore`) بر پایهٔ `https.request`. |
| `readSessionFile` / `writeSessionFileMulti` | خواندن و نوشتن `session.json` (قالب قدیمی تک‌کوکی را هم می‌فهمد). |
| `fetchChapters` | API جدید `/api/v1/lms/courses/<id>/outline/` را امتحان می‌کند و در صورت ناموفق بودن به `/api/v1/courses/<slug>/chapters/` بازمی‌گردد. |
| `fetchUnitVideoUrl`, `pickBestVideoUrl` | API جدید: کیفیت‌ها را فهرست می‌کند و MP4 با **بالاترین رزولوشن** را برمی‌گزیند. |
| `fetchUnitDetails` | API جدید: زیرنویس (`caption_file`) و پیوست‌ها (`resources`). |
| `extractVideoSources`, `pickBestSource`, … | API قدیمی: HTML درس را برای `<source>`، `<track>` و پیوندهای پیوست می‌کاود. |
| `downloadToFile` | موتور اصلی: ازسرگیری با `.part` + `Range`، ۳ تلاش با تأخیر فزاینده، مهلت ۴۵ ثانیه بی‌فعالیتی، بررسی اندازه، تغییر نام اتمی، نمایش نوار پیشرفت. |
| `mediaHeaders` | سرایندهایی که شبیه یک درخواست واقعی `<video>` هستند (نه یک فراخوان AJAX) و از بلاک شدن 403 توسط CDN جلوگیری می‌کنند. |
| `main` | همه را هماهنگ می‌کند: نشست ← فهرست مطالب ← برای هر فصل و هر درس ویدیویی ← دانلود ویدیو، زیرنویس، پیوست‌ها ← چاپ مجموع‌ها. |

---

<a id="api"></a>

## 🔌 API‌ی HTTP و رویدادهای زنده

سرور یک API کوچک ارائه می‌دهد. صفحه از آن استفاده می‌کند و اسکریپت‌های خودتان هم می‌توانند.

| متد و مسیر | بدنه | خروجی |
|---|---|---|
| `POST /api/jobs` | `{ courseUrl, email, password, forceLogin? }` | `{ id }` و وظیفه را شروع می‌کند |
| `GET /api/jobs` | ندارد | فهرست وظیفه‌ها (`id`، `courseUrl`، `email`، `status`، `courseTitle`، `createdAt`) |
| `GET /api/jobs/:id` | ندارد | تصویر کامل وظیفه ([مدل داده](#datamodel)) |
| `GET /api/jobs/:id/stream` | ندارد | یک جریان **Server-Sent Events** |
| `POST /api/jobs/:id/retry` | `{ forceLogin? }` (اختیاری) | `{ ok: true }`؛ اگر هنوز در حال اجرا باشد `409` |

### رویدادهای `/stream`

| رویداد | محتوا | کاربرد |
|---|---|---|
| `init` | کل تصویر وظیفه | نخستین نمایش، یا پس از اتصال دوباره |
| `status` | `{ status, code? }` | برچسب سرایند کارت |
| `meta` | `{ courseTitle?, outputFolder? }` | عنوان کارت و مسیر خروجی |
| `auth` | `{ text }` | نتیجهٔ ورود |
| `chapter` | `{ index, title, order }` | ساختن بلوک فصل |
| `unit` | `{ chapterIndex, unit }` | ساختن یا به‌روزرسانی ردیف جلسه |
| `progress` | `{ chapterIndex, fileName, percent, sizeStr, speedStr }` | حرکت دادن نوار |
| `summary` | `{ total, downloaded, skipped, failed }` | خط مجموع‌ها |
| `error` | `{ message }` | بنر خطای قرمز |
| `log` | `{ line }` | پنل خروجی خام |

نمونه با `curl`:

```bash
curl -s -X POST localhost:4680/api/jobs \
  -H 'Content-Type: application/json' \
  -d '{"courseUrl":"https://maktabkhooneh.org/course/…-mk6185/","email":"you@example.com","password":"…"}'
# → {"id":"6f1c…"}
curl -N localhost:4680/api/jobs/6f1c…/stream
```

---

<a id="config"></a>

## ⚙️ پیکربندی

| متغیر | پیش‌فرض | معنی |
|---|---|---|
| `PORT` | `4680` | درگاه رابط کاربری. `PORT=5000 node server.mjs` (در Windows PowerShell: `$env:PORT=5000; node server.mjs`). |
| `HOST` | `127.0.0.1` | رابطی که روی آن گوش داده می‌شود. آن را تغییر ندهید. به [امنیت](#security) نگاه کنید. |
| `MK_COOKIE` | ندارد | یک رشتهٔ کوکی که بر `session.json` غلبه می‌کند. |
| `MK_COOKIE_FILE` | ندارد | مسیر فایلی که آن رشتهٔ کوکی را نگه می‌دارد. |
| `MK_SAMPLE_BYTES` | `0` | فقط *N* بایت اول هر ویدیو را دانلود می‌کند. برای دانلود کامل آن را تنظیم نکنید. متغیرهای محیطی به دانلودر به ارث می‌رسند، پس تنظیم آن بر وظیفه‌های رابط کاربری هم اثر می‌گذارد. |
| `MK_DOWNLOAD_SCRIPT` | `./download.mjs` | دانلودر را عوض می‌کند (آزمون‌ها از این برای وصل کردن نسخهٔ جعلی استفاده می‌کنند). |

---

<a id="security"></a>

## 🔒 نکات امنیتی

- **سرور فقط روی `127.0.0.1` گوش می‌دهد.** دستگاه‌های دیگر روی Wi-Fi شما نمی‌توانند آن را باز کنند. `HOST` را به `0.0.0.0` تغییر ندهید، مگر اینکه خودتان احراز هویت و HTTPS را جلوی آن بگذارید.
- **رمز عبورٔ شما** از مرورگر به سرور محلی روی HTTP ساده فرستاده می‌شود (روی loopback اشکالی ندارد)، تا پایان عمر وظیفه در حافظه نگه داشته می‌شود تا *Retry* کار کند، و به‌عنوان آرگومان خط فرمان به دانلودر داده می‌شود. روی یک رایانهٔ اشتراکی، کاربران محلی دیگر ممکن است در حین اجرای وظیفه آن را در فهرست فرایندها ببینند. رابط کاربری هرگز آن را روی دیسک نمی‌نویسد.
- **`session.json`** یک کوکی ورود معتبر دارد. در git نادیده گرفته می‌شود؛ آن را خصوصی نگه دارید.
- **چیزی به اشخاص ثالث ارسال نمی‌شود.** تنها ترافیک شبکه به `maktabkhooneh.org` و CDN ویدیوی آن است.
- با بستن سرور، همهٔ وظیفه‌ها و رمز عبور‌ها فراموش می‌شوند.
- **فقط محتوایی را دانلود کنید که دسترسی قانونی به آن دارید.**

---

<a id="tests"></a>

## 🧪 آزمون‌ها

```bash
npm test        # or: node test/smoke.mjs
```

آزمون دود (smoke test) سرور واقعی `server.mjs` را روی یک درگاه آزاد همراه با یک **دانلودر جعلی** (`test/mock-download.mjs`) اجرا می‌کند که همان قالب خطوط نسخهٔ واقعی را چاپ می‌کند، از جمله هشدارها، یک درس قفل‌شده، یک شکست، تلاش‌های دوباره و یک زیرنویس. سپس API را صدا می‌زند و بررسی می‌کند که هر جلسه در وضعیت درست پایان یافته، دانلود زیرنویس نوار پیشرفت ویدیو را بازنویسی نمی‌کند و مجموع‌ها درست‌اند. نیازی به شبکه یا حساب کاربری نیست.

---

<a id="faq"></a>

## 🛠 عیب‌یابی و پرسش‌های متداول

<details>
<summary><b>خطای «Not logged in. Session invalid» یا رمز عبورٔ اشتباه</b></summary>

ایمیل و رمز عبور را بررسی کنید، سپس **ورود مجدد اجباری** را تیک بزنید و دوباره شروع کنید. حساب‌هایی که از ورود با Google، کد پیامکی یا CAPTCHA استفاده می‌کنند نمی‌توانند با ایمیل + رمز عبور وارد شوند. به‌جایش از `MK_COOKIE` استفاده کنید (`csrftoken` و `sessionid` را از ابزار توسعه‌دهندهٔ مرورگرتان کپی کنید).
</details>

<details>
<summary><b>یک جلسه <code>HTTP 403</code> نشان می‌دهد</b></summary>

پیوندهای ویدیو امضاشده‌اند و منقضی می‌شوند، و CDN ممکن است درخواست‌هایی را که ربات می‌پندارد رد کند. روی **تلاش دوباره برای این جلسه** بزنید: اجرای جدید پیوندهای تازه می‌گیرد. اگر ادامه داشت، *ورود مجدد اجباری* را تیک بزنید.
</details>

<details>
<summary><b>یک جلسه «skipped: Locked / no access» است</b></summary>

حساب شما به آن درس دسترسی ندارد (خریداری نشده یا رایگان نیست). این یک اشکال نیست و ابزار آن را دور نمی‌زند.
</details>

<details>
<summary><b>نوار <code>--%</code> نشان می‌دهد یا مجموعی ندارد</b></summary>

سرور اندازهٔ فایل را اعلام نکرده، پس درصد نامشخص است. بایت‌های دانلودشده و سرعت همچنان به‌روز می‌شوند.
</details>

<details>
<summary><b>زبانهٔ مرورگر را بستم. آیا متوقف شد؟</b></summary>

نه. وظیفه در سرور اجرا می‌شود. دوباره <http://localhost:4680> را باز کنید؛ کارت با پیشرفت زنده دوباره ظاهر می‌شود. اگر **ترمینالی** را که `node server.mjs` در آن اجرا می‌شود بسته باشید، متوقف شده است؛ فقط دوباره آن را اجرا کنید و Start بزنید. فایل‌های تمام‌شده رد می‌شوند و فایل‌های ناتمام ازسر گرفته می‌شوند.
</details>

<details>
<summary><b>«Port 4680 is in use»</b></summary>

برنامهٔ دیگری از آن استفاده می‌کند. درگاه دیگری انتخاب کنید: `PORT=4690 node server.mjs`.
</details>

<details>
<summary><b>فایل من کجاست؟</b></summary>

خط *ذخیره شد در* (Saved to:) زیر هر جلسهٔ تمام‌شده مسیر کامل را نشان می‌دهد. همه‌چیز زیر پوشهٔ `download/` پروژه است.
</details>

<details>
<summary><b>آیا می‌توانم چند دوره را هم‌زمان دانلود کنم؟</b></summary>

بله، وظیفه‌های بیشتری شروع کنید؛ هر کدام کارت خودش را می‌گیرد. آن‌ها `session.json` را به اشتراک می‌گذارند و موازی اجرا می‌شوند، پس برای دوره‌های بزرگ بهتر است (هم برای سایت و هم برای پهنای باند شما) آن‌ها را یکی‌یکی اجرا کنید.
</details>

---

<a id="license"></a>

## 📄 مجوز

کد رابط کاربری (همه‌چیز به‌جز `download.mjs`) تحت **مجوز MIT** منتشر شده است؛ به [`LICENSE`](LICENSE) نگاه کنید.

فایل `download.mjs` تحت **GPL-3.0** باقی می‌ماند (به [`LICENSE-GPL-3.0`](LICENSE-GPL-3.0) نگاه کنید)، چون کد GPL متعلق به شخص ثالث است و نمی‌توان مجوز آن را تغییر داد. این دو به‌صورت برنامه‌های جداگانه اجرا می‌شوند: رابط کاربری `download.mjs` را به‌عنوان یک فرایند فرزند راه‌اندازی می‌کند.

پرسش یا ایده دارید؟ **nissay87@gmail.com**

</div>

<div align="center">
<sub>برای کسانی ساخته شده که دوست دارند دانلودهایشان را تا آخر ببینند.</sub>
</div>
