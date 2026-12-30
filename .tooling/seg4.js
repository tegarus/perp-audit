const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:'chrome'});
const c=await b.newContext({storageState:'state2.json'});
const p=await c.newPage();
const cap=[];
p.on('response',async r=>{
 if(!/segments\/v[12]\//.test(r.url())||r.request().method()==='GET')return;
 let t='';try{t=(await r.text()).slice(0,300)}catch(_){}
 cap.push(`${r.status()} ${r.request().method()} ${r.url().replace('https://app.omnisend.com','')} | req=${(r.request().postData()||'').slice(0,160)} | ${t}`);
});
await p.goto('https://app.omnisend.com/audience/segments/segments-list',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(8000);
await p.getByRole('button',{name:/new segment|create segment/i}).first().click();
await p.waitForTimeout(6000);
await p.getByRole('button',{name:/customize/i}).first().click();
await p.waitForTimeout(7000);
console.log('url',p.url());
const name=p.locator('input[type=text]').first();
if(await name.count()){await name.fill('victim-segment');console.log('named');}
await p.waitForTimeout(500);
const btns=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetWidth>0).map(e=>e.innerText.trim()).filter(Boolean).slice(0,20));
console.log('btns:',JSON.stringify(btns));
await p.screenshot({path:'shot-editor2.png'});
for(const x of cap) console.log(x);
await b.close();})();
