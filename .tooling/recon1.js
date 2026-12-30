const { chromium } = require('playwright');
const fs = require('fs');

// recon by replaying the saved session; read-only so it can run beside the live window
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state1.json' });
  const p = await ctx.newPage();

  const calls = [];
  p.on('response', async r => {
    const u = r.url();
    if (!/app\.omnisend\.com\/REST/.test(u)) return;
    let body = '';
    try { body = (await r.text()).slice(0, 600); } catch (_) {}
    calls.push({ m: r.request().method(), u: u.replace('https://app.omnisend.com', ''), s: r.status(), body });
  });

  await p.goto('https://app.omnisend.com/dashboard/goals', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(9000);

  console.log('--- REST calls on dashboard ---');
  for (const c of calls) console.log(`${c.s} ${c.m} ${c.u}\n    ${c.body.replace(/\s+/g, ' ').slice(0, 240)}`);

  console.log('--- local/session storage ---');
  const ls = await p.evaluate(() => {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      out[k] = localStorage.getItem(k).slice(0, 200);
    }
    return out;
  });
  console.log(JSON.stringify(ls, null, 1));

  await b.close();
})();
