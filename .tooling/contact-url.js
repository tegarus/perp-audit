const { chromium } = require('playwright');
const fs = require('fs');

const CT = '6b3583155be0453d44e2cb2b';

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state2.json' });
  const p = await ctx.newPage();

  const calls = [];
  p.on('response', async r => {
    const u = r.url();
    if (!/app\.omnisend\.com\/REST/.test(u) || /mixpanel|tracking/i.test(u)) return;
    let body = '';
    try { body = (await r.text()).slice(0, 260); } catch (_) {}
    calls.push({ s: r.status(), m: r.request().method(), u: u.replace('https://app.omnisend.com', ''), body });
  });

  await p.goto('https://app.omnisend.com/audience/segments/contact-list', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(9000);

  // open the row that holds the probe contact
  const row = p.locator('tr', { hasText: 'victim-probe' }).first();
  if (await row.count()) await row.click().catch(() => {});
  else await p.locator('text=victim-probe').first().click().catch(() => {});
  await p.waitForTimeout(8000);

  console.log('url', p.url());
  for (const c of calls) {
    if (c.u.includes(CT) || c.u.includes('contact') || /contact/i.test(c.body)) {
      console.log(`${c.s} ${c.m} ${c.u}\n   ${c.body.replace(/\s+/g, ' ').slice(0, 200)}`);
    }
  }
  await b.close();
})();
