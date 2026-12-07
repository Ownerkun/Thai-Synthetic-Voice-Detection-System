// ส่วนที่ 15: ดึงข้อมูลฝั่งแอดมิน (js/admin/data.js)
// โหลดสถิติและรายการ ส่งออกไฟล์ เปิดหน้ารายละเอียดและย้อนกลับ

// rngDays = รายการวันของช่วงที่เลือก
function rngDays(){const r=S.dr;let a,b;if(r.n){b=new Date();b.setHours(0,0,0,0);a=new Date(b);a.setDate(a.getDate()-(r.n-1))}else if(r.from&&r.to){a=new Date(r.from+'T00:00:00');b=new Date(r.to+'T00:00:00')}else return[];

  // สร้างรายการวันทุกวันตั้งแต่วันเริ่มถึงวันสิ้นสุด
  const o=[];for(let d=new Date(a);d<=b;d.setDate(d.getDate()+1))o.push(new Date(d));return o}

// loadRange = ถามจำนวนที่ตรวจในแต่ละวัน (ทีละ 10 วัน) เก็บไว้ใน S.dcnt
async function loadRange(){const ds=rngDays(),out=[];

  // ถามจำนวนรายการของแต่ละวัน ทีละ 10 วันพร้อมกัน
  for(let i=0;i<ds.length;i+=10)out.push(...await Promise.all(ds.slice(i,i+10).map(async d=>{const k=dk(d);try{const j=await api('/admin/detections?limit=1&date_from='+k+'&date_to='+k);return{k,d,c:j&&j.total!==undefined?j.total:list(j).length}}catch(e){if(e.status==401)throw e;return{k,d,c:0}}})));

  // เก็บจำนวนของแต่ละวันไว้ใช้แสดง
  S.dcnt=out}

// admPg = แอดมินอยู่หน้าที่กรองรายการได้ไหม
const admPg=()=>S.role=='admin'&&(S.page=='hist'||S.page=='usum');

// admQ = สร้างคำค้นของ /admin/detections จากตัวกรองใน S.f
function admQ(off,uid,lim){const q=new URLSearchParams({limit:lim||50,offset:off});if(S.f.res)q.set('verdict',S.f.res=='fake'?'spoof':'real');if(S.f.model)q.set('model_version',S.f.model);if(S.f.fb)q.set('feedback',S.f.fb);if(S.f.th&&S.fopt){const t=+S.f.th;q.set('min_threshold',Math.max(0,t-5e-7).toFixed(7));q.set('max_threshold',Math.min(1,t+5e-7).toFixed(7))}if(S.f.date){q.set('date_from',S.f.date);q.set('date_to',S.f.date)}if(uid)q.set('user_id',uid);return q}

// thEq = เกณฑ์สองค่าเท่ากันไหม (เผื่อทศนิยมคลาดเล็กน้อย)
const thEq=(a,b)=>a!==undefined&&Math.abs(+a-+b)<1e-6;

// seeOpts = จำโมเดลและเกณฑ์ที่เจอ ไว้ทำตัวเลือกกรอง
function seeOpts(L){L.forEach(d=>{if(d.model)S.mopts.add(d.model);if(d.th!==undefined)S.topts.add(+d.th.toFixed(6))})}

// scanAll = backend กรองด้วยเกณฑ์ตรง ๆ ไม่ได้ (ส่งไปจะได้ 422)
// เลยดึงทีละ 200 รายการ (สูงสุด 2000) แล้วกรองในหน้าเว็บเอง

// โหลดทีละ 200 รายการจนครบ (ไม่เกิน 2000) แล้วส่งให้ฟังก์ชันที่รับมา
async function scanAll(cb){let off=0,tot=1,n=0;while(off<tot&&off<2000){const j=await api('/admin/detections?'+admQ(off,null,200)),L=list(j).map(norm);tot=j&&j.total!==undefined?j.total:L.length;seeOpts(L);cb&&cb(L);off+=200;if(!L.length)break}return Math.min(tot,2000)}

// loadHist(reset) = โหลดประวัติทั้งระบบตามตัวกรอง (reset = เริ่มใหม่   ไม่ใช่ = ต่อท้ายรายการเดิม)
async function loadHist(reset){
  // ถ้าตั้งเกณฑ์กรองไว้และ backend กรองเองไม่ได้ ให้โหลดทั้งหมดมาแล้วกรองในเครื่อง
  if(S.f.th&&!S.fopt){const all=[];await scanAll(L=>all.push(...L.filter(d=>thEq(d.th,S.f.th))));S.adet=all;S.atotal=all.length;return}

  // โหลดรายการหน้าถัดไป (หรือเริ่มใหม่) แล้วจดตัวเลือกโมเดลที่เจอ
  const j=await api('/admin/detections?'+admQ(reset?0:S.adet.length)),L=list(j).map(norm);seeOpts(L);

  // ต่อรายการเข้ากับของเดิม และจำจำนวนทั้งหมด
  S.adet=reset?L:S.adet.concat(L);S.atotal=j&&j.total!==undefined?j.total:S.adet.length}

// loadFopt = ขอรายการโมเดลและช่วงเกณฑ์จาก backend ไว้ทำตัวเลือกกรอง
async function loadFopt(){try{const j=await api('/admin/detections/filter-options');S.fopt={models:(j.model_versions||[]).map(m=>({v:m.value,n:m.count})),tmin:j.threshold_used&&j.threshold_used.min,tmax:j.threshold_used&&j.threshold_used.max,total:j.total}}catch(e){S.fopt=null}}

