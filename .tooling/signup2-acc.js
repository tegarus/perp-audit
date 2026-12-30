const { chromium } = require('playwright');
const fs = require('fs');

// second workspace account — separate browser profile, minimal automation fingerprint
const EMAIL = process.argv[2];
const PW = fs.readFileSync('pw2.txt', 'utf8').trim();

(async () => {
  const ctx = await chromium.launchPersistentContext('./profile-2', {
    channel: 'chrome',
    headless: false,
    viewport: null,
    args: ['--start-maximized'],
  });
  // hide the webdriver flag before any page script runs
  await ctx.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });
  const p = await ctx.newPage();
  const log = [];
  p.on('response', async r => {
    if (!/app\.omnisend\.com\/REST/.test(r.url()) || r.request().method() === 'GET') return;
    let body = '';
    try { body = (await r.text()).slice(0, 250); } catch (_) {}
    log.push({ status: r.status(), u: r.url().replace('https://app.omnisend.com', ''), body });
  });

  await p.goto('https://app.omnisend.com/registration', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2500);
  await p.getByText('Sign up with Email', { exact: false }).first().click();
  await p.waitForTimeout(2500);

  await p.fill('input[type=email]', EMAIL);
  await p.waitForTimeout(1400);
  await p.fill('input[type=password]', PW);
  await p.locator('button', { hasText: 'Ecommerce' }).first().click();
  await p.waitForTimeout(700);
  const boxes = p.locator('input[type=checkbox]');
  if (await boxes.count()) await boxes.nth(0).check({ force: true }).catch(() => {});
  await p.waitForTimeout(600);

  await p.locator('button', { hasText: /^Sign up$/ }).first().click();
  await p.waitForTimeout(14000);

  console.log('url', p.url());
  console.log(JSON.stringify(log, null, 1));
  console.log('--- body ---');
  console.log((await p.locator('body').innerText().catch(() => '')).slice(0, 350));
  await p.screenshot({ path: 'shot-acc2.png', fullPage: true });
  fs.writeFileSync('state2.json', JSON.stringify(await ctx.storageState(), null, 1));
  await ctx.close();
})();
