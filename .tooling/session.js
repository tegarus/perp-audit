const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const EMAIL = 'tamategar111@gmail.com';
const PW = fs.readFileSync('pw.txt', 'utf8').trim();
const CODE_FILE = path.join(__dirname, 'code.txt');
const STATE_FILE = path.join(__dirname, 'state.json');
const DONE_FILE = path.join(__dirname, 'session-done.txt');

const log = (...a) => {
  const line = `[${new Date().toISOString().slice(11, 19)}] ${a.join(' ')}`;
  console.log(line);
  fs.appendFileSync('session.log', line + '\n');
};

const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  fs.writeFileSync(CODE_FILE, '');
  fs.writeFileSync(DONE_FILE, '');
  const b = await chromium.launch({ channel: 'chrome', headless: false });
  const ctx = await b.newContext();
  const p = await ctx.newPage();

  await p.goto('https://app.omnisend.com/login', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  await p.fill('input[type=email]', EMAIL);
  await p.fill('input[type=password]', PW);
  await p.locator('button', { hasText: /^Log in$/ }).first().click();
  await p.locator('button', { hasText: /^Verify$/ }).first().waitFor({ timeout: 25000 });
  log('READY at code screen — waiting for code.txt');

  let used = '';
  const deadline = Date.now() + 25 * 60 * 1000;

  while (Date.now() < deadline) {
    await wait(2000);

    const raw = fs.existsSync(CODE_FILE) ? fs.readFileSync(CODE_FILE, 'utf8').trim() : '';
    if (raw && raw !== used && /^\d{6}$/.test(raw)) {
      used = raw;
      log('GOT code', raw);
      const target = p.locator('input:not([type=email]):not([type=password]):not([type=checkbox]):not([type=hidden])').first();
      await target.click().catch(() => {});
      await target.fill('', { timeout: 10000 }).catch(() => {});
      await target.pressSequentially(raw, { delay: 70 });
      log('typed', await target.inputValue());
      await p.locator('button', { hasText: /^Verify$/ }).first().click({ timeout: 15000 }).catch(() => {});
      await p.waitForTimeout(9000);

      if (!/\/login/.test(p.url())) {
        log('LOGGED IN', p.url());
        fs.writeFileSync(STATE_FILE, JSON.stringify(await ctx.storageState(), null, 1));
        fs.writeFileSync(DONE_FILE, 'ok');
        await p.screenshot({ path: 'shot-dashboard.png', fullPage: true });
        // stay alive so the page keeps its session
        setInterval(async () => {
          try { fs.writeFileSync(STATE_FILE, JSON.stringify(await ctx.storageState(), null, 1)); } catch (_) {}
        }, 30000);
        return;
      }
      log('rejected — still on login');
      fs.writeFileSync(DONE_FILE, 'bad-code');
    }
  }
  log('TIMEOUT, closing');
  await b.close();
})();
