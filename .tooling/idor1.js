const { chromium } = require('playwright');

const ME = {
  brandId: '6b357f081eae7ac7181e8018',
  accountId: '6b357f08e4aa90be31c0b46c',
  userId: '6b357f0864ad953fb83665b0',
};

(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ storageState: 'state1.json' });
  const p = await ctx.newPage();
  await p.goto('https://app.omnisend.com/dashboard/goals', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3000);

  const get = (path) => p.evaluate(async (u) => {
    const r = await fetch(u, { credentials: 'include', headers: { accept: 'application/json' } });
    const t = await r.text();
    return { s: r.status, t: t.slice(0, 300) };
  }, path);

  const show = async (label, path) => {
    const r = await get(path);
    console.log(`${label}\n  ${r.s} ${path}\n  ${r.t.replace(/\s+/g, ' ').slice(0, 200)}\n`);
  };

  // control: own brand
  await show('CONTROL own brandId', `/REST/brands/v1/brand?brandId=${ME.brandId}`);

  // candidates: other ids that are *not* ours
  await show('accountId as brandId', `/REST/brands/v1/brand?brandId=${ME.accountId}`);
  await show('userId as brandId', `/REST/brands/v1/brand?brandId=${ME.userId}`);

  // users service
  await show('users/v2/current', '/REST/users/v2/current');
  await show('users/v2 userId', `/REST/users/v2/${ME.userId}`);
  await show('users/v2 arbitrary id', '/REST/users/v2/6b357f0864ad953fb83665b1');

  await b.close();
})();
