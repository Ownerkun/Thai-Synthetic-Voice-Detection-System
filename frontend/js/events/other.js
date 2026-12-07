// ส่วนที่ 25: เหตุการณ์อื่น ๆ (js/events/other.js)
// พิมพ์ เลือกไฟล์ ลากไฟล์มาวาง ปรับขนาดหน้าต่าง กด Enter

// พิมพ์ในช่องแบบสอบถามหรือความคิดเห็น → จำค่าไว้ใน S.cur ทันที (วาดหน้าใหม่แล้วค่าไม่หาย)
app.addEventListener('input',e=>{const t=e.target;if(S.cur&&t.dataset&&t.dataset.q)(S.cur.fd||(S.cur.fd={}))[t.dataset.q]=t.value;if(S.cur&&t.id=='cm')S.cur.comment=t.value;if(t.id=='tv'){const tv=$('#tv');if(!/e/i.test(t.value)&&decs(t.value)>14){const k=t.value.indexOf('.');t.value=t.value.slice(0,k+15)}const q=parseFloat(t.value);if(!isNaN(q))S.th=q;tv.style.fontSize=tv.value.length>8?'clamp(24px,7vw,44px)':''}});

// เปลี่ยนค่าช่อง:
//   data-f = ตัวกรองหน้าแอดมิน   id fi = ไฟล์เสียงที่เลือกตรวจ (เรียก run)   id av = รูปโปรไฟล์ (ย่อแล้วเก็บ)
app.addEventListener('change',e=>{const t=e.target;

  // ถ้าเป็นช่องกรองให้จำค่า กลับไปหน้าแรกของรายการ แล้วโหลดใหม่
  if(t.dataset.f){S.f[t.dataset.f]=t.value;S.hp=0;if(admPg())return admReload();render()}

  // ถ้าเลือกไฟล์เสียง ส่งไปตรวจ
  if(t.id=='fi'&&t.files[0])run(t.files[0],t.files[0].name,'uploaded_file');

  // ถ้าเลือกรูปโปรไฟล์ ย่อรูป เก็บในเครื่อง ถ้าเก็บไม่ได้ขึ้นเตือน
  if(t.id=='av'&&t.files[0]){avShrink(t.files[0]).then(d=>{S.user.img=d;S.dm=null;if(!AV.set(S.user,d))S.dm={m:'รูปนี้ใหญ่เกินกว่าเบราว์เซอร์จะจำไว้ได้ รูปจะหายเมื่อออกจากระบบ'};render()}).catch(e=>{S.dm={m:e.message};render()})}});

// ลากไฟล์เสียงมาวาง = เรียก run (ต้องอยู่แท็บอัปโหลดและพร้อมตรวจ)
// dragover ต้อง preventDefault ไม่งั้นเบราว์เซอร์จะเปิดไฟล์เอง
app.addEventListener('dragover',e=>e.preventDefault());

// ลากไฟล์มาวางบนหน้าแรก: ถ้าอยู่หน้าอัปโหลดและยังไม่เริ่ม ส่งไฟล์ไปตรวจ
app.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f&&S.page=='home'&&S.phase=='idle'&&S.tab=='up')run(f,f.name,'uploaded_file')});

// หน้าต่างเปลี่ยนขนาด = วาดคลื่นเสียงใหม่ให้พอดี
addEventListener('resize',()=>{if(S.phase=='done'&&$('#wave'))draw();if(!S.rec&&$('#live'))drawLive()});

// กด Enter ในช่องค้นหาผู้ใช้ = ค้นหา
app.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='uq'){e.preventDefault();searchUsers()}});

// พับ/กางแบบสอบถาม = จำไว้ใน S.qopen (วาดหน้าใหม่แล้วไม่ปิดเอง)
app.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('qd'))S.qopen=e.target.open},true);
