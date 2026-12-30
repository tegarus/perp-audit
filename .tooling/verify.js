const { chromium } = require('playwright');
const fs = require('fs');

const EMAIL = 'tamategar111@gmail.com';
const PW = fs.readFileSync('pw.txt', 'utf8').trim();
const CODE = process.argv[2];

(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: false });
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  const seen = [];
  p.on('response', async r => {
    const req = r.request();
    if (req.method() !== 'GET' && /omnisend\.com/.test(r.url()) && !/google|doubleclick|facebook|hotjar|segment|sentry|linkedin/.test(r.url())) {
      let body = '';
      try { body = (await r.text()).slice(0, 300); } catch (_) {}
      seen.push({ status: r.status(), u: r.url().replace('https://app.omnisend.com', '').slice(0, 110), post: (req.postData() || '').slice(0, 150), body });
    }
  });

  await p.goto('https://app.omnisend.com/login', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  await p.fill('input[type=email]', EMAIL);
  await p.fill('input[type=password]', PW);
  await p.locator('button', { hasText: /^Log in$/ }).first().click();
  await p.waitForTimeout(4000);

  if (CODE) {
    // table stakes: wait for the code screen before typing into it
    await p.locator('button', { hasText: /^Verify$/ }).first().waitFor({ timeout: 20000 });
    const target = p.locator('input:not([type=email]):not([type=password]):not([type=checkbox]):not([type=hidden])').first();
    await target.waitFor({ timeout: 20000 });
    await target.click();
    await target.pressSequentially(CODE, { delay: 80 });
    console.log('typed', await target.inputValue());
    await p.locator('button', { hasText: /^Verify$/ }).first().click({ timeout: 15000 });
    await p.waitForTimeout(10000);
  }

  console.log('url', p.url());
  console.log('title', await p.title());
  console.log(JSON.stringify(seen, null, 1));
  console.log('--- body ---');
  console.log((await p.locator('body').innerText().catch(() => '')).slice(0, 400));

  fs.writeFileSync('state.json', JSON.stringify(await ctx.storageState(), null, 1));
  await p.screenshot({ path: 'shot-loggedin.png', fullPage: true });
  await ctx.close();
  await b.close();
})();
