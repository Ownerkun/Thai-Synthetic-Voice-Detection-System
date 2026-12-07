// ส่วนที่ 11: หน้าประวัติของผู้ใช้ (js/user/history.js)
// กรอง แบ่งหน้า เลือกลบไฟล์เสียง ดูรายละเอียด

// ufilt = กรองตามผลและช่วงวันที่
const ufilt=l=>{const f=S.ur.from,t=S.ur.to;return l.filter(d=>(!S.f.res||(isF(d)?'fake':'real')==S.f.res)&&(!f||dk(d.at)>=f)&&(!t||dk(d.at)<=t))};

// uPage = แบ่งรายการเป็นหน้า (หน้าละ S.hps)
const uPage=()=>{const a=ufilt(S.hist),n=Math.max(1,Math.ceil(a.length/S.hps));if(S.hp>=n)S.hp=n-1;if(S.hp<0)S.hp=0;return{all:a,items:a.slice(S.hp*S.hps,(S.hp+1)*S.hps),pages:n}};

// uOn = มีตัวกรองเปิดอยู่ไหม
const uOn=()=>S.f.res||S.ur.mode;

// pager = ปุ่มเลขหน้า
function pager(pages,cur){if(pages<=1)return'';const set=new Set([0,pages-1,cur-1,cur,cur+1]);let o='',last=-1;

  // เรียงเลขหน้าที่จะโชว์ ใส่ ... ตรงที่เลขขาดช่วง
  [...set].filter(i=>i>=0&&i<pages).sort((a,b)=>a-b).forEach(i=>{if(last>=0&&i-last>1)o+='<span class="pgd">…</span>';o+=`<button class="pgb ${i==cur?'on':''}" data-pg="${i}" ${i==cur?'aria-current="page"':''} aria-label="หน้า ${i+1}">${i+1}</button>`;last=i});

  // ส่งแถบเลขหน้า ปุ่มก่อนหน้า/ถัดไป
  return `<nav class="pager" aria-label="เลือกหน้า"><button class="pgb wide" data-pg="${cur-1}" ${cur==0?'disabled':''}>${ic('left')}ก่อนหน้า</button>${o}<button class="pgb wide" data-pg="${cur+1}" ${cur==pages-1?'disabled':''}>ถัดไป${ic('right')}</button></nav>`}

// uBar = ปุ่มกรองผล + ช่วงเวลา (วันนี้ / 7 วัน / 30 วัน / เลือกเอง)
function uBar(){const R=[['','ทั้งหมด'],['1','วันนี้'],['7','7 วัน'],['30','30 วัน']],today=dk(new Date());

  // ส่งปุ่มกรองผลตรวจ (ทั้งหมด/เสียงจริง/เสียงสังเคราะห์) กับช่องเลือกวัน
  return `<div class="chips">${[['','ทั้งหมด'],['real','เสียงจริง'],['fake','เสียงสังเคราะห์']].map(c=>`<button class="chip ${S.f.res==c[0]?'on':''}" data-chip="${c[0]}">${c[1]}</button>`).join('')}</div>
  <div class="chips" style="margin-top:12px"><span class="small mute">ช่วงเวลา</span>${R.map(c=>`<button class="chip ${S.ur.mode==c[0]?'on':''}" data-ur="${c[0]}">${c[1]}</button>`).join('')}<button class="chip ${S.ur.mode=='custom'?'on':''}" data-ur="custom">${ic('cal')}เลือกช่วงวันที่</button>${uOn()?'<button class="btn ghost sm" data-act="clr">ล้างตัวกรอง</button>':''}</div>
  ${S.ur.open||S.ur.mode=='custom'?`<div class="drcust"><label>ตั้งแต่<input class="in" type="date" id="u1" value="${S.ur.from}" max="${today}"></label><label>ถึง<input class="in" type="date" id="u2" value="${S.ur.to}" max="${today}"></label><button class="btn sm" data-act="urapply">ดูช่วงนี้</button></div>`:''}`}

