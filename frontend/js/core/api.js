// ส่วนที่ 4: คุยกับ backend (js/core/api.js)
// api() = ทางเดียวที่ใช้ติดต่อ backend
// ใส่ token ให้ แปลง error เป็นไทย token หมดอายุก็ออกจากระบบ

// ตารางแปล error ภาษาอังกฤษของ backend เป็นไทย
const ERR_TH={'Invalid email or password':'อีเมลหรือรหัสผ่านไม่ถูกต้อง','Invalid username or password':'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง','Account suspended':'บัญชีนี้ถูกระงับ ติดต่อผู้ดูแลระบบ','Email already in use':'อีเมลนี้ถูกใช้สมัครไปแล้ว','Current password is incorrect':'รหัสผ่านปัจจุบันไม่ถูกต้อง','Feedback already submitted for this record':'ส่งความคิดเห็นของผลนี้ไปแล้ว','Invalid or suspended account':'บัญชีนี้ถูกระงับหรือไม่ถูกต้อง','User not found':'ไม่พบผู้ใช้นี้','Email not verified':'ยังไม่ได้ยืนยันอีเมล กดลิงก์ในอีเมลที่เราส่งให้ก่อนนะ','Invalid or expired token':'ลิงก์ไม่ถูกต้องหรือหมดอายุแล้ว ขอลิงก์ใหม่ได้ที่หน้าเข้าสู่ระบบ','Session expired, please log in again':'เซสชันหมดอายุ โปรดเข้าสู่ระบบใหม่'};

// แปล error (ไม่มีในตาราง ใช้ข้อความเดิม)
const thErr=m=>ERR_TH[m]||(/must be different/i.test(m)?'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม':m);

// api(path, ตัวเลือก)  สำเร็จ = คืน JSON   ล้มเหลว = โยน Error ข้อความไทย
// ตัวเลือก: method, body (ส่ง JSON), form (ส่งไฟล์), noAuthRedirect (ไม่ logout ตอนได้ 401)
async function api(path,o={}){
  // ใส่ token และบอกว่าส่ง JSON
  const h={};if(S.token)h.Authorization='Bearer '+S.token;if(o.body)h['Content-Type']='application/json';

  // ยิงคำขอไปที่ backend ถ้าเน็ตหรือเซิร์ฟเวอร์ไม่ตอบจะเข้า catch ด้านล่าง
  let r;try{r=await fetch(API+path,{method:o.method||'GET',headers:h,body:o.form||(o.body?JSON.stringify(o.body):undefined)})}
  catch(e){throw new Error('เชื่อมต่อ API ที่ '+API+' ไม่ได้ ตรวจว่า backend เปิดอยู่และตั้ง CORS ไว้แล้ว')}

  // 401 = token หมดอายุ → ออกจากระบบ
  if(r.status==401&&S.token&&!o.noAuthRedirect){logout();throw new Error('เซสชันหมดอายุ โปรดเข้าสู่ระบบใหม่')}

  // อ่านคำตอบแล้วแปลงเป็น JSON
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}

  // ไม่สำเร็จ (ไม่ใช่ 2xx) → สร้าง Error จากข้อความของ backend เก็บรหัสไว้ใน .status
  if(!r.ok){let m=j&&(j.detail||j.message);if(Array.isArray(m))m=m.map(x=>x.msg).join(' ');const er=new Error(typeof m=='string'&&m?thErr(m):'เกิดข้อผิดพลาด ('+r.status+')');er.status=r.status;throw er}

  // คืนข้อมูลที่ได้กลับไป
  return j}
