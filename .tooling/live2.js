const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const WHICH = process.argv[2] === '2' ? '2' : '1';
const creds = require('./creds.json');
const EMAIL = WHICH === '2' ? creds.acc2 : creds.acc1;
const CODE_FILE = path.join(__dirname, 'code.txt');
const DONE_FILE = path.join(__dirname, 'done.txt');
const LOGIN_FILE = path.join(__dirname, 'relogin.txt');

const log = (...a) => {
  const line = `[${new Date().toTimeString().slice(0, 8)}] ${a.join(' ')}`;
  console.log(line);
  fs.appendFileSync('session2.log', line + '\n');
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const codeLoc = p => p.locator('input:not([type=email]):not([type=password]):not([type=checkbox]):not([type=hidden])').first();

(async () => {
  fs.writeFileSync(CODE_FILE, '');
  fs.writeFileSync(DONE_FILE, '');
  fs.writeFileSync(LOGIN_FILE, '');

  const ctx = await chromium.launchPersistentContext(`./profile-${WHICH}`, {
    channel: 'chrome', headless: false, viewport: null, args: ['--start-maximized'],
  });
  await ctx.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });
  const p = await ctx.newPage();

  const toLogin = async () => {
    await p.goto('https://app.omnisend.com/login', { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2000);
    await p.fill('input[type=email]', EMAIL).catch(() => {});
    await p.fill('input[type=password]', creds.pw).catch(() => {});
    await p.locator('button', { hasText: /^Log in$/ }).first().click().catch(() => {});
    await p.locator('button', { hasText: /^Verify$/ }).first().waitFor({ timeout: 25000 }).catch(() => {});
  };

  await toLogin();
  log(`READY acc=${WHICH} (${EMAIL})`);

  let used = '';
  const deadline = Date.now() + 45 * 60 * 1000;

  while (Date.now() < deadline) {
    await wait(1500);

    // manual re-login nudge
    if (fs.existsSync(LOGIN_FILE) && fs.readFileSync(LOGIN_FILE, 'utf8').trim()) {
      fs.writeFileSync(LOGIN_FILE, '');
      log('RELOGIN requested');
      await toLogin();
      log('READY again');
      continue;
    }

    const raw = fs.existsSync(CODE_FILE) ? fs.readFileSync(CODE_FILE, 'utf8').trim() : '';
    if (!raw || raw === used || !/^\d{6}$/.test(raw)) continue;
    used = raw;
    log('GOT code', raw);

    const verifyBtn = p.locator('button', { hasText: /^Verify$/ }).first();
    if (!(await verifyBtn.count())) { await toLogin(); }

    const f = codeLoc(p);
    await f.waitFor({ timeout: 20000 });
    await f.click();
    await f.pressSequentially(raw, { delay: 70 });
    log('typed', await f.inputValue());
    await verifyBtn.click({ timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(10000);

    const url = p.url();
    const body = await p.locator('body').innerText().catch(() => '');
    log('after verify url=', url);

    if (!/\/login/.test(url)) {
      log('LOGGED IN');
      fs.writeFileSync(DONE_FILE, 'ok');
      await p.screenshot({ path: `shot-acc${WHICH}-in.png`, fullPage: true });

      // ---- recon: record workspace ids / urls seen on the landing screen ----
      const info = await p.evaluate(() => ({
        url: location.href,
        text: document.body.innerText.slice(0, 1500),
        ids: [...document.querySelectorAll('[data-id],[id]')].map(e => e.id).filter(Boolean).slice(0, 40),
      }));

      // keep the browser alive indefinitely; refresh state every 20s
      while (true) {
        await wait(20000);
        fs.writeFileSync(`state${WHICH}.json`, JSON.stringify(await ctx.storageState(), null, 1));
      }
    }

    if (/incorrect/i.test(body)) {
      log('code rejected — waiting for a NEW code on the same screen');
      fs.writeFileSync(DONE_FILE, 'bad-code');
    }
  }
})();