// uPageLoad = ดึงรายละเอียดของรายการในหน้านี้ที่ยังไม่มี
async function uPageLoad(){const it=uPage().items.filter(d=>d.id&&!d.rawDetail);if(it.length){await enrich(it);render()}}

// selIds = รายการที่มีไฟล์เสียงให้ลบ
const selIds=()=>uPage().all.map(d=>String(d.id)).filter(i=>S.ahas.has(i));

// selAll = "เลือกทั้งหมด" ตอนอยู่โหมดเลือกลบ
const selAll=l=>{const ids=selIds(),all=ids.length&&ids.every(i=>S.sel.has(i));return `<div class="selrow"><button type="button" class="selall" data-act="sela"><span class="cb ${all?'on':''}">${all?ic('check'):''}</span>เลือกทั้งหมด (${ids.length})</button><button type="button" class="ib" data-act="selx">ยกเลิก</button></div>`};

// selBar = แถบล่างบอกจำนวนที่เลือก + ปุ่มลบ
const selBar=()=>{const n=S.sel.size;return `<div class="selbar"><span>เลือกแล้ว ${n} ไฟล์</span><button type="button" class="danger" data-act="seld" ${n?'':'disabled'}>ลบไฟล์เสียงที่เลือก</button></div>`};

// cfmV = หน้าต่างยืนยัน "ลบไฟล์เสียง?" (ลบแค่ไฟล์เสียง ผลตรวจยังอยู่)
const cfmV=()=>`<div class="scrim" data-act="cfmx"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="cfmt"><h3 id="cfmt">ลบไฟล์เสียง?</h3><p class="mute">ลบไฟล์เสียง <b>${S.adel?1:S.sel?S.sel.size:0} ไฟล์</b> ออกจากประวัติการตรวจสอบ<br>ไฟล์เสียงจะถูกลบอย่างถาวรและไม่สามารถเล่นซ้ำได้</p><div class="mbtn"><button type="button" class="btn ghost" data-act="cfmx">ยกเลิก</button><button type="button" class="btn danger" data-act="cfmy">ลบ ${S.adel?1:S.sel?S.sel.size:0} ไฟล์</button></div></div></div>`;

