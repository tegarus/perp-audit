const { chromium } = require('playwright');
const fs = require('fs');

// Make a real contact in the victim workspace, then report its id.
const VICTIM_EMAIL = 'victim-probe@example.com';

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state2.json' });
  const p = await ctx.newPage();

  const posts = [];
  p.on('response', async r => {
    if (r.request().method() === 'GET' || !/app\.omnisend\.com\/REST/.test(r.url())) return;
    let body = '';
    try { body = (await r.text()).slice(0, 300); } catch (_) {}
    posts.push({ s: r.status(), m: r.request().method(), u: r.url().replace('https://app.omnisend.com', ''), body });
  });

  await p.goto('https://app.omnisend.com/audience', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(8000);
  console.log('landed', p.url());

  // try the obvious create path first
  const addBtn = p.getByRole('button', { name: /add|create|new/i }).first();
  if (await addBtn.count()) {
    await addBtn.click().catch(() => {});
    await p.waitForTimeout(3000);
    console.log('after add click', p.url());
    await p.locator('input[type=email]').first().fill(VICTIM_EMAIL).catch(() => {});
    const save = p.getByRole('button', { name: /save|add|create|confirm/i }).first();
    if (await save.count()) await save.click().catch(() => {});
    await p.waitForTimeout(6000);
  }

  console.log('final url', p.url());
  for (const x of posts) console.log(`${x.s} ${x.m} ${x.u}\n   ${x.body.replace(/\s+/g, ' ')}`);
  await p.screenshot({ path: 'shot-contact.png', fullPage: true });
  fs.writeFileSync('state2.json', JSON.stringify(await ctx.storageState(), null, 1));
  await b.close();
})();
