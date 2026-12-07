// ส่วนที่ 8: วาดหน้าจอ (js/core/render.js)
// render() = วาดทั้งหน้าใหม่จาก S ลงใน #app
// ข้อมูลเปลี่ยนเมื่อไหร่ เรียกอันนี้

// ยังไม่ล็อกอิน: วาดหน้าล็อกอิน   ล็อกอินแล้ว: วาดแถบบน + เนื้อหา + เมนูล่าง
function render(){
  // ที่ว่างของหน้า (#app) ถ้ายังไม่ล็อกอินให้แสดงหน้าล็อกอินแล้วหยุด
  const a=$('#app');if(!S.user){a.innerHTML=loginV();return}

  // แอดมินไม่มีหน้าตรวจเสียง → พาไปหน้าภาพรวม
  if(S.role=='admin'&&S.page=='home'){S.page='dash';if(!S.stats)setTimeout(()=>go('dash'),0)}

  // adm = เป็นแอดมินไหม   nav = เมนู   onp = เมนูที่ไฮไลต์   btns = สร้างปุ่มเมนู
  const adm=S.role=='admin',nav=NAV[adm?'admin':'user'],onp=(S.page=='ddet'||S.page=='usum'||S.page=='udet')?(S.pp||'hist'):S.page,btns=dk=>nav.filter(p=>dk||p[0]!='prof').map(p=>`<button data-go="${p[0]}" class="${onp==p[0]?'on':''}">${p[0]=='prof'&&S.user?'':ic(p[1])}${p[0]=='prof'&&S.user?`${avc()}<span class="nm">${esc(uname(S.user))}</span>`:p[2]}</button>`).join('');

  // v = เนื้อหาของหน้านี้ (กำลังโหลดก็ขึ้น "กำลังโหลด")
  const v=S.loading?'<p class="mute">กำลังโหลดข้อมูลจากระบบ</p>':{home:homeV,hist:adm?aHistV:uHistV,prof:profV,dash:dashV,th:thV,users:usersV,ddet:ddetV,usum:usumV,udet:udetV}[S.page]();

  // ใส่ HTML ลงหน้า
  a.innerHTML=`<header class="bar"><div><div class="brand">${logo()}<span><span class="nb">ระบบตรวจสอบ</span><wbr><span class="nb">เสียงสังเคราะห์</span><wbr><span class="nb">ภาษาไทย</span></span>${adm?'<span class="tag">Admin</span>':''}</div><nav class="nav" aria-label="เมนูหลัก">${btns()}</nav>${S.user&&!adm?`<button class="acct ${onp=='prof'?'on':''}" data-go="prof" aria-label="บัญชีของฉัน">${avc()}<span class="nm">${esc(uname(S.user))}</span></button>`:''}${adm?`<button class="outb" data-act="out" aria-label="ออกจากระบบ">${ic('logout')}<span>ออกจากระบบ</span></button>`:''}</div></header>
  <main class="page ${adm?'wide':''}">${v}</main><nav class="dock" aria-label="เมนูหลัก">${btns(1)}</nav>${S.cfm?cfmV():''}${S.tst?`<div class="toast2" role="status">${esc(S.tst)}</div>`:''}`;

  // วาดคลื่นเสียง (ต้องรอ HTML ใส่เสร็จก่อน)
  if((S.phase=='done'&&S.page=='home'||S.page=='udet')&&$('#wave'))draw();

  // เลื่อนกราฟรายวันไปวันล่าสุด (ขวาสุด)
  {const cw=$('.chartw');if(cw)cw.scrollLeft=cw.scrollWidth}

  // วาดคลื่นสดตอนอัด (ถ้ายังไม่อัดเป็นเส้นนิ่ง)
  if(S.page=='home'&&!S.rec&&$('#live'))drawLive();
}
