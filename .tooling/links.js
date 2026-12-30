const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage();
  await p.goto(process.argv[2], { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.waitForTimeout(2500);
  const links = await p.evaluate(() => [...document.querySelectorAll('a')]
    .filter(a => a.offsetWidth > 0)
    .map(a => ({ text: a.innerText.trim().slice(0, 40), href: a.getAttribute('href') }))
    .filter(l => l.href && /sign|start|regis|create|trial/i.test(l.href + ' ' + l.text)));
  console.log(JSON.stringify(links, null, 1));
  await b.close();
})();
