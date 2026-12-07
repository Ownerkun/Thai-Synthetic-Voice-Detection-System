// ส่วนที่ 5: แปลงข้อมูลจาก backend (js/core/data.js)
// norm() แปลงผลตรวจจาก backend ให้เป็นรูปเดียว
// backend เปลี่ยนชื่อฟิลด์ แก้ที่นี่ที่เดียว

// pick(o, [ชื่อ1, ชื่อ2]) = ลองอ่านตามชื่อ เอาตัวแรกที่มีค่า
const pick=(o,ks)=>{if(!o)return;for(const k of ks)if(o[k]!==undefined&&o[k]!==null)return o[k]};

// list(j) = ดึงรายการออกจากคำตอบ (items / results / data หรือ array ตรง ๆ)
const list=j=>Array.isArray(j)?j:(j&&(j.items||j.results||j.data||j.detections||j.history||j.predictions||j.files))||[];

// UU = รูปแบบรหัส UUID
const UU=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// uuidIn = หา UUID ที่ซ่อนลึกใน object (ไว้สำรอง)
function uuidIn(o,d=0){if(!o||typeof o!='object'||d>3)return;const ks=Object.keys(o).filter(k=>!/user|owner|account/i.test(k));

  // วนหาค่าที่หน้าตาเป็น id (uuid) ในข้อมูล ถ้าเจอคืนค่านั้น
  for(const k of ks)if(typeof o[k]=='string'&&UU.test(o[k])&&/id/i.test(k))return o[k];

  // ถ้าไม่เจอ วนเข้าไปหาข้างในข้อมูลที่ซ้อนอยู่ต่อ
  for(const k of ks){const r=uuidIn(o[k],d+1);if(r)return r}}

// deep = หาค่าที่ซ่อนลึกใน object ตามชื่อ (ไว้สำรอง)
function deep(o,re,ok,d=0){if(!o||typeof o!='object'||Array.isArray(o)||d>3)return;

  // วนหาค่าที่ชื่อ key ตรงกับที่ต้องการและผ่านเงื่อนไข (ข้ามชื่อที่ไม่เกี่ยว)
  for(const k of Object.keys(o)){const v=o[k];if(re.test(k)&&!/thresh|index|class|version|id$/i.test(k)&&ok(v))return v}

  // ถ้าไม่เจอ วนเข้าไปหาข้างในข้อมูลที่ซ้อนอยู่ต่อ
  for(const k of Object.keys(o)){const r=deep(o[k],re,ok,d+1);if(r!==undefined)return r}}