// uHistV = หน้าประวัติ: หัวข้อ + ปุ่มกรอง + รายการ (กดแถวดูรายละเอียด) + เลขหน้า
function uHistV(){
  // ตัวแปรของหน้าประวัติ: รายการหน้านี้ จำนวนทั้งหมด และลำดับที่แสดง
  const P=uPage(),l=P.items,tot=P.all.length,a=S.hp*S.hps+1,b=S.hp*S.hps+l.length;

  // ส่งหน้าประวัติ: หัวข้อ แถบกรอง รายการ และแถบเลขหน้า
  return `<div class="hd2"><h1>${S.sel?'เลือกไฟล์เสียงที่ต้องการลบ':'ประวัติการตรวจสอบ'}</h1></div>${S.sel?'':uBar()}${errBox()}${typeof location!='undefined'&&location.search.includes('debug')&&S.hist[0]?`<pre class="dbg">รายการจาก /history:\n${esc(JSON.stringify(S.hist[0].raw,null,1))}\n\nรายละเอียดจาก /history/{id}:\n${esc(JSON.stringify(S.hist[0].rawDetail||null,null,1))}</pre>`:''}${S.hist.length?`<div class="row" style="justify-content:space-between;margin-top:20px"><p class="small mute num" style="margin:0">${tot?`แสดง ${a}–${b} จาก ${tot} รายการ`:'ไม่พบรายการ'}${S.hist.length>=200?' (ระบบส่งมาได้สูงสุด 200 รายการล่าสุด)':''}</p><span class="chips" style="margin:0"><span class="small mute">ต่อหน้า</span>${[10,20,50].map(n=>`<button class="chip ${S.hps==n?'on':''}" data-ps="${n}">${n}</button>`).join('')}</span></div>${!S.sel&&S.ahas.size?`<div class="clrw"><button class="ib" data-act="selo">${ic('trash')}ล้างไฟล์เสียง</button></div>`:''}`:''}${l.length?`${S.sel?selAll(l):''}<div class="hlist">${l.map(d=>{const f=isF(d),sm=!!S.sel,has=S.ahas.has(String(d.id));return `<div class="hrow ${f?'fake':'real'} ${sm&&!has?'nosel':''}" ${sm?(has?`data-sel="${d.id}"`:''):`data-udet="${d.id}"`} style="cursor:${sm&&!has?'default':'pointer'}">${sm?`<span class="cb ${S.sel.has(String(d.id))?'on':''}">${has&&S.sel.has(String(d.id))?ic('check'):''}</span>`:`<span class="dot"></span>`}<div class="g"><b>${esc(d.name)}</b><div class="small mute">${D(d.at)} ${T(d.at)} น.</div><div style="margin-top:6px">${pill(d)}${!f&&d.partial?'<span class="pill fake">บางช่วงน่าสงสัย</span>':''}${fbp(d)}</div>${playBox(d)}<div class="small mute" style="margin-top:10px">ดูรายละเอียด ›</div></div><div class="sc"><div class="bigpct num">${fp(adj(d.score,d.th))}%</div><div class="small" style="color:var(--c)">${f?'เสียงสังเคราะห์':'เสียงคนพูดจริง'}</div></div><span></span></div>`}).join('')}</div>${S.sel?'':pager(P.pages,S.hp)}${S.sel?selBar():''}`:`<div class="empty"><p>${uOn()?'ไม่พบรายการตามตัวกรองนี้':'ยังไม่มีรายการ ผลที่ตรวจแล้วจะมาอยู่ที่นี่'}</p><p style="margin-top:14px"><button class="btn" data-go="home">ตรวจเสียง</button></p></div>`}`}

// udetV กับ openUDet เป็นของส่วนที่ 11 วางไว้ตรงนี้ตามลำดับเดิม (ตอนแยกไฟล์อยู่ใน js/user/history.js)
// udetV = หน้ารายละเอียดของผู้ใช้ (ใช้ resV)
function udetV(){return `<p><button class="btn ghost sm back" data-act="udback">${ic('left')}ย้อนกลับ</button></p><h1 style="margin-top:14px">รายละเอียดการตรวจสอบ</h1>${S.cur?resV(true):''}`}

// openUDet(id) = เปิดรายละเอียดของรายการ: ดึงข้อมูลเต็ม + ไฟล์เสียงในเครื่อง
async function openUDet(id){const d=S.hist.find(x=>String(x.id)==String(id));if(!d)return;

  // ถ้ายังไม่มีรายละเอียดช่วงเสียง ไปขอเพิ่มก่อน
  if(!(d.scores&&d.scores.length)&&!d.rawDetail){try{await enrich([d])}catch(e){}}

  // เปิดรายการนี้เป็นผลตรวจปัจจุบัน แล้วสลับไปหน้ารายละเอียด
  S.cur=Object.assign({},d,{sent:false,hadFb:d.agree!==null&&d.agree!==undefined,url:S.aurl[id]||''});if(!S.cur.fd)S.cur.fd={};S.pp='hist';S.err='';S.page='udet';render();scrollTo(0,0);

  // ถ้ามีไฟล์เสียงที่เก็บไว้ในเครื่อง ดึงมาเตรียมเล่น
  try{if(!S.cur.url&&S.ahas.has(String(id))){const b=await AU.get(id);if(b&&S.cur&&String(S.cur.id)==String(id)){S.aurl[id]=URL.createObjectURL(b);S.cur.url=S.aurl[id];render()}}}catch(e){}}
