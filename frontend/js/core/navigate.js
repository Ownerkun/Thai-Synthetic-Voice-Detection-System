// ส่วนที่ 21: เปลี่ยนหน้า เข้า-ออกระบบ (js/core/navigate.js)
// enrich เติมรายละเอียดประวัติ   go เปลี่ยนหน้า   enter เข้าระบบ   logout ออกจากระบบ

// enrich(รายการ) = รายการประวัติมีข้อมูลย่อ จึงขอรายละเอียด (คะแนนรายช่วง ความคิดเห็น) ของสูงสุด 30 รายการมาเติม
async function enrich(a){await Promise.all(a.slice(0,30).filter(d=>d.id).map(async d=>{try{const rawDet=await api('/history/'+d.id),det=norm(rawDet);d.rawDetail=rawDet;

  // เอารายละเอียดที่ดึงมาเพิ่ม (คะแนน ช่วง เกณฑ์ ความคิดเห็น ฯลฯ) ใส่ในรายการเดิม
  if(det.score)d.score=det.score;if(det.scores.length)d.scores=det.scores;if(det.agree!==null)d.agree=det.agree;if(det.comment)d.comment=det.comment;if(det.dur)d.dur=det.dur;if(det.fake!==undefined)d.fake=det.fake;if(det.th!==undefined)d.th=det.th;if(det.segs.length)d.segs=det.segs;if(det.maxp)d.maxp=det.maxp;d.partial=det.partial||d.partial}catch(e){}}))}

// go(หน้า, ตัวกรองผล, วัน) = ไปหน้านั้น: ล้างสถานะเก่า → วาด "กำลังโหลด" → load() → วาดหน้าจริง
async function go(p,res,day){S.stk=[];S.sel=null;S.cfm=false;S.hp=0;S.ur={mode:'',from:'',to:'',open:false};S.dm=null;S.pwo=false;S.cal.open=false;S.page=p;S.f={date:day||'',res:res||'',model:'',th:'',fb:''};S.err='';S.msg='';S.loading=true;render();await load();S.loading=false;render();if(day)scrollTo(0,0)}

// enter(token, เป็นแอดมินไหม) = เข้าระบบ: เก็บ token → ดูบทบาท → โหลดข้อมูลผู้ใช้ → ไปหน้าแรก
async function enter(tok,adm){
  // อ่านบทบาทจาก token เก็บ token กับบทบาทไว้ในเครื่อง
  adm=(r=>r?r=='admin':adm)(jwtRole(tok));S.token=tok;S.role=adm?'admin':'user';store.set('tok',tok);store.set('role',S.role);

  // ดึงข้อมูลผู้ใช้ (ถ้าเป็นผู้ใช้ทั่วไป ใส่รูปโปรไฟล์ที่เคยเก็บไว้) และโหลดแบบสอบถาม
  S.user=adm?{name:'ผู้ดูแลระบบ',email:'admin'}:await api('/users/me');if(!adm){const av=AV.get(S.user);if(av)S.user.img=av}loadFO();

  // ไปหน้าแรกตามบทบาท แล้วโหลดข้อมูลของหน้านั้น
  S.page=adm?'dash':'home';S.phase='idle';S.cur=null;S.loading=true;render();await load();S.loading=false}

// logout = ออกจากระบบ ล้าง token กลับหน้าล็อกอิน
function logout(){S.role='user';S.token=null;S.user=null;S.page='home';S.phase='idle';S.cur=null;store.set('tok',null);store.set('role',null);render()}
