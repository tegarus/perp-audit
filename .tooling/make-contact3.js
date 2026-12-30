const { chromium } = require('playwright');
const fs = require('fs');

const VICTIM_EMAIL = 'victim-probe@example.com';

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state2.json' });
  const p = await ctx.newPage();

  const posts = [];
  p.on('response', async r => {
    if (r.request().method() === 'GET' || !/app\.omnisend\.com\/REST/.test(r.url())) return;
    let body = '';
    try { body = (await r.text()).slice(0, 400); } catch (_) {}
    posts.push({ s: r.status(), m: r.request().method(), u: r.url().replace('https://app.omnisend.com', ''), body });
  });

  await p.goto('https://app.omnisend.com/audience/imports/wizard/contact', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(7000);

  const f = p.locator('#single-contact-import-email');
  await f.waitFor({ timeout: 15000 });
  await f.click();
  await f.pressSequentially(VICTIM_EMAIL, { delay: 40 });
  await p.waitForTimeout(1200);

  const chk = p.locator('#single-contact-import-permission-input');
  await chk.check({ force: true }).catch(() => {});
  await p.waitForTimeout(800);

  const add = p.locator('button', { hasText: 'Add contact' }).first();
  console.log('add enabled:', await add.isEnabled().catch(() => false));
  await add.click({ timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(9000);

  console.log('final url', p.url());
  for (const x of posts) console.log(`${x.s} ${x.m} ${x.u}\n   ${x.body.replace(/\s+/g, ' ')}`);
  await p.screenshot({ path: 'shot-contact3.png', fullPage: true });
  fs.writeFileSync('state2.json', JSON.stringify(await ctx.storageState(), null, 1));
  await b.close();
})();
