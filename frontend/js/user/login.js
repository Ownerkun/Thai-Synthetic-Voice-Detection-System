// ส่วนที่ 9: หน้าล็อกอิน (js/user/login.js)
// ล็อกอิน สมัคร ลืมรหัสผ่าน และหน้าที่เปิดจากลิงก์ในอีเมล

// sentCard = หน้าแจ้งผลแบบสั้น (หัวข้อ + ข้อความ + ปุ่มกลับ)
const sentCard=(title,body,extra,btnAct,btnText,backAct,backText)=>`<div class="card center"><h2 style="margin-top:8px">${title}</h2><p class="mute" style="margin-top:6px">${body}</p>${extra||''}${errBox()}<button class="btn block" style="margin-top:20px" data-act="${btnAct}">${btnText}</button>${backAct?`<p class="center" style="margin-top:14px"><button class="btn ghost sm" data-act="${backAct}">${backText}</button></p>`:''}</div>`;

// fpCard = ฟอร์มลืมรหัสผ่าน
function fpCard(){
  // เก็บอีเมลที่กรอก (ป้องกันตัวอักษรพิเศษ)
  const em=esc(S.fpEmail||'');

  // ถ้าส่งลิงก์แล้ว (ขั้น 2) แสดงการ์ดบอกให้ตรวจอีเมล
  if(S.fp==2)return sentCard('ตรวจอีเมลของคุณ',`ถ้าอีเมล <b>${em}</b> สมัครไว้ในระบบ เราส่งลิงก์ตั้งรหัสผ่านใหม่ไปให้แล้ว (ลิงก์ใช้ได้ 1 ชั่วโมง) ถ้าไม่เจอลองดูในจดหมายขยะ`,'<p class="mute small" style="margin-top:8px">ขอลิงก์ใหม่ได้ทุก 1 นาที</p>','fpsend','ส่งลิงก์อีกครั้ง','fpback','กลับไปเข้าสู่ระบบ');

  // ถ้ายังไม่ส่ง แสดงฟอร์มกรอกอีเมลเพื่อขอลิงก์
  return `<div class="card"><h2>ลืมรหัสผ่าน</h2><p class="mute small" style="margin-top:6px">กรอกอีเมลที่สมัครไว้ ระบบจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้ รหัสเดิมดูย้อนหลังไม่ได้เพราะเก็บแบบเข้ารหัส</p>
  <label class="f">อีเมล<input class="in" id="fe" type="email" autocomplete="username" value="${em}"></label>
  ${errBox()}<button class="btn block" style="margin-top:22px" data-act="fpsend">ส่งลิงก์ตั้งรหัสผ่านใหม่</button>
  <p class="center" style="margin-top:14px"><button class="btn ghost sm" data-act="fpback">กลับไปเข้าสู่ระบบ</button></p></div>`}

// vfCard = "ตรวจอีเมลของคุณ" หลังสมัคร มีปุ่มส่งลิงก์ใหม่
function vfCard(){const v=S.vf;

  // แสดงการ์ดบอกให้ตรวจอีเมลยืนยันตัวตน
  return sentCard('ตรวจอีเมลของคุณ',`${esc(v.why||'เราส่งลิงก์ยืนยันไปที่')} <b>${esc(v.email)}</b> แล้ว กดลิงก์ในอีเมลเพื่อเริ่มใช้งาน (ลิงก์ใช้ได้ 24 ชั่วโมง) ถ้าไม่เจอลองดูในจดหมายขยะ`,v.sent&&!S.err?`<div class="ok" style="justify-content:center">${ic('check')}ส่งลิงก์ใหม่แล้ว (ขอซ้ำได้ทุก 1 นาที)</div>`:'','vfresend','ส่งลิงก์อีกครั้ง','vfback','กลับไปเข้าสู่ระบบ')}

// lkCard = หน้าที่เปิดจากลิงก์ในอีเมล: ยืนยันอีเมล หรือตั้งรหัสผ่านใหม่
function lkCard(){const k=S.lk;

  // ถ้าเป็นลิงก์ยืนยันอีเมล
  if(k.kind=='verify'){
    // ถ้ากำลังยืนยัน แสดงว่ากำลังรอ
    if(k.state=='busy')return `<div class="card center"><h2 style="margin-top:8px">กำลังยืนยันอีเมล</h2><p class="mute">รอสักครู่</p></div>`;

    // ถ้ายืนยันไม่สำเร็จ แสดงข้อความผิดพลาดพร้อมปุ่มไปหน้าล็อกอิน
    return sentCard('ยืนยันอีเมลไม่สำเร็จ',esc(k.msg||'ลิงก์ไม่ถูกต้องหรือหมดอายุแล้ว'),'<p class="mute small" style="margin-top:8px">เข้าสู่ระบบด้วยอีเมลที่สมัครไว้ แล้วกดส่งลิงก์อีกครั้งได้</p>','lkgo','ไปหน้าเข้าสู่ระบบ')}

  // ถ้าตั้งรหัสผ่านใหม่เสร็จแล้ว บอกให้ล็อกอินใหม่
  if(k.state=='done')return sentCard('ตั้งรหัสผ่านใหม่แล้ว','ใช้รหัสใหม่เข้าสู่ระบบได้เลย','','lkgo','ไปหน้าเข้าสู่ระบบ');

  // ถ้าลิงก์ไม่มีรหัสยืนยัน บอกว่าลิงก์ไม่ถูกต้อง
  if(!k.token)return sentCard('ลิงก์ไม่ถูกต้อง','ไม่พบรหัสในลิงก์ ขอลิงก์ใหม่ได้ที่หน้า "ลืมรหัสผ่าน"','','lkgo','ไปหน้าเข้าสู่ระบบ');

  // แสดงฟอร์มตั้งรหัสผ่านใหม่
  return `<div class="card"><h2>ตั้งรหัสผ่านใหม่</h2>
  <label class="f">รหัสผ่านใหม่ (อย่างน้อย 8 ตัว)<span class="pwd"><input class="in" id="f1" type="password" autocomplete="new-password"><button type="button" class="eye" data-eye aria-label="แสดงหรือซ่อนรหัสผ่าน">${ic('eye')}</button></span></label>
  <label class="f">ยืนยันรหัสผ่านใหม่<span class="pwd"><input class="in" id="f2" type="password" autocomplete="new-password"><button type="button" class="eye" data-eye aria-label="แสดงหรือซ่อนรหัสผ่าน">${ic('eye')}</button></span></label>
  ${errBox()}<button class="btn block" style="margin-top:22px" data-act="lkreset">ตั้งรหัสผ่านใหม่</button>
  <p class="center" style="margin-top:14px"><button class="btn ghost sm" data-act="lkgo">กลับไปเข้าสู่ระบบ</button></p></div>`}

