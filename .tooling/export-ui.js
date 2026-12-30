const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state2.json' });
  const p = await ctx.newPage();
  const cap = [];
  p.on('request', r => {
    const u = r.url();
    if (r.method() === 'GET') return;
    if (!/contactsExports|contactsDataExport/.test(u)) return;
    cap.push({ m: r.method(), u: u.replace('https://app.omnisend.com', ''), body: (r.postData() || '').slice(0, 500) });
  });
  p.on('response', async r => {
    if (!/contactsExports|contactsDataExport/.test(r.url())) return;
    let t = '';
    try { t = (await r.text()).slice(0, 200); } catch (_) {}
    const e = cap.find(x => x.u === r.url().replace('https://app.omnisend.com', '') && !x.status);
    if (e) { e.status = r.status(); e.res = t; }
  });

  await p.goto('https://app.omnisend.com/audience/segments/contact-list', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(9000);

  // tick the only contact
  await p.locator('input[type=checkbox]').nth(1).check({ force: true }).catch(() => {});
  await p.waitForTimeout(800);
  await p.locator('button', { hasText: /Actions/i }).first().click().catch(() => {});
  await p.waitForTimeout(1500);
  const txt = await p.locator('body').innerText();
  const m = txt.match(/Export/i);
  console.log('menu has Export:', !!m);
  await p.getByText(/^Export/i).first().click().catch(() => {});
  await p.waitForTimeout(6000);

  console.log('url', p.url());
  for (const c of cap) console.log(`${c.status} ${c.m} ${c.u}\n   req: ${c.body}\n   res: ${(c.res || '').slice(0, 160)}`);
  await p.screenshot({ path: 'shot-export.png', fullPage: true });
  await b.close();
})();
