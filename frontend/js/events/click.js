// ส่วนที่ 24: การกดปุ่ม (js/events/click.js)
// ปุ่มไม่มี onclick แต่ละปุ่มมี data-... บอกว่ากดแล้วทำอะไร
// มีตัวฟังตัวเดียวที่ #app ฟังทุกคลิก แล้วดูว่าปุ่มมี data-อะไร
// ปุ่มที่มี data-act ไปที่ switch ด้านล่าง ปุ่มอื่นเป็น if ทีละอัน

// fpErr = ถ้า backend ยังไม่มีระบบรีเซ็ตรหัสผ่าน (404/405) ขึ้นข้อความที่เข้าใจง่าย
const fpErr=x=>/not found|method not allowed|\(404\)|\(405\)/i.test(x.message)?new Error('เซิร์ฟเวอร์ยังไม่มีระบบนี้ (ต้องอัปเดต backend ก่อน) ตอนนี้ให้ผู้ดูแลช่วยดูแลบัญชีให้'):x;

// app = #app   guard(ฟังก์ชัน) = รันงาน ถ้าพลาดเก็บ error ใน S.err แล้ววาดหน้าใหม่เสมอ
const app=$('#app'),guard=async f=>{try{S.err='';await f()}catch(e){S.err=e.message}render()};