// linkRoute = เช็กว่าลิงก์ที่เปิดมาเป็นลิงก์จากอีเมลไหม (#/verify-email?token=...  #/reset-password?token=...)

// อ่านลิงก์ที่เปิดมาจากอีเมล แล้วบอกว่าเป็นลิงก์ยืนยันอีเมลหรือรีเซ็ตรหัสผ่าน พร้อมรหัสในลิงก์
function linkRoute(){try{const h=(location.hash||'').replace(/^#\/?/,'');let m=h.match(/^(verify-email|reset-password)(?:\?(.*))?$/);

  // ถ้าใน hash ไม่เจอ ลองหาจากพาธของ URL
  if(!m){const p=(location.pathname||'').replace(/^\/+|\/+$/g,'');if(/^(verify-email|reset-password)$/.test(p))m=[0,p,(location.search||'').slice(1)]}

  // ถ้าไม่ใช่ลิงก์ของระบบคืนค่าว่าง ถ้าใช่คืนชนิดลิงก์กับรหัส
  if(!m)return null;return{kind:m[1]=='verify-email'?'verify':'reset',token:new URLSearchParams(m[2]||'').get('token')||''}}catch(e){return null}}

// cleanUrl = ลบ token ออกจากแถบที่อยู่
function cleanUrl(){try{const q=new URLSearchParams(location.search);q.delete('token');const t=q.toString();history.replaceState(null,'',location.pathname.replace(/(verify-email|reset-password)\/?$/,'')+(t?'?'+t:''))}catch(e){}}

// loginV = หน้าล็อกอิน (ตอนสมัครมีช่องชื่อเพิ่ม)
function loginV(){
  // เช็กว่าเป็นแอดมินหรือไม่ (หน้าล็อกอินของแอดมินต่างจากผู้ใช้)
  const adm=S.role=='admin';

  // ส่งหน้าล็อกอิน: หัวข้อระบบ กับการ์ดล็อกอิน/สมัคร
  return `<div class="login"><div class="hero"><h1>ระบบตรวจสอบ<wbr>เสียงสังเคราะห์<wbr>ภาษาไทย</h1><p>อัปโหลดไฟล์หรือบันทึกเสียงสั้น ๆ แล้วรู้ผลทันทีไม่กี่วินาที</p></div>
  <div class="lg">${S.lk?lkCard():S.vf?vfCard():S.fp&&!adm?fpCard():`<div class="card">
  ${S.reg?`<h2>สมัครสมาชิก</h2>`:''}
  ${S.reg?'<label class="f">ชื่อที่แสดง (ไม่บังคับ)<input class="in" id="rn" maxlength="100" autocomplete="nickname"></label>':''}<label class="f">${adm?'ชื่อผู้ใช้':'อีเมล'}<input class="in" id="em" ${adm?'':'type="email"'} autocomplete="username"></label>
  <label class="f">รหัสผ่าน<span class="pwd"><input class="in" id="pw" type="password" autocomplete="current-password"><button type="button" class="eye" data-eye aria-label="แสดงหรือซ่อนรหัสผ่าน">${ic('eye')}</button></span></label>
  ${!adm&&!S.reg?`<p style="margin-top:10px;text-align:right"><button class="linkbtn" data-act="fp">ลืมรหัสผ่าน?</button></p>`:''}${errBox()}<button class="btn block" style="margin-top:22px" data-act="${S.reg?'reg':'in'}">${S.reg?'สมัครสมาชิก':'เข้าสู่ระบบ'}</button>
  ${adm?'':`<p class="center" style="margin-top:14px"><button class="btn ghost sm" data-act="tgl">${S.reg?'มีบัญชีแล้ว เข้าสู่ระบบ':'ยังไม่มีบัญชี สมัครสมาชิก'}</button></p>`}</div>`}
  ${S.reg||S.lk||S.vf||S.fp&&!adm?'':`<p class="admfoot"><button class="linkbtn" data-role="${adm?'user':'admin'}">${adm?'กลับไปหน้าผู้ใช้ทั่วไป':'สำหรับผู้ดูแลระบบ'}</button></p>`}</div></div>`}
