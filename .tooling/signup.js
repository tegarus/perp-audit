const { chromium } = require('playwright');
const fs = require('fs');

const EMAIL = 'tamategar111@gmail.com';
const PW = fs.readFileSync('pw.txt', 'utf8').trim();

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage();
  const posts = [];
  p.on('response', async r => {
    const req = r.request();
    if (req.method() !== 'GET' && /omnisend\.com/.test(r.url())) {
      let body = '';
      try { body = (await r.text()).slice(0, 300); } catch (_) {}
      posts.push({ status: r.status(), m: req.method(), u: r.url().slice(0, 110), post: (req.postData() || '').slice(0, 200), body });
    }
  });

  await p.goto('https://app.omnisend.com/registration', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  await p.getByText('Sign up with Email', { exact: false }).first().click();
  await p.waitForTimeout(2000);

  await p.fill('input[type=email]', EMAIL);
  await p.fill('input[type=password]', PW);
  await p.locator('button', { hasText: 'Ecommerce' }).first().click({ timeout: 15000 });
  await p.waitForTimeout(500);

  // first checkbox is the ToS one; the marketing one is optional
  const boxes = p.locator('input[type=checkbox]');
  const n = await boxes.count();
  for (let i = 0; i < Math.min(n, 1); i++) {
    await boxes.nth(i).check({ force: true }).catch(() => {});
  }

  await p.locator('button', { hasText: 'Sign up' }).first().click({ timeout: 15000 });
  await p.waitForTimeout(8000);

  console.log('url', p.url());
  console.log('title', await p.title());
  console.log('--- omnisend non-GET ---');
  console.log(JSON.stringify(posts, null, 1));
  const txt = (await p.locator('body').innerText().catch(() => '')).slice(0, 600);
  console.log('--- page text ---');
  console.log(txt);

  await p.screenshot({ path: 'shot-after-signup.png', fullPage: true });
  fs.writeFileSync('cookies.json', JSON.stringify(await p.context().cookies(), null, 1));
  await b.close();
})();
