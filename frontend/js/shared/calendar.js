// ส่วนที่ 7: ปฏิทินและแถบกรอง (js/shared/calendar.js)
// ปฏิทินเลือกวัน และปุ่มกรองผล

// ชื่อเดือนไทย
const MTH=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'],WD=['อา','จ','อ','พ','พฤ','ศ','ส'];

// calHTML = วาดปฏิทินของเดือนที่เลือกอยู่
function calHTML(){
  // ตัวแปรของปฏิทิน: ปี เดือน วันแรกของเดือนเป็นวันอะไร จำนวนวัน วันนี้
  const y=S.cal.y,m=S.cal.m,first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),today=dk(new Date());

  // ใส่ช่องว่างให้ครบก่อนวันที่ 1 เพื่อให้วันตรงกับวันในสัปดาห์
  let cells='';for(let i=0;i<first;i++)cells+='<span></span>';

  // สร้างปุ่มวันที่ 1 ถึงวันสุดท้ายของเดือน ไฮไลต์วันที่เลือกและวันนี้
  for(let n=1;n<=days;n++){const k=y+'-'+String(m+1).padStart(2,'0')+'-'+String(n).padStart(2,'0');cells+=`<button class="day ${k==S.f.date?'sel':''} ${k==today?'today':''}" data-day="${k}">${n}</button>`}

  // ส่งกล่องปฏิทินกลับ: หัวเดือน/ปี พ.ศ. ปุ่มเลื่อนเดือน และตารางวัน
  return `<div class="cal" role="dialog" aria-label="เลือกวันที่"><div class="calh"><button class="iconbtn" data-cal="-1" aria-label="เดือนก่อนหน้า">${ic('left')}</button><b>${MTH[m]} ${y+543}</b><button class="iconbtn" data-cal="1" aria-label="เดือนถัดไป">${ic('right')}</button></div><div class="calg">${WD.map(w=>`<i>${w}</i>`).join('')}${cells}</div><div class="calf"><button class="btn ghost sm" data-day="${today}">วันนี้</button><button class="btn ghost sm" data-day="">ล้างวันที่</button></div></div>`}

// ovals = รวมตัวเลือกกับค่าที่เลือกอยู่ (ไม่ให้ค่าที่เลือกหายจากรายการ)
const ovals=(set,cur)=>{const a=[...set];if(cur&&!a.includes(+cur))a.push(+cur);return a};

// admSel = เลือกโมเดล / เกณฑ์ (เฉพาะแอดมิน หน้าประวัติ)
const admSel=()=>{if(!(S.role=='admin'&&S.page=='hist'))return'';const cnt={};let M;if(S.fopt){M=S.fopt.models.map(m=>(cnt[m.v]=m.n,m.v))}else M=[...S.mopts].sort();if(S.f.model&&!M.includes(S.f.model))M.push(S.f.model);const T=ovals(S.topts,S.f.th);if(S.fopt){[S.fopt.tmin,S.fopt.tmax].forEach(v=>{if(v!==null&&v!==undefined&&!T.some(t=>thEq(t,v)))T.push(+(+v).toFixed(6))})}if(S.curth!==undefined&&!T.some(t=>thEq(t,S.curth)))T.push(+S.curth);T.sort((a,b)=>a-b);

  // ส่งช่องเลือกโมเดลพร้อมจำนวนรายการของแต่ละโมเดล
  return `<div class="selrow"><label>โมเดลที่ตรวจ<select class="in" data-f="model"><option value="">ทั้งหมด</option>${M.map(m=>`<option value="${esc(m)}" ${S.f.model==m?'selected':''}>${esc(m)}${cnt[m]!==undefined?' ('+cnt[m]+')':''}</option>`).join('')}</select></label><label>เกณฑ์ที่ใช้ตอนตรวจ<select class="in" data-f="th"><option value="">ทั้งหมด</option>${T.map(t=>`<option value="${t}" ${S.f.th!==''&&+S.f.th==t?'selected':''}>${(+t).toFixed(6).replace(/0+$/,'').replace(/\.$/,'')}${S.curth!==undefined&&thEq(t,S.curth)?' (ค่าปัจจุบัน)':''}</option>`).join('')}</select></label><label>ผลตอบรับจากผู้ใช้<select class="in" data-f="fb"><option value="">ทั้งหมด</option>${[['agree','ผู้ใช้บอกว่าผลถูกต้อง'],['disagree','ผู้ใช้บอกว่าผลไม่ถูกต้อง'],['none','ยังไม่ให้ความคิดเห็น']].map(o=>`<option value="${o[0]}" ${S.f.fb==o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></label></div>`};

// filterBar = ปุ่มกรอง ทั้งหมด / เสียงจริง / เสียงสังเคราะห์ + เลือกวัน + ล้างตัวกรอง
const filterBar=()=>{const on=S.f.date||S.f.res||S.f.model||S.f.th||S.f.fb;

  // ส่งปุ่มกรองผลตรวจ (ทั้งหมด/เสียงจริง/เสียงสังเคราะห์) กับปุ่มเลือกวันที่
  return `<div class="chips">${[['','ทั้งหมด'],['real','เสียงจริง'],['fake','เสียงสังเคราะห์']].map(c=>`<button class="chip ${S.f.res==c[0]?'on':''}" data-chip="${c[0]}">${c[1]}</button>`).join('')}<div class="datewrap"><button class="chip ${S.f.date?'on':''}" data-cal="toggle" aria-haspopup="dialog">${ic('cal')}${S.f.date?D(new Date(S.f.date+'T00:00:00')):'เลือกวันที่'}</button>${S.cal.open?calHTML():''}</div>${on?'<button class="btn ghost sm" data-act="clr">ล้างตัวกรอง</button>':''}</div>${admSel()}`};
