// ส่วนที่ 3: ที่เก็บข้อมูลของแอป (js/core/state.js)
// S เก็บทุกอย่างที่หน้าจอใช้
// เปลี่ยนค่าใน S แล้วเรียก render() หน้าจะวาดใหม่

// store = เก็บ token ใน sessionStorage (ปิดแท็บแล้วหาย)
const store={get:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}}};

// S = ข้อมูลทั้งหมดของแอป ตัวที่ใช้บ่อย:
//   page = หน้าที่เปิดอยู่   role = user หรือ admin
//   phase = สถานะตรวจเสียง (idle พร้อม / busy กำลังตรวจ / done เสร็จ)
//   cur = ผลที่แสดงอยู่   hist = ประวัติ   f = ตัวกรอง   err = ข้อความผิดพลาด
const S={ur:{mode:'',from:'',to:'',open:false},hp:0,hps:10,dr:{n:7,from:'',to:'',open:false},dcnt:[],stk:[],pp:'',did:null,dd:null,us:null,fo:null,qopen:false,users:[],utotal:0,uq:'',ua:'',atotal:0,dm:null,fp:0,fpEmail:'',token:null,user:null,role:'user',page:'home',tab:'rec',phase:'idle',cur:null,rec:null,f:{date:'',res:''},reg:false,err:'',msg:'',loading:false,th:.8,hist:[],adet:[],stats:{},thinfo:{}};

// สถานะปฏิทิน (เปิดอยู่ไหม เดือนไหน)
S.cal={open:false,y:new Date().getFullYear(),m:new Date().getMonth()};

// AV = เก็บรูปโปรไฟล์ในเครื่อง (ไม่ส่งขึ้น backend)   AVK = ชื่อที่ใช้เก็บ
const AVK=u=>'av:'+(u.id||u.email);

// ที่เก็บรูปโปรไฟล์ในเครื่อง: get อ่านรูป set เก็บรูป (ถ้าเต็มจะคืนค่าไม่สำเร็จ)
const AV={get:u=>{try{return localStorage.getItem(AVK(u))}catch(e){return null}},set:(u,v)=>{try{localStorage.setItem(AVK(u),v);return true}catch(e){return false}}};

// avShrink = ตัดรูปเป็นสี่เหลี่ยมจัตุรัส 256x256 ก่อนเก็บ
function avShrink(f){return new Promise((ok,no)=>{const im=new Image(),url=URL.createObjectURL(f);im.onload=()=>{const n=256,s=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,n,n);ok(c.toDataURL('image/jpeg',.85))};im.onerror=()=>no(new Error('เปิดรูปนี้ไม่ได้ ลองไฟล์ .jpg หรือ .png'));im.src=url})}