// บรรทัดนี้ทำก่อนเข้า if ข้างล่าง:
//  1) กดนอกปฏิทิน → ปิดปฏิทิน
//  2) กดที่ไม่ใช่ปุ่ม: เลือกแถวที่จะลบ / ปิดหน้าต่างยืนยัน / เปิดรายละเอียดจากแถวประวัติ
//  3) กดปุ่ม → เก็บ data-... ของปุ่มไว้ใน d
app.addEventListener('click',e=>{const b=e.target.closest('button');if(S.cal.open&&!e.target.closest('.datewrap')){S.cal.open=false;render()}if(!b){const rs=e.target.closest('[data-sel]');if(rs&&S.sel){const i=rs.dataset.sel;S.sel.has(i)?S.sel.delete(i):S.sel.add(i);render();return}if(e.target.classList&&e.target.classList.contains('scrim')){S.cfm=false;S.adel=null;render();return}const r=e.target.closest('[data-udet]');if(r&&!e.target.closest('audio,a,input,select,textarea,.pl'))openUDet(r.dataset.udet);return}const d=b.dataset;

  // ส่งออก CSV / JSON
  if(d.exp){guard(()=>exportDet(d.exp));return}

  // กดถังขยะ = เปิดหน้าต่างยืนยันลบไฟล์เสียง
  if(d.adel!==undefined){S.adel=d.adel;S.cfm=true;render();return}

  // กดฟังเสียง
  if(d.play!==undefined){playAudio(d.play,b);return}

  // กดรูปตา = โชว์/ซ่อนรหัสผ่าน
  if(d.eye!==undefined){const i=b.previousElementSibling;i.type=i.type=='password'?'text':'password';b.classList.toggle('on',i.type=='text');return}

  // ปฏิทิน: "toggle" = เปิด/ปิด   -1 / +1 = เดือนก่อน / ถัดไป
  if(d.cal!==undefined){if(d.cal=='toggle'){S.cal.open=!S.cal.open;if(S.cal.open){const t=S.f.date?new Date(S.f.date+'T00:00:00'):new Date();S.cal.y=t.getFullYear();S.cal.m=t.getMonth()}}else{S.cal.m+=+d.cal;if(S.cal.m<0){S.cal.m=11;S.cal.y--}if(S.cal.m>11){S.cal.m=0;S.cal.y++}}return render()}

  // เลือกวันในปฏิทิน
  if(d.day!==undefined){S.f.date=d.day;S.cal.open=false;return admPg()?admReload():render()}

  // กดปุ่มกรองผล (ทั้งหมด / เสียงจริง / สังเคราะห์)
  if(d.chip!==undefined){S.f.res=d.chip;S.hp=0;if(admPg())return admReload();render();return S.page=='hist'&&S.role!='admin'?uPageLoad():0}

  // ตอบแบบสอบถาม: กดตัวเลือก = เลือก   กดซ้ำ = ยกเลิก
  if(d.q&&d.v!==undefined&&S.cur&&S.fo){const a=S.cur.fd||(S.cur.fd={}),k=d.q,qd=S.fo.questions.find(x=>x.key==k);if($('#cm'))S.cur.comment=$('#cm').value;

    // ถ้าเป็นข้อแบบเลือกได้หลายตัวเลือก: สลับเลือก/เลิกเลือกตัวเลือกนั้น
    if(qd&&qd.type=='multi'){if(d.v=='__none')a[k]=Array.isArray(a[k])&&!a[k].length?undefined:[];else{const c=Array.isArray(a[k])?a[k].slice():[],i=c.indexOf(d.v);i>=0?c.splice(i,1):c.push(d.v);a[k]=c.length?c:undefined}}
    else a[k]=a[k]===d.v?undefined:d.v;

    // ถ้าเปลี่ยนวิธีเปิดเสียงเป็นอย่างอื่น ลบชื่ออุปกรณ์เปิดเสียงทิ้ง
    if(k=='audio_source'&&a[k]!='speaker_replay')delete a.playback_device;return render()}

  // กรองสถานะผู้ใช้
  if(d.ua!==undefined){S.ua=d.ua;if($('#uq'))S.uq=$('#uq').value.trim();return go('users')}

  // กดชื่อผู้ใช้ในตาราง = เปิดหน้าสรุปผู้ใช้
  if(d.uview){const u=S.users.find(x=>x.id==d.uview);if(u)return openUser(u);return}

  // กดเลขหน้า
  if(d.pg!==undefined){if(d.pg===''||isNaN(+d.pg))return;S.hp=+d.pg;render();scrollTo({top:0});return uPageLoad()}

  // เปลี่ยนจำนวนรายการต่อหน้า
  if(d.ps!==undefined){S.hps=+d.ps;S.hp=0;render();return uPageLoad()}

  // ช่วงเวลาของประวัติผู้ใช้: 1 = วันนี้   7   30   custom = เลือกวันเอง
  if(d.ur!==undefined){const t=new Date(),k=n=>{const x=new Date(t);x.setDate(x.getDate()-n);return dk(x)};

    // ถ้าเลือก "กำหนดเอง" เปิดช่องเลือกวัน
    if(d.ur=='custom'){S.ur.mode='custom';S.ur.open=true;return render()}

    // ตั้งช่วงวันตามที่กด แล้วโหลดรายการใหม่
    S.ur={mode:d.ur,from:d.ur?k(d.ur=='1'?0:+d.ur-1):'',to:d.ur?dk(t):'',open:false};S.hp=0;render();return uPageLoad()}

  // กดอีเมลผู้ใช้ในหน้ารายละเอียด = เปิดหน้าสรุปผู้ใช้
  if(d.uopen){const u=S.users.find(x=>x.id==d.uopen)||{id:d.uopen,email:d.em};return openUser(u)}

  // กดแถวในตารางแอดมิน = เปิดรายละเอียดการตรวจ
  if(d.ddet)return openDetail(d.ddet);

  // ย้อนกลับ
  if(d.back!==undefined)return backTo();

  // ช่วงวันของกราฟรายวัน: 7 / 15 / 30 วัน หรือ custom = เลือกเอง
  if(d.dr!==undefined){if(d.dr=='custom'){S.dr.open=!S.dr.open;return render()}S.dr={n:+d.dr,from:'',to:'',open:false};return guard(loadRange)}

  // ระงับ / เปิดใช้บัญชีผู้ใช้ (ถามยืนยันก่อนระงับ)
  if(d.utog)return guard(async()=>{const u=S.users.find(x=>x.id==d.utog);if(!u)return;if(u.is_active&&!confirm('ระงับบัญชี '+u.email+' ผู้ใช้จะเข้าสู่ระบบไม่ได้จนกว่าจะเปิดใช้อีกครั้ง'))return;await api('/admin/users/'+u.id,{method:'PATCH',body:{is_active:!u.is_active}});await load()});

  // กดช่วงที่น่าสงสัย = เสียงข้ามไปช่วงนั้นแล้วเล่น
  if(d.seek!==undefined){const a=document.querySelector('audio');if(a){a.currentTime=+d.seek;const p=a.play&&a.play();if(p&&p.catch)p.catch(()=>{})}return}

  // กดแท่งของวันในกราฟ = ไปหน้าประวัติของวันนั้น
  if(d.gday)return go('hist','',d.gday);

  // กดเมนู = เปลี่ยนหน้า
  if(d.go!==undefined)return go(d.go,d.res);

  // สลับหน้าล็อกอินระหว่างผู้ใช้กับผู้ดูแล
  if(d.role){S.role=d.role;S.err='';return render()}

  // สลับแท็บ บันทึกเสียง / อัปโหลดไฟล์
  if(d.tab){S.tab=d.tab;S.err='';return render()}

  // ตอบว่าผลนี้ถูกต้องหรือไม่ (1 = ถูก   0 = ไม่ถูก)
  if(d.ag!==undefined){S.cur.agree=d.ag=='1';S.cur.comment=$('#cm').value;return render()}

  // ปุ่มที่มี data-act แยกตามชื่อที่นี่ ชื่อ case = ค่า data-act ของปุ่ม
  switch(d.act){
    // เปิดฟอร์มลืมรหัสผ่าน
    case'fp':S.fp=1;S.err='';render();break;

    // ปิดฟอร์มลืมรหัสผ่าน กลับหน้าล็อกอิน
    case'fpback':S.fp=0;S.err='';render();break;

    // ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่อีเมล (เช็กรูปแบบอีเมลก่อน)
    case'fpsend':guard(async()=>{const e=$('#fe')?$('#fe').value.trim():S.fpEmail;if(!/^\S+@\S+\.\S+$/.test(e||''))throw new Error('กรอกอีเมลให้ถูกต้องก่อน');S.fpEmail=e;

      // ขอลิงก์ตั้งรหัสผ่านใหม่ไปที่อีเมล
      try{await api('/auth/forgot-password',{method:'POST',noAuthRedirect:true,body:{email:e}})}catch(x){throw fpErr(x)}S.fp=2});break;

    // ปิดหน้า "ตรวจอีเมลของคุณ" กลับหน้าล็อกอิน
    case'vfback':S.vf=null;S.err='';render();break;

    // ส่งลิงก์ยืนยันอีเมลอีกครั้ง
    case'vfresend':guard(async()=>{try{await api('/auth/resend-verification',{method:'POST',noAuthRedirect:true,body:{email:S.vf.email}})}catch(x){throw fpErr(x)}S.vf.sent=1});break;

    // จากหน้าลิงก์ในอีเมล กลับหน้าล็อกอิน
    case'lkgo':S.lk=null;S.err='';cleanUrl();render();break;

    // ตั้งรหัสผ่านใหม่จากลิงก์ในอีเมล (อย่างน้อย 8 ตัว สองช่องต้องตรงกัน)
    case'lkreset':guard(async()=>{const p1=$('#f1').value,p2=$('#f2').value;if(p1.length<8)throw new Error('รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร');if(p1!==p2)throw new Error('รหัสผ่านใหม่สองช่องไม่ตรงกัน');

      // ส่งรหัสผ่านใหม่พร้อมรหัสในลิงก์ แล้วขึ้นว่าตั้งเสร็จ
      await api('/auth/reset-password',{method:'POST',noAuthRedirect:true,body:{token:S.lk.token,new_password:p1}});S.lk={kind:'reset',state:'done'}});break;

    // ค้นหาผู้ใช้
    case'usearch':searchUsers();break;

    // ใช้ช่วงวันที่เลือกเอง ในประวัติผู้ใช้ (ต้องเลือกวันเริ่มและวันสิ้นสุด)
    case'urapply':{const a=$('#u1').value,b=$('#u2').value;let m='';if(!a||!b)m='เลือกวันที่เริ่มและวันที่สิ้นสุดให้ครบก่อน';else if(a>b)m='วันที่เริ่มต้องไม่หลังวันที่สิ้นสุด';

      // ถ้ากรอกวันไม่ถูก แจ้งข้อผิดพลาด ถ้าถูกตั้งช่วงวันแล้วโหลดรายการ
      if(m){S.err=m;render();break}S.err='';S.ur={mode:'custom',from:a,to:b,open:true};S.hp=0;render();uPageLoad();break}

    // แอดมิน กด "แสดงเพิ่ม" โหลดหน้าถัดไปมาต่อท้าย
    case'more':guard(async()=>{if(S.page=='usum')await loadUList(false);else await loadHist(false)});break;

    // กด "แสดงเพิ่ม" ในรายชื่อผู้ใช้
    case'umore':guard(async()=>{const q=new URLSearchParams({limit:200,offset:S.users.length});if(S.uq)q.set('q',S.uq);if(S.ua)q.set('is_active',S.ua);const j=await api('/admin/users?'+q);S.users=S.users.concat(list(j));S.utotal=j&&j.total||S.users.length});break;

    // ใช้ช่วงวันที่เลือกเอง ของกราฟรายวัน
    case'drapply':{const a=$('#d1').value,b=$('#d2').value;let m='';

      // เช็กวันที่ที่กรอก: ต้องครบ เรียงถูก และไม่เกิน 92 วัน
      if(!a||!b)m='เลือกวันที่เริ่มและวันที่สิ้นสุดให้ครบก่อน';else if(a>b)m='วันที่เริ่มต้องไม่หลังวันที่สิ้นสุด';else if((new Date(b)-new Date(a))/864e5>=92)m='เลือกได้ไม่เกิน 92 วันต่อครั้ง';

      // ถ้าไม่ผ่านแจ้งข้อผิดพลาด ถ้าผ่านตั้งช่วงวันแล้วโหลด
      if(m){S.err=m;render();break}S.dr={n:0,from:a,to:b,open:true};guard(loadRange);break}

    // บันทึกชื่อที่แสดง (เว้นว่าง = ใช้ชื่อจากอีเมลแทน)
    case'dn':{const v=$('#dn').value.trim();S.dm=null;api('/users/me',{method:'PATCH',body:{display_name:v||null}}).then(u=>{S.user=Object.assign({},S.user,u);S.dm={ok:1,m:'บันทึกชื่อแล้ว'}}).catch(e=>{S.dm={m:e.message}}).then(render);break}

    // สลับฟอร์ม เข้าสู่ระบบ / สมัครสมาชิก
    case'tgl':S.reg=!S.reg;S.err='';render();break;

    // ล้างตัวกรองทั้งหมด แล้วโหลดรายการใหม่
    case'clr':S.f={date:'',res:'',model:'',th:'',fb:''};S.ur={mode:'',from:'',to:'',open:false};S.hp=0;admPg()?admReload():(render(),S.role!='admin'&&S.page=='hist'&&uPageLoad());break;

    // ตรวจไฟล์อื่น (ล้างผลเก่า กลับสถานะพร้อมตรวจ)
    case'again':S.phase='idle';S.cur=null;S.err='';render();break;

    // กดปุ่มอัดเสียง (เริ่ม/หยุด)
    case'rec':rec();break;

    // ออกจากระบบ
    case'out':logout();break;

    // เข้าโหมดเลือกไฟล์เสียงเพื่อลบ
    case'selo':S.sel=new Set();S.tst='';render();break;

    // ออกจากโหมดเลือก
    case'selx':S.sel=null;S.cfm=false;render();break;

    // เลือกทั้งหมด (ถ้าเลือกครบแล้ว กดอีกทีคือยกเลิกทั้งหมด)
    case'sela':{const ids=selIds(),all=ids.length&&ids.every(i=>S.sel.has(i));ids.forEach(i=>all?S.sel.delete(i):S.sel.add(i));render();break}

    // กด "ลบไฟล์เสียงที่เลือก" เปิดหน้าต่างยืนยัน (ต้องเลือกอย่างน้อย 1 ไฟล์)
    case'seld':if(S.sel&&S.sel.size){S.cfm=true;render()}break;

    // ยกเลิกในหน้าต่างยืนยัน
    case'cfmx':S.cfm=false;S.adel=null;render();break;

    // ยืนยันลบ: ลบไฟล์เสียงออกจากเครื่อง (ผลตรวจยังอยู่) แล้วขึ้นข้อความ 3.5 วินาที
    case'cfmy':guard(async()=>{const ids=S.adel?[String(S.adel)]:[...S.sel];for(const i of ids){await AU.del(i);try{S.aurl[i]&&URL.revokeObjectURL(S.aurl[i])}catch(e){}delete S.aurl[i];if(S.cur&&String(S.cur.id)==i)S.cur.url=undefined}S.sel=null;S.adel=null;S.cfm=false;await AU.scan();S.tst='ลบไฟล์เสียงแล้ว '+ids.length+' ไฟล์ · ผลตรวจในประวัติยังอยู่';render();setTimeout(()=>{S.tst='';render()},3500)});break;

    // ส่งความคิดเห็น (ต้องเลือกถูก/ไม่ถูกก่อน)
    // ส่งครั้งแรกใช้ POST ถ้าเคยส่งแล้ว (ได้ 409) ใช้ PUT แก้ไขแทน
    case'send':guard(async()=>{const cm=$('#cm');if(cm)S.cur.comment=cm.value;if(S.cur.agree===null)throw new Error('เลือกก่อนว่าผลนี้ถูกต้องหรือไม่ถูกต้อง');

      // ถ้ายังไม่รู้ id ของผลตรวจนี้ ไปหาจากประวัติ
      if(!S.cur.id){const h=list(await api('/history?limit=5')).map(norm).sort((a,b)=>b.at-a.at)[0];if(!h||!h.id)throw new Error('หาผลตรวจนี้ในประวัติไม่เจอ ส่งความคิดเห็นได้เฉพาะตอนเข้าสู่ระบบ');S.cur.id=h.id}

      // เตรียมคำตอบที่จะส่งและที่อยู่ปลายทาง
      const body=fbBody(),u='/history/'+S.cur.id+'/feedback';

      // ส่งความคิดเห็น ถ้าเคยส่งแล้ว (409) ใช้แก้ไขแทน
      try{await api(u,{method:'POST',body})}catch(x){if(x.status==409)await api(u,{method:'PUT',body});else throw x}

      // จำว่าส่งแล้ว และอัปเดตรายการในประวัติให้ตรงกัน
      S.cur.sent=true;S.cur.hadFb=true;if(S.page=='udet'){const h=S.hist.find(x=>String(x.id)==String(S.cur.id));if(h){h.agree=S.cur.agree;h.comment=S.cur.comment;h.fd=S.cur.fd}}});break;

    // กดแก้ไขความคิดเห็นที่ส่งแล้ว
    case'fbedit':S.cur.sent=false;S.err='';render();break;

    // ย้อนกลับจากหน้ารายละเอียดไปหน้าประวัติ
    case'udback':S.cur=null;S.page='hist';render();scrollTo(0,0);break;

    // เปิด/ปิดส่วนเปลี่ยนรหัสผ่าน
    case'pwo':S.pwo=!S.pwo;S.msg='';S.err='';render();if(S.pwo){const c=$('#pwcard');if(c)c.scrollIntoView({behavior:'smooth'})}break;

    // บันทึกเกณฑ์ (ทศนิยมไม่เกิน 14 ตำแหน่ง ค่า 0.001 ถึง 0.997) ส่งไป /admin/threshold
    case'th':guard(async()=>{S.msg='';const v=parseFloat($('#tv').value);if(decs($('#tv').value)>14)throw new Error('ใส่ทศนิยมได้ไม่เกิน 14 ตำแหน่ง');if(!(v>=0.001&&v<=0.997))throw new Error('ใส่ค่าระหว่าง 0.001 ถึง 0.997');await api('/admin/threshold',{method:'POST',body:{value:v,threshold:v}});S.msg='บันทึกแล้ว';await load()});break;

    // เปลี่ยนรหัสผ่าน (รหัสใหม่อย่างน้อย 8 ตัว) ส่งไป /users/me/password
    case'pw':guard(async()=>{const a=$('#p0').value,n=$('#p1').value,c=$('#p2').value;S.msg='';

      // เช็กรหัสผ่านใหม่: ยาวอย่างน้อย 8 ตัว และสองช่องต้องตรงกัน
      if(n.length<8)throw new Error('รหัสผ่านใหม่ต้องยาวอย่างน้อย 8 ตัวอักษร');if(n!==c)throw new Error('รหัสผ่านใหม่สองช่องไม่ตรงกัน');

      // ส่งรหัสผ่านใหม่ไป backend แล้วขึ้นข้อความสำเร็จ
      await api('/users/me/password',{method:'PUT',body:{current_password:a,new_password:n}});S.msg='เปลี่ยนรหัสผ่านแล้ว'});break;

    // เข้าสู่ระบบ (แอดมินใช้ /auth/admin/login   ผู้ใช้ใช้ /auth/login)
    // อีเมลยังไม่ยืนยัน (403) → ไปหน้า "ตรวจอีเมลของคุณ"
    case'in':guard(async()=>{const adm=S.role=='admin',em=$('#em').value.trim(),pw=$('#pw').value;

      // ส่งอีเมลกับรหัสผ่านเพื่อล็อกอิน (แอดมินใช้ปลายทางและชื่อฟิลด์ต่างจากผู้ใช้)
      let j;try{j=await api(adm?'/auth/admin/login':'/auth/login',{method:'POST',noAuthRedirect:true,body:adm?{username:em,password:pw}:{email:em,password:pw}})}
      catch(x){if(!adm&&x.status==403&&x.message==ERR_TH['Email not verified']){S.vf={email:em,why:'บัญชีนี้ยังไม่ได้ยืนยันอีเมล ลิงก์ยืนยันส่งไปที่'};S.err='';return}throw x}await enter(j.access_token,adm)});break;

    // สมัครสมาชิก (รหัสผ่านอย่างน้อย 8 ตัว) ได้ token = เข้าระบบเลย ไม่ได้ = ไปหน้า "ตรวจอีเมลของคุณ"
    case'reg':guard(async()=>{const em=$('#em').value.trim(),pw=$('#pw').value;if(pw.length<8)throw new Error('รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร');

      // เตรียมข้อมูลสมัคร: อีเมล รหัสผ่าน ชื่อที่แสดง (ถ้ากรอก)
      const nm=$('#rn')?$('#rn').value.trim():'',body={email:em,password:pw};if(nm)body.display_name=nm;

      // ส่งข้อมูลสมัครไป backend
      const j=await api('/auth/register',{method:'POST',noAuthRedirect:true,body});S.reg=false;

      // ถ้าได้ token เข้าระบบเลย ถ้าไม่ได้ให้ไปหน้าแจ้งให้ยืนยันอีเมล
      if(j&&j.access_token)await enter(j.access_token,false);else S.vf={email:em}});break;
  }});
