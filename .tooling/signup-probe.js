const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage();
  const reqs = [];
  p.on('request', r => {
    const u = r.url();
    if (/signup|register|account|user|auth/i.test(u) && r.method() !== 'GET') {
      reqs.push({ m: r.method(), u: u.slice(0, 120) });
    }
  });

  await p.goto('https://app.omnisend.com/registration', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  await p.getByText('Sign up with Email', { exact: false }).first().click();
  await p.waitForTimeout(2500);

  console.log('url', p.url());
  const fields = await p.evaluate(() => [...document.querySelectorAll('input, select, textarea, button')]
    .filter(el => el.offsetWidth > 0)
    .map(el => ({ tag: el.tagName.toLowerCase(), type: el.type || null, name: el.name || null, id: el.id || null, placeholder: el.placeholder || null, text: (el.innerText || '').trim().slice(0, 30) || null, autocomplete: el.autocomplete || null })));
  console.log(JSON.stringify(fields, null, 1));
  console.log('POSTs:', JSON.stringify(reqs, null, 1));

  await p.screenshot({ path: 'shot-signup.png', fullPage: true });
  await b.close();
})();
