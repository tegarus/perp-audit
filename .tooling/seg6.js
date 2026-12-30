const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const c = await b.newContext({ storageState: 'state2.json' });
  const p = await c.newPage();
  const cap = [];
  p.on('response', async r => {
    if (!/segments\/v[12]\//.test(r.url()) || r.request().method() === 'GET') return;
    let t = '';
    try { t = (await r.text()).slice(0, 400); } catch (_) {}
    cap.push(`${r.status()} ${r.request().method()} ${r.url().replace('https://app.omnisend.com', '')}\n   req=${(r.request().postData() || '').slice(0, 220)}\n   res=${t}`);
  });

  await p.goto('https://app.omnisend.com/audience/segments/segments-list', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(8000);
  await p.getByRole('button', { name: /new segment|create segment/i }).first().click();
  await p.waitForTimeout(5000);
  await p.getByRole('button', { name: /customize/i }).first().click();
  await p.waitForTimeout(6000);

  // the modal input only exists after pressing Save
  await p.getByRole('button', { name: /save & show contacts/i }).first().click();
  await p.waitForTimeout(4000);
  const modalInput = p.locator('input[type=text]').first();
  await modalInput.waitFor({ timeout: 20000 });
  await modalInput.fill('victim-segment');
  await p.getByRole('button', { name: /^Save$/ }).first().click();
  await p.waitForTimeout(9000);

  console.log('url', p.url());
  for (const x of cap) console.log(x);
  await p.screenshot({ path: 'shot-seg-final.png' });
  await b.close();
})();