// norm(x) = ผลตรวจ 1 รายการ → ฟิลด์ที่หน้าจอใช้:
//   id  name  score  scores (รายช่วง)  segs (เวลารายช่วง)  fake  th (เกณฑ์)
//   agree (ผู้ใช้ตอบว่าถูกไหม)  comment  at  email  raw (ข้อมูลเดิม)
function norm(x){
  // หาความคิดเห็นที่ผู้ใช้เคยส่ง และหาผลตรวจ (จริง/สังเคราะห์) จากหลายชื่อฟิลด์ที่ backend อาจใช้
  const fb0=pick(x,['feedback','user_feedback']),fb=Array.isArray(fb0)?fb0[0]:fb0,lbv=[x.label,x.result,x.prediction,x.verdict,x.result&&x.result.label,x.prediction&&x.prediction.label].find(v=>typeof v=='string'),lb=lbv?lbv.toLowerCase():'',
    th=pick(x,['threshold','threshold_used']),sg0=pick(x,['segment_scores','segments','scores']),sg=Array.isArray(sg0)?sg0:[];

  // หาคะแนนความเป็นเสียงสังเคราะห์จากชื่อฟิลด์ที่เป็นไปได้
  let sc=pick(x,['spoof_score','score','spoof_probability','probability','mean_probability']);

  // ถ้ายังไม่เจอ ค้นลึกเข้าไปในข้อมูลหาตัวเลข 0-100
  if(sc===undefined)sc=deep(x,/spoof|score|prob|confidence/i,v=>typeof v=='number'&&v>=0&&v<=100);

  // แปลงเป็นตัวเลข ถ้าเกิน 1 แสดงว่าเป็นเปอร์เซ็นต์ ให้หาร 100 ให้เป็นช่วง 0-1
  sc=+sc||0;if(sc>1)sc=sc/100;

  // ส่งข้อมูลที่จัดรูปแล้วกลับ: id ชื่อไฟล์ คะแนน เกณฑ์ ผลตรวจ ความคิดเห็น ฯลฯ
  return{id:(v=>UU.test(String(v))?v:uuidIn(x))(pick(x,['id','detection_id','history_id','record_id','uuid'])),raw:x,name:String(pick(x,['filename','file_name','original_filename','name'])||'ไฟล์เสียง').replace(/\.(webm|wav|mp3|m4a|ogg|flac|aac|opus|mp4)$/i,''),score:sc,
    dur:Math.round(+pick(x,['duration_sec','duration','duration_seconds'])||0),at:new Date(pick(x,['created_at','timestamp','detected_at'])||Date.now()),
    agree:(typeof fb0=='string'?{agree:true,disagree:false}[fb0]:undefined)??pick(x,['user_agrees','agree'])??(fb?pick(fb,['user_agrees','agree']):undefined)??deep(x,/agree/i,v=>typeof v=='boolean')??null,comment:x.comment||(fb&&fb.comment)||deep(x,/comment/i,v=>typeof v=='string'&&v.trim()!=='')||'',scores:sg.map(s=>+(s&&typeof s=='object'?(s.spoof_probability??s.score??s.probability):s)),segs:sg.filter(s=>s&&typeof s=='object'&&s.end_seconds!==undefined).map(s=>({s:+s.start_seconds||0,e:+s.end_seconds||0})),partial:!!x.possible_partial_spoof,maxp:+x.max_probability||0,
    fake:lb?/spoof|fake|synth/.test(lb):undefined,th:th!==undefined?+th:undefined,model:x.model_version||'',uid:x.user_id,email:pick(x,['user_email','email'])||(x.user&&x.user.email)||'ผู้เยี่ยมชม'}}

// jwtRole = อ่านบทบาทจาก token
const jwtRole=t=>{try{return JSON.parse(decodeURIComponent(escape(atob(String(t).split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))))).role||null}catch(e){return null}};

// decs = นับทศนิยมที่พิมพ์ (หน้าเกณฑ์ไม่เกิน 14 ตำแหน่ง)
const decs=t=>{t=String(t).trim();const v=parseFloat(t);if(isNaN(v))return 0;if(/e/i.test(t)){const m=String(v).split('e-');return (m[0].split('.')[1]||'').length+(m[1]?+m[1]:0)}return (t.split('.')[1]||'').length};

// thTxt = เกณฑ์เป็นข้อความ (ไม่มี = –)
const thTxt=d=>d.th!==undefined?String(+d.th.toFixed(6)):'–';

// isF = เป็นเสียงสังเคราะห์ไหม (ใช้ผลจาก backend ก่อน ไม่มีก็เทียบคะแนนกับเกณฑ์)
const isF=d=>d.fake!==undefined?d.fake:d.score>=(d.th||S.th);

// avc = วงกลมรูปโปรไฟล์ (ไม่มีรูปใช้ตัวอักษรแรก)
const avc=()=>{const u=S.user||{};return `<span class="av">${u.img?`<img src="${u.img}" alt="">`:esc((uname(u)[0]||'?').toUpperCase())}</span>`};

// uname = ชื่อที่แสดง (ไม่ตั้งชื่อ ใช้ส่วนหน้า @ ของอีเมล)
const uname=u=>pick(u,['name','full_name','display_name'])||String(u.email||'').split('@')[0];

// since = วันที่สมัคร
const since=u=>{const v=pick(u,['created_at','createdAt','member_since']);return v?D(new Date(v)):'ไม่ระบุ'};
