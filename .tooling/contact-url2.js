const { chromium } = require('playwright');

const CT = '6b3583155be0453d44e2cb2b';

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state2.json' });
  const p = await ctx.newPage();

  const calls = [];
  p.on('response', async r => {
    const u = r.url();
    if (!/app\.omnisend\.com\/REST/.test(u) || /mixpanel|tracking|properties|brandStats|subscriberCounts|metadata|plans/i.test(u)) return;
    let body = '';
    try { body = (await r.text()).slice(0, 240); } catch (_) {}
    calls.push({ s: r.status(), m: r.request().method(), u: u.replace('https://app.omnisend.com', ''), body });
  });

  await p.goto('https://app.omnisend.com/audience/segments/contact-list', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(9000);

  const cell = p.locator('td, [role=row], div').filter({ hasText: 'victim-probe@example.com' }).first();
  await cell.click({ timeout: 15000 }).catch(e => console.log('click err', e.message.slice(0, 60)));
  await p.waitForTimeout(9000);

  console.log('url', p.url());
  for (const c of calls) console.log(`${c.s} ${c.m} ${c.u}\n   ${c.body.replace(/\s+/g, ' ').slice(0, 180)}`);
  await p.screenshot({ path: 'shot-cdetail.png', fullPage: true });
  await b.close();
})();
