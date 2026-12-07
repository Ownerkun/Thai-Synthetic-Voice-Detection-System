// ส่วนที่ 17: แบบสอบถามความคิดเห็น (js/shared/feedback.js)
// คำถามมาจาก backend (GET /feedback/options) แล้ววาดเป็นฟอร์ม

// loadFO = โหลดคำถามจาก backend (ครั้งเดียว เก็บใน S.fo)
async function loadFO(){if(S.fo)return;try{const o=await api('/feedback/options');if(o&&Array.isArray(o.questions))S.fo=o}catch(e){}}

// FDK = ชื่อคำถามที่เก็บคำตอบ
const FDK=['audio_source','input_method','environment','mic_distance','audio_issues','truth_basis','speaker_accent','speaker_age_group','recording_device','playback_device'];

// optL = ข้อความของตัวเลือกคำตอบ
const optL=(k,v)=>{const q=S.fo&&S.fo.questions.find(x=>x.key==k),o=q&&q.options&&q.options.find(x=>x.value==v);return o?o.label:v};

// pickFd = เลือกเฉพาะคำตอบแบบสอบถาม
const pickFd=x=>{const o={};for(const k of FDK)if(x[k]!==undefined&&x[k]!==null&&x[k]!=='')o[k]=x[k];return o};

// fdTags = สรุปคำตอบเป็นป้ายเล็ก ๆ ใต้ความคิดเห็น
function fdTags(d){const f=d.fd;if(!f)return'';const t=[];

  // วนดูคำตอบแบบสอบถามที่ผู้ใช้ตอบไว้ทีละข้อ ข้ามข้อที่ว่าง
  for(const k of FDK){const v=f[k];if(v===undefined||v===null||v==='')continue;

    // คำตอบ "ปัญหาของเสียง" แสดงเป็นรายการปัญหา
    if(k=='audio_issues'){t.push(v.length?'ปัญหา: '+v.map(x=>optL(k,x)).join(', '):'เสียงไม่มีปัญหา');continue}

    // คำตอบ "อุปกรณ์อัด" แสดงชื่ออุปกรณ์
    if(k=='recording_device'){t.push('อุปกรณ์อัด: '+v);continue}

    // คำตอบ "อุปกรณ์เปิดเสียง" แสดงชื่ออุปกรณ์
    if(k=='playback_device'){t.push('อุปกรณ์เปิดเสียง: '+v);continue}

    // ข้ออื่นแสดงเป็นข้อความตัวเลือก
    t.push(optL(k,v))}

  // ถ้ามีคำตอบ ส่งเป็นป้ายแท็ก ถ้าไม่มีส่งว่าง
  return t.length?`<div class="tags">${t.map(x=>`<span class="tg">${esc(x)}</span>`).join('')}</div>`:''}

// mergeFb = ดึงความคิดเห็นของผู้ใช้มาใส่ในรายการประวัติ
async function mergeFb(a){await loadFO();try{const m={};list(await api('/feedback?limit=200')).forEach(x=>{m[x.detection_id]=x});

  // ใส่ความคิดเห็นกับคำตอบลงในแต่ละรายการ
  a.forEach(d=>{const x=m[d.id];if(x){d.agree=x.user_agrees;d.comment=x.comment||'';d.fd=pickFd(x)}})}catch(e){}}

// qHelp = ข้อความช่วยใต้คำถาม
const qHelp=q=>String(q.help||'').split('·').filter(t=>!/รายการว่าง|\[\]/.test(t)).map(t=>t.trim()).filter(Boolean).join(' · ');

// qOptOk = ตัวเลือกไหนไม่ต้องโชว์
const qOptOk=o=>o.value!='speaker_replay'&&!/อีกเครื่อง/.test(o.label||'');

// qForm = ฟอร์มแบบสอบถามเพิ่มเติม (พับไว้ กดแล้วกางออก)
function qForm(d){const fo=S.fo;if(!fo||!fo.questions||!fo.questions.length)return'';const a=d.fd||(d.fd={});

  // คำถามที่ต้องถามผู้ใช้ (ข้ามข้อที่ซ่อนหรือยังไม่ถึงเงื่อนไข)
  const qs=fo.questions.filter(q=>q.ask_user!==false&&q.key!='comment'&&(!q.show_if||Object.entries(q.show_if).every(([k,v])=>a[k]===v)));

  // ฟังก์ชันเช็กว่าตัวเลือกนี้ถูกเลือกอยู่หรือไม่
  const on=(q,v)=>q.type=='multi'?Array.isArray(a[q.key])&&a[q.key].includes(v):a[q.key]===v;

  // ส่งฟอร์มแบบสอบถามเพิ่มเติมที่พับเก็บได้
  return `<details class="qd" ${S.qopen?'open':''}><summary>ตอบแบบสอบถามเพิ่มเติม (ไม่บังคับ)</summary>${qs.map(q=>`<fieldset class="q"><legend>${esc(q.label)}</legend>${qHelp(q)?`<div class="small mute">${esc(qHelp(q))}</div>`:''}${q.type=='text'?`<input class="in" data-q="${q.key}" maxlength="${q.max_length||100}" value="${esc(a[q.key]||'')}">`:`<div class="chips tight">${(q.options||[]).filter(qOptOk).map(o=>`<button type="button" class="chip ${on(q,o.value)?'on':''}" data-q="${q.key}" data-v="${o.value}" aria-pressed="${on(q,o.value)}">${esc(o.label)}</button>`).join('')}${q.type=='multi'?`<button type="button" class="chip ${Array.isArray(a[q.key])&&!a[q.key].length?'on':''}" data-q="${q.key}" data-v="__none">ไม่มีปัญหา</button>`:''}</div>`}</fieldset>`).join('')}</details>`}

// fbBody = ประกอบข้อมูลที่จะส่ง: ตอบว่าถูกไหม + ความคิดเห็น (ไม่เกิน 300 ตัวอักษร) + คำตอบแบบสอบถาม
function fbBody(){const c=S.cur,b={user_agrees:c.agree},cm=(c.comment||'').trim();if(cm)b.comment=cm.slice(0,300);

  // คำถามทั้งหมด และคำตอบที่ตอบไว้แล้ว
  const qs=(S.fo&&S.fo.questions)||[],a=c.fd||{};

  // วนเก็บคำตอบที่มีค่าจริงใส่ในก้อนที่จะส่ง
  for(const q of qs){if(q.ask_user===false||q.key=='comment')continue;let v=a[q.key];if(typeof v=='string')v=v.trim();if(v===undefined||v==='')continue;b[q.key]=v}

  // ถ้ามีคำถามเรื่องวิธีป้อนเสียง ใส่วิธีที่ใช้ (อัดเอง/อัปโหลด)
  if(qs.some(q=>q.key=='input_method')&&c.method)b.input_method=c.method;

  // ถ้าไม่ได้เปิดเสียงผ่านลำโพง ไม่ต้องส่งชื่ออุปกรณ์เปิดเสียง แล้วคืนก้อนคำตอบ
  if(b.audio_source!='speaker_replay')delete b.playback_device;return b}
