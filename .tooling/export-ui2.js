const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state2.json' });
  const p = await ctx.newPage();
  const cap = [];
  p.on('request', r => {
    if (r.method() === 'GET') return;
    if (!/contactsExports|contactsDataExport/.test(r.url())) return;
    cap.push({ m: r.method(), u: r.url().replace('https://app.omnisend.com', ''), body: (r.postData() || '').slice(0, 400) });
  });
  p.on('response', async r => {
    if (!/contactsExports|contactsDataExport/.test(r.url())) return;
    let t = '';
    try { t = (await r.text()).slice(0, 250); } catch (_) {}
    const e = cap.find(x => x.u === r.url().replace('https://app.omnisend.com', '') && !x.status);
    if (e) { e.status = r.status(); e.res = t; }
  });

  await p.goto('https://app.omnisend.com/audience/segments/contact-list', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(9000);

  // the header button that opens the export dialog
  await p.getByRole('button', { name: /^Export$/ }).first().click({ timeout: 15000 }).catch(async () => {
    await p.getByText('Export', { exact: true }).first().click().catch(() => {});
  });
  await p.waitForTimeout(3000);
  console.log('dialog url', p.url());
  const body = await p.locator('body').innerText();
  console.log('dialog text:', body.slice(0, 200).replace(/\n+/g, ' | '));

  // choose "all" then submit whatever the primary button is
  await p.getByText(/All contacts/i).first().click().catch(() => {});
  await p.waitForTimeout(1200);
  await p.getByRole('button', { name: /^Export/i }).last().click().catch(() => {});
  await p.waitForTimeout(9000);

  console.log('final url', p.url());
  for (const c of cap) console.log(`${c.status} ${c.m} ${c.u}\n   req ${c.body}\n   res ${(c.res || '').slice(0, 200)}`);
  await p.screenshot({ path: 'shot-export2.png', fullPage: true });
  await b.close();
})();
