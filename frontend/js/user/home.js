// ส่วนที่ 10: หน้าตรวจเสียง และหน้าผลตรวจ (js/user/home.js)
// homeV = หน้าตรวจเสียง   resV = แสดงผลตรวจ

// homeV แยกตาม S.phase
function homeV(){
  // ตัวแปรเก็บ HTML ของหน้าตรวจเสียงตามขั้นตอน (รอ/กำลังตรวจ/เสร็จ)
  let b='';

  // busy = กำลังตรวจ
  if(S.phase=='busy')b=`<div class="stage center" style="padding:28px 20px"><h3 style="margin-top:12px">กำลังประมวลผล</h3><p class="mute">กำลังวิเคราะห์เสียง กรุณารอสักครู่</p></div>`;

  // done = ตรวจเสร็จ แสดงผล
  else if(S.phase=='done')b=resV();

  // idle = พร้อมตรวจ (แท็บบันทึกเสียง หรืออัปโหลดไฟล์)
  else b=`<div class="stage"><div class="seg2"><button data-tab="rec" class="${S.tab=='rec'?'on':''}">บันทึกเสียง</button><button data-tab="up" class="${S.tab=='up'?'on':''}">อัปโหลดไฟล์</button></div>
  ${S.tab=='rec'?`<canvas id="live" class="live" aria-hidden="true"></canvas><div class="timer num" id="rt">${S.rec?mmss(S.rec.sec):'0:00'}</div><button class="rec ${S.rec?'on':''}" data-act="rec" aria-label="${S.rec?'หยุดบันทึก':'เริ่มบันทึก'}">${ic(S.rec?'stop':'mic')}</button><p class="center mute small">${S.rec?'กดอีกครั้งเมื่อพูดจบ ระบบจะตรวจสอบให้ทันที':'กดปุ่มเพื่อบันทึกเสียง พูดอย่างน้อย 4 วินาทีเพื่อผลที่แม่นยำขึ้น'}</p>`
  :`<label class="drop">${ic('upload')}<input type="file" id="fi" accept="audio/*"><b>เลือกไฟล์เสียง หรือลากแล้ววาง</b><span class="mute small">.wav .mp3 .m4a .flac</span></label>`}${errBox()}</div>`;

  // ส่งหัวข้อหน้ากับเนื้อหาที่ประกอบไว้
  return `<h1 style="margin-top:${S.phase=='done'?'18':'4'}px">${S.phase=='done'?'ผลการตรวจ':'ตรวจสอบเสียง'}</h1>${b}`}

// resV = ผลตรวจ เรียงจากบนลงล่าง: คำตัดสิน + เปอร์เซ็นต์ → เครื่องเล่น → คลื่นเสียงและช่วง → ช่วงที่น่าสงสัย → ความคิดเห็น
// ใช้ที่หน้ารายละเอียดด้วย (det = true จะไม่มีปุ่มตรวจไฟล์อื่น)
function resV(det){
  // ดึงผลตรวจปัจจุบันมาคำนวณ: เสียงสังเคราะห์หรือไม่ เปอร์เซ็นต์ จำนวนช่วงที่เสี่ยง ช่วงที่น่าสงสัย
  const d=S.cur,f=isF(d),th=d.th||S.th,p=fp(adj(d.score,th)),n=d.scores.length,bad=d.scores.filter(s=>s>=th).length,seg=d.segs&&d.segs.length==n,sus=d.scores.map((s,k)=>{const t=segT(d,k);return{s,a:t[0],b:t[1],lv:lvl(s,th)}}).filter(x=>x.lv).sort((x,y)=>y.s-x.s);

  // ส่งการ์ดผลตรวจ: คำตัดสิน เปอร์เซ็นต์ แถบช่วงเวลา ตัวเล่นเสียง
  return `<section class="res ${f?'fake':'real'}"><div class="reshead"><div><div class="vword">${f?'เป็นเสียงสังเคราะห์':'เป็นเสียงคนพูดจริง'}</div>
  <div class="bignum num${String(p).length>3?' long':''}" role="img" aria-label="คะแนน ${p} เปอร์เซ็นต์">${p}<small>%</small></div></div></div>
  <div class="resmeta">${esc(d.name)}</div>
  ${!f&&d.partial?`<div class="warn">แต่มีบางช่วงที่น่าสงสัย (สูงสุด ${fp(adj(d.maxp,th))}%)</div>`:''}
  ${d.url?`<audio controls src="${d.url}" aria-label="ฟังไฟล์เสียงที่ตรวจ"></audio>`:''}
  <div class="scope">${d.peaks&&d.peaks.length?'<canvas id="wave"></canvas>':''}${n?`<div class="segs">${d.scores.map((s,k)=>`<div class="sg num" style="flex:${seg?Math.max(d.segs[k].e-d.segs[k].s,.5):1}" title="ช่วง ${ts(segT(d,k)[0])}–${ts(segT(d,k)[1])} · คะแนน ${fp(adj(s,th))}% (ค่าดิบ ${+(+s).toFixed(14)})"><i style="background:${lvl(s,th)?'var(--fake)':'var(--real)'};opacity:${lvl(s,th)==1?.5:1}"></i><span>${fp(adj(s,th))}%</span></div>`).join('')}</div><div class="axis num"><span>0:00</span><span>${mmss(d.dur)}</span></div>`:''}</div>
  ${n&&sus.length?`<div class="susp"><div class="suspt">ช่วงที่น่าสงสัย <span class="mute small">กดเพื่อฟังช่วงนั้น</span></div><div class="suspl">${sus.map(x=>`<button type="button" class="sch ${x.lv==2?'hi':''}" data-seek="${x.a.toFixed(2)}"><b class="num">${ts(x.a)}–${ts(x.b)}</b><span class="num">${fp(adj(x.s,th))}%</span></button>`).join('')}</div></div>`:n?`<p class="small" style="margin-top:12px">ไม่พบช่วงที่น่าสงสัย ทุกช่วงมีคะแนนต่ำกว่า 50%</p>`:''}
</section>
  <div class="card"><h3>${d.hadFb&&!d.sent?'ความคิดเห็นของคุณต่อผลนี้':'ผลตรวจสอบนี้ถูกต้องไหม?'}</h3>
  ${d.sent?`<p class="ok">${ic('check')}ส่งความคิดเห็นแล้ว</p><p style="margin-top:14px"><button class="btn ghost sm" data-act="fbedit">แก้ไขความคิดเห็น</button></p>`:`<div class="choices"><button class="choice yes ${d.agree===true?'on':''}" data-ag="1">${ic('check')}ถูกต้อง</button><button class="choice no ${d.agree===false?'on':''}" data-ag="0">${ic('cross')}ไม่ถูกต้อง</button></div>
  <label class="f">ความคิดเห็น<textarea class="in" id="cm" rows="3" maxlength="300" placeholder="เช่น คลิปนี้บันทึกในห้องที่มีเสียงรบกวน">${esc(d.comment)}</textarea></label>${qForm(d)}${errBox()}
  <button class="btn lite" style="margin-top:20px" data-act="send">${d.hadFb?'บันทึกการแก้ไข':'ส่งความคิดเห็น'}</button>`}</div>
  ${det?'':`<p style="margin-top:32px;text-align:center"><button class="btn ghost again" data-act="again">ตรวจสอบไฟล์อื่น</button></p>`}`}
