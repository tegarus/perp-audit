const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  const url = process.argv[2] || 'https://www.omnisend.com/start/';
  console.log('goto', url);
  const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  console.log('status', resp && resp.status());
  await page.waitForTimeout(3000);
  console.log('landed', page.url());
  console.log('title', await page.title());

  const fields = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('input, select, textarea, button')) {
      const r = el.getBoundingClientRect();
      out.push({
        tag: el.tagName.toLowerCase(),
        type: el.type || null,
        name: el.name || null,
        id: el.id || null,
        placeholder: el.placeholder || null,
        text: (el.innerText || '').trim().slice(0, 40) || null,
        visible: r.width > 0 && r.height > 0,
      });
    }
    return out;
  });
  console.log(JSON.stringify(fields.filter(f => f.visible), null, 1));

  const frames = page.frames().map(f => f.url()).filter(Boolean);
  console.log('frames:', JSON.stringify(frames, null, 1));

  await browser.close();
})();
