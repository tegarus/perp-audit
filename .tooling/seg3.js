const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:'chrome'});
const c=await b.newContext({storageState:'state2.json'});
const p=await c.newPage();
const cap=[];
p.on('response',async r=>{
 if(!/segments\/v[12]\//.test(r.url())||r.request().method()==='GET')return;
 let t='';try{t=(await r.text()).slice(0,300)}catch(_){}
 cap.push(`${r.status()} ${r.request().method()} ${r.url().replace('https://app.omnisend.com','')} | ${(r.request().postData()||'').slice(0,180)} | ${t}`);
});
await p.goto('https://app.omnisend.com/audience/segments/segments-list',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(8000);
await p.getByRole('button',{name:/new segment|create segment/i}).first().click();
await p.waitForTimeout(6000);
console.log('editor url', p.url());
const t=await p.locator('#root').innerText();
console.log('TEXT:', t.replace(/\n+/g,' | ').slice(-500));
await p.screenshot({path:'shot-editor.png'});
for(const x of cap) console.log(x);
await b.close();})();