// scanOpts = ถ้า backend ไม่ส่งตัวเลือกกรองมา ให้ดึงรายการมาสร้างเอง (ทำครั้งเดียว)
let optScan=0;async function scanOpts(){if(optScan||S.role!='admin')return;optScan=1;try{await scanAll();render()}catch(e){optScan=0}}

// loadUList = โหลดผลตรวจของผู้ใช้ 1 คน
async function loadUList(reset){const U=S.us,j=await api('/admin/detections?'+admQ(reset?0:U.list.length,U.u.id)),L=list(j).map(norm);U.list=reset?L:U.list.concat(L);U.ltotal=j&&j.total!==undefined?j.total:U.list.length}

// admReload = ตัวกรองเปลี่ยน → โหลดรายการใหม่
async function admReload(){S.err='';render();try{if(S.page=='usum')await loadUList(true);else await loadHist(true)}catch(e){S.err=e.message;if(S.page=='hist'){S.adet=[];S.atotal=0}}render()}

// here = จำว่าอยู่หน้าไหน (ไว้ย้อนกลับ)
const here=()=>({p:S.page,did:S.did,uu:S.us&&S.us.u});

// view(หน้า, ค่า) = ไปหน้ารายละเอียดหรือสรุปผู้ใช้: โหลดข้อมูลแล้ววาด
async function view(p,o){S.err='';S.msg='';S.cal.open=false;S.f={date:'',res:'',model:'',th:'',fb:''};Object.assign(S,o||{});S.page=p;S.loading=true;render();await load();S.loading=false;render();scrollTo(0,0)}

// exportDet(csv หรือ json) = ดึงรายการตามตัวกรอง (สูงสุด 5000) แล้วดาวน์โหลดเป็นไฟล์
async function exportDet(fmt){const all=[];let off=0,tot=1;

  // วนโหลดทีละ 200 รายการ ไม่เกิน 5000 เพื่อส่งออก
  while(off<tot&&off<5000){const j=await api('/admin/detections?'+admQ(off,null,200)),L=list(j);tot=j&&j.total!==undefined?j.total:L.length;all.push(...L);off+=200;if(!L.length)break}

  // เตรียมแถวที่จะส่งออก (ถ้ากรองด้วยเกณฑ์ ให้กรองในเครื่องก่อน)
  let rows=all.map(x=>({raw:x,d:norm(x)}));if(S.f.th&&!S.fopt)rows=rows.filter(r=>thEq(r.d.th,S.f.th));

  // ตั้งชื่อไฟล์ส่งออกจากวันเวลา
  const z=new Date(),p=n=>String(n).padStart(2,'0'),fn='detections-'+z.getFullYear()+p(z.getMonth()+1)+p(z.getDate())+'-'+p(z.getHours())+p(z.getMinutes())+'.'+fmt;let body,mime;

  // ถ้าเลือก JSON สร้างเนื้อไฟล์เป็น JSON
  if(fmt=='json'){body=JSON.stringify({exported_at:z.toISOString(),filters:S.f,total:rows.length,items:rows.map(r=>r.raw)},null,2);mime='application/json'}
  else{const q=v=>'"'+String(v===undefined||v===null?'':v).replace(/"/g,'""')+'"',H=['เวลา','ผู้ใช้','ผลตรวจ','คะแนนดิบ(0-1)','โมเดล','เกณฑ์ตอนตรวจ','ผลตอบรับจากผู้ใช้'];

    // ถ้าเป็น CSV สร้างหัวตารางและแถวข้อมูล (ใส่ BOM ให้ Excel อ่านภาษาไทยได้)
    body='\ufeff'+[H.map(q).join(',')].concat(rows.map(r=>{const d=r.d;return [d.at instanceof Date?d.at.toISOString():d.at,d.email,isF(d)?'สังเคราะห์':'เสียงจริง',d.score,d.model,d.th,d.agree===null?'ยังไม่ให้':d.agree?'ถูกต้อง':'ไม่ถูกต้อง'].map(q).join(',')})).join('\r\n');mime='text/csv;charset=utf-8'}

  // สร้างลิงก์ดาวน์โหลดจำลอง กดให้ไฟล์โหลด แล้วลบทิ้ง
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:mime}));a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);S.msg='ส่งออก '+rows.length+' รายการแล้ว ('+fn+')'}

// openDetail(id) = เปิดรายละเอียดการตรวจ (จำหน้าเดิมไว้ย้อนกลับ)
async function openDetail(id){S.stk.push(here());S.pp=S.page=='ddet'?S.pp:S.page=='usum'?'users':S.page;await view('ddet',{did:id,dd:null})}

// openUser = เปิดหน้าสรุปผู้ใช้
async function openUser(u){S.stk.push(here());S.pp='users';await view('usum',{us:{u,list:[],total:0}})}

// backTo = ย้อนกลับไปหน้าที่จำไว้ (ไม่มี = ไปหน้าประวัติ)
async function backTo(){const h=S.stk.pop();if(!h)return go('hist');if(h.p=='ddet')return view('ddet',{did:h.did,dd:null});if(h.p=='usum')return view('usum',{us:{u:h.uu,list:[],total:0}});S.stk=[];return go(h.p)}
