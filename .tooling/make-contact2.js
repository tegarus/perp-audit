const { chromium } = require('playwright');
const fs = require('fs');

const VICTIM_EMAIL = 'victim-probe@example.com';

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state2.json' });
  const p = await ctx.newPage();

  await p.goto('https://app.omnisend.com/audience/segments/contact-list', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(8000);
  await p.locator('button', { hasText: 'Add or update contacts' }).first().click();
  await p.waitForTimeout(2500);
  await p.locator('div', { hasText: 'Add a single contact' }).last().click();
  await p.waitForTimeout(4000);
  console.log('url after choice', p.url());

  const inputs = await p.evaluate(() => [...document.querySelectorAll('input')]
    .filter(e => e.offsetWidth > 0)
    .map(e => ({ type: e.type, name: e.name, id: e.id, ph: e.placeholder })));
  console.log('visible inputs:', JSON.stringify(inputs));

  const email = p.locator('input[type=email]').first();
  if (await email.count()) await email.fill(VICTIM_EMAIL);
  await p.waitForTimeout(800);

  const save = p.getByRole('button', { name: /^Save|^Add|^Create/i }).last();
  if (await save.count()) await save.click().catch(() => {});
  await p.waitForTimeout(7000);

  console.log('final url', p.url());
  const text = await p.locator('body').innerText().catch(() => '');
  console.log('mentions probe email:', text.includes('victim-probe'));
  await p.screenshot({ path: 'shot-contact2.png', fullPage: true });
  fs.writeFileSync('state2.json', JSON.stringify(await ctx.storageState(), null, 1));
  await b.close();
})();
