// ส่วนที่ 12: หน้าข้อมูลผู้ใช้ (js/user/profile.js)
// ข้อมูลบัญชี เปลี่ยนชื่อ เปลี่ยนรหัสผ่าน ออกจากระบบ

// profV เรียงจากบนลงล่าง: ข้อมูลบัญชี → ไฟล์เสียงที่เก็บ → ชื่อที่แสดง → เปลี่ยนรหัสผ่าน (กดปุ่มถึงเปิด) → ออกจากระบบ
function profV(){
  // ผู้ใช้ที่ล็อกอินอยู่
  const u=S.user;

  // ส่งหน้าข้อมูลผู้ใช้: รูป ชื่อ อีเมล ปุ่มเปลี่ยนรูป และฟอร์มเปลี่ยนรหัสผ่าน
  return `<h1>ข้อมูลผู้ใช้</h1><div class="card"><div class="row"><div class="avatar">${u.img?`<img src="${u.img}" alt="">`:esc((uname(u)[0]||'?').toUpperCase())}</div><div><h3>${esc(uname(u))}</h3><div class="mute">${esc(u.email)}</div></div></div>
  <p style="margin-top:14px"><label class="btn ghost sm" style="cursor:pointer">เปลี่ยนรูปโปรไฟล์<input type="file" id="av" accept="image/*" style="display:none"></label></p>
  <dl class="dl"><div><dt>อีเมล</dt><dd>${esc(u.email)}</dd></div><div><dt>สมาชิกตั้งแต่</dt><dd>${since(u)}</dd></div><div><dt>รหัสผ่าน</dt><dd><button class="btn ghost sm" data-act="pwo">เปลี่ยนรหัสผ่าน</button></dd></div></dl></div>
  <div class="card"><h3>ไฟล์เสียงที่เก็บไว้</h3><dl class="dl"><div><dt>จำนวนไฟล์</dt><dd>${S.astat?S.astat.n:0} ไฟล์</dd></div><div><dt>พื้นที่ที่ใช้</dt><dd>${S.astat?(S.astat.sz/1048576).toFixed(1):'0.0'} MB</dd></div></dl></div>
  <div class="card"><h3>ชื่อที่แสดง</h3><label class="f">ชื่อ<input class="in" id="dn" maxlength="100" autocomplete="nickname" value="${esc(u.display_name||'')}" placeholder="${esc(String(u.email).split('@')[0])}"></label>${S.dm?`<div class="${S.dm.ok?'ok':'err'}" role="${S.dm.ok?'status':'alert'}">${S.dm.ok?ic('check'):''}${esc(S.dm.m)}</div>`:''}<button class="btn" style="margin-top:16px" data-act="dn">บันทึกชื่อ</button></div>
  ${S.pwo||S.msg?`<div class="card" id="pwcard"><h3>เปลี่ยนรหัสผ่าน</h3><label class="f">รหัสผ่านปัจจุบัน<span class="pwd"><input class="in" type="password" id="p0" autocomplete="current-password"><button type="button" class="eye" data-eye aria-label="แสดงหรือซ่อนรหัสผ่าน">${ic('eye')}</button></span></label><label class="f">รหัสผ่านใหม่ (อย่างน้อย 8 ตัว)<span class="pwd"><input class="in" type="password" id="p1" autocomplete="new-password"><button type="button" class="eye" data-eye aria-label="แสดงหรือซ่อนรหัสผ่าน">${ic('eye')}</button></span></label><label class="f">ยืนยันรหัสผ่านใหม่<span class="pwd"><input class="in" type="password" id="p2" autocomplete="new-password"><button type="button" class="eye" data-eye aria-label="แสดงหรือซ่อนรหัสผ่าน">${ic('eye')}</button></span></label>
  ${errBox()}${S.msg?`<div class="ok">${ic('check')}${S.msg}</div>`:''}<button class="btn" style="margin-top:16px" data-act="pw">บันทึกรหัสผ่านใหม่</button></div>`:''}
  <p style="margin-top:20px"><button class="btn block outr" data-act="out">${ic('logout')}ออกจากระบบ</button></p>`}
