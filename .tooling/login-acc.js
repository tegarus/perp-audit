const { chromium } = require('playwright');
const fs = require('fs');

const creds = require('./creds.json');
const EMAIL = process.argv[2] === '2' ? creds.acc2 : creds.acc1;

(async () => {
  const ctx = await chromium.launchPersistentContext(`./profile-${process.argv[2] || '1'}`, {
    channel: 'chrome',
    headless: false,
    viewport: null,
    args: ['--start-maximized'],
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
  await p.waitForTimeout(12000);

  console.log('url', p.url());
  console.log('title', await p.title());
  console.log('--- body ---');
  console.log((await p.locator('body').innerText().catch(() => '')).slice(0, 500));
  await p.screenshot({ path: `shot-acc${process.argv[2] || '1'}-login.png`, fullPage: true });
  fs.writeFileSync(`state${process.argv[2] || '1'}.json`, JSON.stringify(await ctx.storageState(), null, 1));
  await ctx.close();
})();
