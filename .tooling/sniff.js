const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state2.json' });
  const p = await ctx.newPage();

  const seen = [];
  p.on('request', r => {
    const u = r.url();
    if (!/app\.omnisend\.com\/REST/.test(u)) return;
    const h = r.headers();
    const keep = Object.fromEntries(Object.entries(h).filter(([k]) =>
      /brand|tenant|account|org|scope/i.test(k) && k !== 'cookie'));
    const cookieNames = (h.cookie || '').split(';').map(c => c.split('=')[0].trim()).filter(Boolean);
    seen.push({ m: r.method(), u: u.replace('https://app.omnisend.com', '').slice(0, 120), keep, cookieNames });
  });

  await p.goto('https://app.omnisend.com/dashboard/goals', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(6000);

  const uniq = new Map();
  for (const s of seen) uniq.set(s.u.split('?')[0], s);
  console.log('--- requests with tenant-ish headers / cookie names ---');
  for (const s of uniq.values()) {
    console.log(`${s.m} ${s.u}`);
    if (Object.keys(s.keep).length) console.log('   headers:', JSON.stringify(s.keep));
    console.log('   cookies:', s.cookieNames.join(','));
  }
  await b.close();
})();
