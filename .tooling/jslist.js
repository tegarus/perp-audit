const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state2.json' });
  const p = await ctx.newPage();
  const urls = new Set();
  p.on('response', r => {
    const u = r.url();
    if (/\.js(\?|$)/.test(u) && r.status() === 200) urls.add(u);
  });
  await p.goto('https://app.omnisend.com/audience/segments/contact-list', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(12000);
  const list = [...urls].map(u => u.replace('https://app.omnisend.com', ''));
  fs.writeFileSync('js-urls.txt', list.join('\n'));
  console.log(list.length, 'js urls');
  for (const u of list) console.log(u.slice(0, 110));
  await b.close();
})();
