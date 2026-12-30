const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state2.json' });
  const p = await ctx.newPage();
  const cap = [];
  p.on('request', r => {
    if (r.method() === 'GET' || !/segments\/v1|segments\/v2/.test(r.url())) return;
    cap.push({ m: r.method(), u: r.url().replace('https://app.omnisend.com', ''), body: (r.postData() || '').slice(0, 400) });
  });
  p.on('response', async r => {
    if (!/segments\/v1|segments\/v2/.test(r.url())) return;
    let t = '';
    try { t = (await r.text()).slice(0, 300); } catch (_) {}
    const e = cap.find(x => x.u === r.url().replace('https://app.omnisend.com', '') && !x.status);
    if (e) { e.status = r.status(); e.res = t; }
  });

  await p.goto('https://app.omnisend.com/audience/segments/segments-list', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(9000);
  console.log('landed', p.url());

  await p.getByRole('button', { name: /new segment|create segment|add segment/i }).first().click({ timeout: 15000 }).catch(e => console.log('btn err'));
  await p.waitForTimeout(3000);
  const name = p.locator('input[type=text]').first();
  if (await name.count()) await name.fill('victim-segment');
  await p.waitForTimeout(800);
  for (const re of [/save/i, /create/i, /next/i]) {
    const btn = p.getByRole('button', { name: re }).last();
    if (await btn.count()) { await btn.click().catch(() => {}); await p.waitForTimeout(3000); }
  }
  await p.waitForTimeout(3000);
  console.log('final url', p.url());
  for (const c of cap) console.log(`${c.status} ${c.m} ${c.u}\n   req ${c.body}\n   res ${(c.res || '').slice(0, 180)}`);
  await p.screenshot({ path: 'shot-seg.png', fullPage: true });
  fs.writeFileSync('state2.json', JSON.stringify(await ctx.storageState(), null, 1));
  await b.close();
})();
