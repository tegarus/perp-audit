const { chromium } = require('playwright');
const fs = require('fs');

const EMAIL = 'tamategar111@gmail.com';
const PW = fs.readFileSync('pw.txt', 'utf8').trim();

(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: false });
  const p = await b.newPage();
  const seen = [];
  p.on('response', async r => {
    const req = r.request();
    if (req.method() !== 'GET' && /omnisend\.com/.test(r.url()) && !/google|doubleclick|facebook|hotjar|segment|sentry/.test(r.url())) {
      let body = '';
      try { body = (await r.text()).slice(0, 400); } catch (_) {}
      seen.push({ status: r.status(), u: r.url().slice(0, 120), post: (req.postData() || '').slice(0, 250), body });
    }
  });

  await p.goto('https://app.omnisend.com/login', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  await p.fill('input[type=email]', EMAIL);
  await p.fill('input[type=password]', PW);
  await p.locator('button', { hasText: /^Log in$/ }).first().click({ timeout: 15000 });
  await p.waitForTimeout(9000);

  console.log('url', p.url());
  console.log('--- omnisend non-GET ---');
  console.log(JSON.stringify(seen, null, 1));
  console.log('--- page text ---');
  console.log((await p.locator('body').innerText().catch(() => '')).slice(0, 400));
  await p.screenshot({ path: 'shot-login.png', fullPage: true });
  fs.writeFileSync('cookies.json', JSON.stringify(await p.context().cookies(), null, 1));
  await b.close();
})();
