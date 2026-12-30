const { chromium } = require('playwright');
const fs = require('fs');

const EMAIL = 'tamategar111@gmail.com';
const PW = fs.readFileSync('pw.txt', 'utf8').trim();

(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: false });
  const p = await b.newPage();
  const log = [];
  p.on('request', r => {
    if (!/app\.omnisend\.com/.test(r.url())) return;
    log.push({ m: r.method(), u: r.url().replace('https://app.omnisend.com', ''), post: (r.postData() || '').slice(0, 500) });
  });
  p.on('response', async r => {
    if (!/app\.omnisend\.com/.test(r.url())) return;
    let body = '';
    try { body = (await r.text()).slice(0, 300); } catch (_) {}
    const e = log.find(x => x.u === r.url().replace('https://app.omnisend.com', '') && !x.status);
    if (e) { e.status = r.status(); e.body = body; }
  });

  await p.goto('https://app.omnisend.com/registration', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  await p.getByText('Sign up with Email', { exact: false }).first().click();
  await p.waitForTimeout(2000);

  await p.fill('input[type=email]', EMAIL);
  await p.waitForTimeout(1200);   // let the email blur check fire
  await p.fill('input[type=password]', PW);
  await p.locator('button', { hasText: 'Ecommerce' }).first().click({ timeout: 15000 });
  await p.waitForTimeout(600);
  const boxes = p.locator('input[type=checkbox]');
  if (await boxes.count()) await boxes.nth(0).check({ force: true }).catch(() => {});
  await p.waitForTimeout(400);

  await p.locator('button', { hasText: /^Sign up$/ }).first().click({ timeout: 15000 });
  await p.waitForTimeout(12000);

  console.log('url', p.url());
  for (const e of log) console.log(JSON.stringify(e));
  console.log('--- body ---');
  console.log((await p.locator('body').innerText().catch(() => '')).slice(0, 500));
  await p.screenshot({ path: 'shot-signup2.png', fullPage: true });
  await b.close();
})();
