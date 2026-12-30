const { chromium } = require('playwright');
const fs = require('fs');

const creds = require('./creds.json');
const EMAIL = process.argv[2] === '2' ? creds.acc2 : creds.acc1;
const CODE = process.argv[3];
const IDX = process.argv[2] || '1';

(async () => {
  const ctx = await chromium.launchPersistentContext(`./profile-${IDX}`, {
    channel: 'chrome', headless: false, viewport: null, args: ['--start-maximized'],
  });
  await ctx.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });
  const p = await ctx.newPage();

  await p.goto('https://app.omnisend.com/login', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2500);
  await p.fill('input[type=email]', EMAIL);
  await p.fill('input[type=password]', creds.pw);
  await p.locator('button', { hasText: /^Log in$/ }).first().click();

  await p.locator('button', { hasText: /^Verify$/ }).first().waitFor({ timeout: 25000 });
  const f = p.locator('input:not([type=email]):not([type=password]):not([type=checkbox]):not([type=hidden])').first();
  await f.waitFor({ timeout: 20000 });
  await f.click();
  await f.pressSequentially(CODE, { delay: 80 });
  console.log('typed', await f.inputValue());
  await p.locator('button', { hasText: /^Verify$/ }).first().click();
  await p.waitForTimeout(14000);

  console.log('url', p.url());
  console.log('title', await p.title());
  console.log('--- body ---');
  console.log((await p.locator('body').innerText().catch(() => '')).slice(0, 700));
  await p.screenshot({ path: `shot-acc${IDX}-after.png`, fullPage: true });
  fs.writeFileSync(`state${IDX}.json`, JSON.stringify(await ctx.storageState(), null, 1));
  await ctx.close();
})();
