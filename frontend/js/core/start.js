// ส่วนที่ 26: จุดเริ่มต้น (js/core/start.js)
// โค้ดที่รันตอนเปิดเว็บ
// เปิดมาจากลิงก์ในอีเมล: ยืนยันอีเมล หรือขึ้นหน้าตั้งรหัสผ่านใหม่
// ยังมี token ใน sessionStorage: เข้าระบบต่อได้เลย

// เริ่มทำงาน
(async()=>{const t=store.get('tok'),L=linkRoute();

  // ถ้าเปิดมาจากลิงก์ในอีเมล ล้างการล็อกอินเดิมแล้วจำว่าเป็นลิงก์ชนิดไหน
  if(L){store.set('tok',null);store.set('role',null);S.lk=L.kind=='verify'?{kind:'verify',state:L.token?'busy':'fail',msg:L.token?'':'ไม่พบรหัสในลิงก์ ขอลิงก์ใหม่ได้ที่หน้าเข้าสู่ระบบ'}:{kind:'reset',token:L.token,state:'form'};render();

    // ถ้าเป็นลิงก์ยืนยันอีเมล ส่งรหัสไปยืนยัน ถ้าผ่านเข้าสู่ระบบเลย
    if(S.lk.kind=='verify'&&L.token){try{const j=await api('/auth/verify-email',{method:'POST',noAuthRedirect:true,body:{token:L.token}});S.lk=null;cleanUrl();await enter(j.access_token,false)}catch(e){S.lk={kind:'verify',state:'fail',msg:e.message}}render()}

    // จบการทำงาน (ไม่ต้องล็อกอินต่อ)
    return}

  // วาดหน้าแรก
  render();

  // ถ้ามี token เดิม ลองเข้าสู่ระบบต่อ ถ้า token หมดอายุให้ออกจากระบบ
  if(t){try{await enter(t,store.get('role')=='admin')}catch(e){logout()}render()}})();
