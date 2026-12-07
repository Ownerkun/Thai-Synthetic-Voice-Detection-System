// ส่วนที่ 18: หน้ารายชื่อผู้ใช้ของแอดมิน (js/admin/users.js)
// ตารางผู้ใช้ ค้นหา กรองสถานะ ระงับ/เปิดใช้

// atNote = ข้อความ "แสดง X จาก Y รายการ"
const atNote=()=>S.atotal?`<p class="small mute num">แสดง ${S.adet.length} จาก ${S.atotal} รายการ</p>`:'';

// moreBtn = ปุ่ม "แสดงเพิ่ม" (ขึ้นเมื่อยังมีรายการเหลือ)
const moreBtn=(a,b,act)=>a<b?`<p class="center" style="margin-top:20px"><button class="btn ghost" data-act="${act}">แสดงเพิ่มเติม (${b-a} รายการ)</button></p>`:'';

// usersV = ช่องค้นหา + ปุ่มกรองสถานะ + ตาราง + ปุ่มแสดงเพิ่ม
function usersV(){const l=S.users,dt=v=>v?D(new Date(v)):'';

  // ส่งหน้ารายชื่อผู้ใช้ของแอดมิน
  return `<h1>ผู้ใช้งาน</h1>${errBox()}
  <div class="chips">${[['','ทั้งหมด'],['true','ใช้งานปกติ'],['false','ถูกระงับ']].map(c=>`<button class="chip ${S.ua==c[0]?'on':''}" data-ua="${c[0]}">${c[1]}</button>`).join('')}<span class="usearch"><input class="in" id="uq" type="search" placeholder="ค้นหาอีเมลหรือชื่อ" aria-label="ค้นหาผู้ใช้" value="${esc(S.uq)}"><button class="btn sm" data-act="usearch">ค้นหา</button></span></div>
  <p class="small mute num" style="margin-top:12px">${S.utotal?'แสดง '+l.length+' จาก '+S.utotal+' คน':''}</p>
  <div class="card tw"><table><thead><tr><th>ผู้ใช้</th><th>สมัครเมื่อ</th><th>เข้าใช้ล่าสุด</th><th>ตรวจแล้ว</th><th>สถานะ</th><th></th></tr></thead><tbody>${l.map(u=>`<tr><td><b>${esc(u.display_name||String(u.email).split('@')[0])}</b><div class="small mute">${esc(u.email)}</div></td><td>${dt(u.created_at)}</td><td>${u.last_login_at?dt(u.last_login_at)+'<br>'+T(new Date(u.last_login_at))+' น.':'<span class="mute">ยังไม่เคย</span>'}</td><td class="num">${u.detection_count}</td><td>${u.is_active?'<span class="pill real">ใช้งานปกติ</span>':'<span class="pill fake">ถูกระงับ</span>'}</td><td><button class="btn ghost sm" data-uview="${u.id}">ดูผลตรวจ</button> <button class="btn ghost sm" data-utog="${u.id}">${u.is_active?'ระงับ':'เปิดใช้'}</button></td></tr>`).join('')||'<tr><td colspan="6" class="mute">ไม่พบผู้ใช้</td></tr>'}</tbody></table></div>${moreBtn(l.length,S.utotal||0,'umore')}`}

// searchUsers = ค้นหาผู้ใช้ตามคำที่พิมพ์
async function searchUsers(){S.uq=($('#uq')&&$('#uq').value.trim())||'';return go('users')}
