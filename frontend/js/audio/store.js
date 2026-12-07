// ส่วนที่ 19: ที่เก็บไฟล์เสียงในเครื่อง (js/audio/store.js)
// ไฟล์เสียงที่ตรวจแล้วเก็บในเครื่องผู้ใช้ (IndexedDB ชื่อ vc-audio) ไม่ได้เก็บบน backend
// AU.put เก็บ   AU.get เอาออก   AU.del ลบ   AU.scan นับว่ามีไฟล์ไหนบ้าง

// ค่าเริ่มต้นเพิ่มของ S:
//   aurl = ลิงก์เล่นเสียงของแต่ละรายการ   ahas = รายการที่มีไฟล์เสียง
//   sel = รายการที่เลือกจะลบ   cfm = เปิดหน้าต่างยืนยันอยู่ไหม   tst = ข้อความเด้ง
S.aurl={};S.adel=null;S.sel=null;S.cfm=false;S.tst='';S.mopts=new Set();S.topts=new Set();S.ahas=new Set();S.astat=null;

// AU = ที่เก็บไฟล์เสียง (คีย์ = บัญชี|id รายการ จึงไม่ปนกันระหว่างบัญชี)
const AU={db:null,open(){return this.db||(this.db=new Promise((ok,no)=>{const r=indexedDB.open('vc-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))},
  acc(){const u=S.user||{};return String(u.id||u.email||'?')},
  k(id){return this.acc()+'|'+id},
  async put(id,b){try{const db=await this.open();await new Promise((ok,no)=>{const t=db.transaction('a','readwrite');t.objectStore('a').put(b,this.k(id));t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)});S.ahas.add(String(id));try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}return true}catch(e){return false}},
  async get(id){try{const db=await this.open();return await new Promise(ok=>{const r=db.transaction('a').objectStore('a').get(this.k(id));r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)})}catch(e){return null}},
  async del(id){try{const db=await this.open();await new Promise(ok=>{const t=db.transaction('a','readwrite');t.objectStore('a').delete(this.k(id));t.oncomplete=t.onerror=t.onabort=ok});S.ahas.delete(String(id))}catch(e){}},
  async scan(){const pre=this.acc()+'|',ids=new Set();let n=0,sz=0;try{const db=await this.open();await new Promise(ok=>{const q=db.transaction('a').objectStore('a').openCursor();q.onsuccess=()=>{const c=q.result;if(!c){ok();return}if(String(c.key).startsWith(pre)){ids.add(String(c.key).slice(pre.length));n++;sz+=(c.value&&c.value.size)||0}c.continue()};q.onerror=()=>ok()})}catch(e){}S.ahas=ids;S.astat={n,sz};return ids}};
