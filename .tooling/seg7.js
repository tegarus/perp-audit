const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:'chrome'});
const c=await b.newContext({storageState:'state2.json'});
const p=await c.newPage();
await p.goto('https://app.omnisend.com/audience/segments/segments-list',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(8000);
await p.getByRole('button',{name:/new segment|create segment/i}).first().click();
await p.waitForTimeout(5000);
await p.getByRole('button',{name:/customize/i}).first().click();
await p.waitForTimeout(6000);
await p.getByRole('button',{name:/save & show contacts/i}).first().click();
await p.waitForTimeout(5000);
const info=await p.evaluate(()=>({url:location.href,inputs:[...document.querySelectorAll('input')].map(i=>i.type+'|'+(i.placeholder||'')+'|vis='+(i.offsetWidth>0)),dialog:!!document.querySelector('[role=dialog]')}));
console.log(JSON.stringify(info,null,1));
await p.screenshot({path:'shot-after-save.png'});
await b.close();})();
