const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:'chrome'});
const c=await b.newContext({storageState:'state2.json'});
const p=await c.newPage();
const cap=[];
p.on('response',async r=>{
 if(!/segments\/v[12]\//.test(r.url())||r.request().method()==='GET')return;
 let t='';try{t=(await r.text()).slice(0,250)}catch(_){}
 console.log(r.status(),r.request().method(),r.url().replace('https://app.omnisend.com',''),'\n  req',(r.request().postData()||'').slice(0,200),'\n  res',t);
});
await p.goto('https://app.omnisend.com/audience/segments/segments-list',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(8000);
await p.getByRole('button',{name:/new segment|create segment/i}).first().click();
await p.waitForTimeout(4000);
console.log('editor',p.url());
const name=p.locator('input[type=text]').first();
if(await name.count()) await name.fill('victim-segment');
await p.waitForTimeout(600);
for(const re of [/save/i,/create/i,/finish/i]){
 const btn=p.getByRole('button',{name:re}).last();
 if(await btn.count()){await btn.click().catch(()=>{});await p.waitForTimeout(4000);}
}
await p.waitForTimeout(4000);
console.log('final',p.url());
await b.close();})();
