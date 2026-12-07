/**
 * Mock stand-in for download.mjs.
 * Prints exactly the same line formats as the real script (including the
 * "⚠️ " prefix that logWarn adds) so server.mjs's parser can be tested
 * without network access or real credentials.
 *
 *   MOCK_DELAY_MS   pause between progress ticks (default 20)
 *   MOCK_HOLD_MS    keep the process alive at the end (used for screenshots)
 */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const DELAY = Number(process.env.MOCK_DELAY_MS || 20);
const bar = (r) => '█'.repeat(Math.round(r * 24)) + '░'.repeat(24 - Math.round(r * 24));

async function progress(name, totalMB, upTo = 1) {
    for (let p = 0; p <= upTo + 1e-9; p += 0.125) {
        const pct = (p * 100).toFixed(1) + '%';
        process.stdout.write(`\r  ⬇️  [${bar(p)}] ${pct}  ${(p * totalMB).toFixed(1)} MB / ${totalMB.toFixed(1)} MB  2.4 MB/s`);
        await sleep(DELAY);
    }
    if (upTo >= 1) process.stdout.write('\n');
}

console.log('ℹ️ Session valid (user: test@example.com)');
console.log('🔐 Auth check: \u001b[32mAuthenticated\u001b[0m');
console.log('📚 Course slug: \u001b[1msql-server-performance-tuning-mk6185\u001b[0m');
console.log(`📁 Output folder: \u001b[36m${process.env.MOCK_OUT || process.cwd()}/download/sql-server-performance-tuning-mk6185\u001b[0m`);

console.log('📖 Chapter 1/2: \u001b[1mIntroduction\u001b[0m');
console.log('📥 Downloading: 01 - Welcome.mp4');
await progress('01', 48.2);
console.log('✅ DOWNLOADED: 01 - Welcome.mp4');
console.log('📝 Subtitle: 01 - Welcome.vtt');
await progress('sub', 0.1);
console.log('✅ SUBTITLE: 01 - Welcome.vtt');

console.log('📥 Downloading: 02 - Setup.mp4');
console.log('⚠️ Retry 1/3 for 02 - Setup.mp4 after error: HTTP 403 [server=ArvanCloud]');
console.log('⚠️ Retry 2/3 for 02 - Setup.mp4 after error: HTTP 403 [server=ArvanCloud]');
console.log('\u001b[31m❌ FAIL 02 - Setup.mp4: HTTP 403 [server=ArvanCloud]\u001b[0m');

console.log('📖 Chapter 2/2: \u001b[1mWait statistics\u001b[0m');
console.log('⚠️ 🔒 Locked/No access: 01 - Premium topic.mp4');
console.log('📥 Downloading: 02 - Already here.mp4');
console.log('\u001b[33m🟡 SKIP exists: 02 - Already here.mp4\u001b[0m');
// a failure that happens before any "Downloading" line (e.g. lecture page HTTP error)
console.log('\u001b[31m❌ FAIL 04 - Broken page.mp4: HTTP 500\u001b[0m');
console.log('📥 Downloading: 03 - Live session.mp4');
await progress('03', 120.5, 0.5);
if (process.env.MOCK_HOLD_MS) await sleep(Number(process.env.MOCK_HOLD_MS));
process.stdout.write('\n');
console.log('✅ DOWNLOADED: 03 - Live session.mp4');

console.log('—'.repeat(40));
console.log('📊 Total lecture units: 5');
console.log('✅ Downloaded: 2');
console.log('🟡 Skipped: 2');
console.log('❌ Failed: 2');
