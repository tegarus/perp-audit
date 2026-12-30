const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state2.json' });
  const p = await ctx.newPage();
  const cap = [];
  p.on('request', r => {
    if (r.method() === 'GET' || !/contactsExports/.test(r.url())) return;
    cap.push({ m: r.method(), u: r.url().replace('https://app.omnisend.com', ''), body: (r.postData() || '').slice(0, 400) });
  });
  p.on('response', async r => {
    if (!/contactsExports/.test(r.url())) return;
    let t = '';
    try { t = (await r.text()).slice(0, 250); } catch (_) {}
    const e = cap.find(x => x.u === r.url().replace('https://app.omnisend.com', '') && !x.status);
    if (e) { e.status = r.status(); e.res = t; }
  });

  await p.goto('https://app.omnisend.com/audience/exports', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(9000);
  console.log('landed', p.url());

  await p.getByText('New export', { exact: true }).first().click({ timeout: 15000 }).catch(e => console.log('open err'));
  await p.waitForTimeout(2500);
  await p.getByText('All contacts', { exact: true }).first().click().catch(e => console.log('opt err'));
  await p.waitForTimeout(1000);
  await p.locator('[data-tid=new-export-confirm]').first().click({ timeout: 15000 }).catch(e => console.log('confirm err'));
  await p.waitForTimeout(10000);

  console.log('url', p.url());
  for (const c of cap) console.log(`${c.status} ${c.m} ${c.u}\n   req ${c.body}\n   res ${(c.res || '').slice(0, 200)}`);
  await p.screenshot({ path: 'shot-exports-page.png', fullPage: true });
  await b.close();
})();
