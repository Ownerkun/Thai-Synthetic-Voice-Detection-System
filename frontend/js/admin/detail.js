// ส่วนที่ 14: หน้ารายละเอียดของแอดมิน (js/admin/detail.js)
// รายละเอียดการตรวจ 1 รายการ และสรุปผู้ใช้ทีละคน

// uLink = อีเมลที่กดได้ (ไปหน้าสรุปผู้ใช้)
const uLink=d=>d.uid?`<button class="linkbtn" data-uopen="${esc(d.uid)}" data-em="${esc(d.email)}">${esc(d.email)}</button>`:esc(d.email);

// backBtn = ปุ่มย้อนกลับ
const backBtn=()=>`<button class="btn ghost sm back" data-back>${ic('left')}ย้อนกลับ</button>`;

// szTxt = ขนาดไฟล์เป็น KB / MB
const szTxt=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';

// segBlock = แถบช่วงเสียง + ช่วงที่น่าสงสัย
function segBlock(d,th){const n=d.scores.length,seg=d.segs&&d.segs.length==n,sus=d.scores.map((s,k)=>{const t=segT(d,k);return{s,a:t[0],b:t[1],lv:lvl(s,th)}}).filter(x=>x.lv).sort((x,y)=>y.s-x.s);

  // ถ้าไม่มีช่วงเสียงให้แสดง ไม่ต้องวาดแถบ
  if(!n)return'';

  // ส่งแถบช่วงเสียง: แต่ละช่วงกว้างตามความยาว สีตามคะแนน
  return `<div class="scope"><div class="segs">${d.scores.map((s,k)=>`<div class="sg num" style="flex:${seg?Math.max(d.segs[k].e-d.segs[k].s,.5):1}" title="ช่วง ${ts(segT(d,k)[0])}–${ts(segT(d,k)[1])} · คะแนน ${fp(adj(s,th))}% (ค่าดิบ ${+(+s).toFixed(14)})"><i style="background:${lvl(s,th)?'var(--fake)':'var(--real)'};opacity:${lvl(s,th)==1?.5:1}"></i><span>${fp(adj(s,th))}%</span></div>`).join('')}</div><div class="axis num"><span>0:00</span><span>${mmss(d.dur)}</span></div></div>
  ${sus.length?`<div class="susp"><div class="suspt">ช่วงที่น่าสงสัย</div><div class="suspl">${sus.map(x=>`<span class="sch static ${x.lv==2?'hi':''}"><b class="num">${ts(x.a)}–${ts(x.b)}</b><span class="num">${fp(adj(x.s,th))}%</span></span>`).join('')}</div></div>`:`<p class="small" style="margin-top:12px">ไม่พบช่วงที่น่าสงสัย ทุกช่วงมีคะแนนต่ำกว่า 50%</p>`}`}

// ddetV = รายละเอียดการตรวจ 1 รายการ: ผล + ข้อมูล (ผู้ใช้ ไฟล์ ความยาว คะแนน เกณฑ์ โมเดล) + ความคิดเห็น
function ddetV(){
  // ข้อมูลของรายการที่เปิดดู ถ้าไม่มีให้ขึ้นว่าไม่พบ
  const d=S.dd;if(!d)return backBtn()+errBox()+'<p class="mute">ไม่พบข้อมูลรายการนี้</p>';

  // ตัวแปรของหน้ารายละเอียด: ผลตรวจ คะแนน เกณฑ์ เวลาที่ความคิดเห็นถูกส่ง
  const x=d.x||{},f=isF(d),th=d.th||S.th,p=fp(adj(d.score,th)),fa=x.feedback_updated_at||x.feedback_created_at;

  // ส่งหน้ารายละเอียดการตรวจ: ผลตรวจ แถบช่วง ความคิดเห็นของผู้ใช้
  return `${backBtn()}<h1>รายละเอียดการตรวจ</h1>${errBox()}
  <section class="res ${f?'fake':'real'}"><div class="reshead"><div><div class="vword">${f?'เป็นเสียงสังเคราะห์':'เป็นเสียงคนพูดจริง'}</div>
  <div class="bignum num${String(p).length>3?' long':''}">${p}<small>%</small></div></div></div>
  <div class="resmeta">${esc(x.original_filename||d.name)} · ${D(d.at)} ${T(d.at)} น.</div>
  ${!f&&d.partial?`<div class="warn">แต่มีบางช่วงที่น่าสงสัย (สูงสุด ${fp(adj(d.maxp,th))}%)</div>`:''}${segBlock(d,th)}</section>
  <div class="card"><h3>ข้อมูลการตรวจ</h3><dl class="dl">
  <div><dt>ผู้ใช้</dt><dd>${uLink(d)}</dd></div>
  <div><dt>ชื่อไฟล์</dt><dd>${esc(x.original_filename||d.name)}</dd></div>
  <div><dt>ความยาว</dt><dd class="num">${mmss(d.dur)} นาที${x.num_segments?' (แบ่งเป็น '+x.num_segments+' ช่วง)':''}</dd></div>
  <div><dt>คะแนนเฉลี่ย / สูงสุด</dt><dd class="num">${p}% / ${fp(adj(d.maxp,th))}%</dd></div>
  <div><dt>เกณฑ์ตอนตรวจ</dt><dd class="num">${th.toFixed(2)}</dd></div>
  ${x.sample_rate?`<div><dt>ความถี่เสียง</dt><dd class="num">${x.sample_rate} Hz</dd></div>`:''}
  ${x.file_size_bytes?`<div><dt>ขนาดไฟล์</dt><dd class="num">${szTxt(x.file_size_bytes)}${x.audio_format?' · '+esc(x.audio_format):''}</dd></div>`:''}
  ${x.model_version?`<div><dt>เวอร์ชันโมเดล</dt><dd>${esc(x.model_version)}</dd></div>`:''}
  ${x.processing_ms!==undefined&&x.processing_ms!==null?`<div><dt>เวลาประมวลผล</dt><dd class="num">${x.processing_ms} มิลลิวินาที</dd></div>`:''}
  </dl></div>
  <div class="card"><h3>ความคิดเห็นจากผู้ใช้</h3>${d.agree===null?'<p class="mute" style="margin-top:8px">ผู้ใช้ยังไม่ได้ให้ความคิดเห็นกับผลนี้</p>':`<div style="margin-top:10px">${fbp(d)}</div>${d.comment?`<div class="cmt">${esc(d.comment)}</div>`:''}${fdTags(d)}${fa?`<p class="small mute" style="margin-top:12px">ตอบเมื่อ ${D(new Date(fa))} ${T(new Date(fa))} น.</p>`:''}`}</div>`}

// usumV = สรุปผู้ใช้ 1 คน: ตัวเลขสรุป + ข้อมูลบัญชี + ผลตรวจของคนนั้น
function usumV(){
  // ข้อมูลผู้ใช้ที่เปิดดู และสถิติของคนนั้น
  const U=S.us;if(!U)return backBtn();const u=U.u||{},L=U.list||[],tot=U.total||0,sp=U.spoof||0,ag=U.agree||0,dg=U.dis||0,dt=v=>v?D(new Date(v)):'';

  // ส่งหน้ารายละเอียดผู้ใช้: ชื่อ อีเมล ตัวเลขสรุป และรายการตรวจของคนนั้น
  return `${backBtn()}<h1>${esc(u.display_name||String(u.email||'').split('@')[0]||'ผู้ใช้')}</h1><p class="mute">${esc(u.email||'')}</p>${errBox()}
  <div class="stats"><div class="stat"><span class="k">ตรวจทั้งหมด</span><strong class="num">${tot}</strong><span class="sub num">ครั้ง</span></div><div class="stat" style="--c:var(--fake)"><span class="k"><i></i>เสียงสังเคราะห์</span><strong class="num">${sp}</strong><span class="sub num">${tot?Math.round(sp/tot*100):0}% ของทั้งหมด</span></div><div class="stat" style="--c:var(--real)"><span class="k"><i></i>เสียงจริง</span><strong class="num">${tot-sp}</strong><span class="sub num">${tot?Math.round((tot-sp)/tot*100):0}% ของทั้งหมด</span></div><div class="stat"><span class="k">บอกว่าผลถูกต้อง</span><strong class="num">${ag+dg?Math.round(ag/(ag+dg)*100)+'%':'–'}</strong><span class="sub num">จาก ${ag+dg} ความคิดเห็น</span></div></div>
  <div class="card"><h3>ข้อมูลบัญชี</h3><dl class="dl"><div><dt>สมัครเมื่อ</dt><dd>${dt(u.created_at)||'ไม่ระบุ'}</dd></div><div><dt>เข้าใช้ล่าสุด</dt><dd>${u.last_login_at?dt(u.last_login_at)+' '+T(new Date(u.last_login_at))+' น.':'ยังไม่เคย'}</dd></div><div><dt>สถานะ</dt><dd>${u.is_active===false?'<span class="pill fake">ถูกระงับ</span>':'<span class="pill real">ใช้งานปกติ</span>'}</dd></div></dl></div>
  <div class="card"><h3>ผลตรวจของผู้ใช้คนนี้</h3>${filterBar()}<p class="small mute num">แสดง ${L.length} จาก ${U.ltotal||0} รายการ</p><div class="tw"><table><thead><tr><th>เวลา</th><th>ไฟล์</th><th>ผลตรวจ</th><th>ผลตอบรับจากผู้ใช้</th><th></th></tr></thead><tbody>${L.map(d=>`<tr><td>${D(d.at)}<br>${T(d.at)} น.</td><td>${esc(d.name)}</td><td>${pill(d)} <span class="num">${fp(adj(d.score,d.th))}%</span></td><td>${fbp(d)}</td><td>${d.id?`<button class="btn ghost sm" data-ddet="${d.id}">รายละเอียด</button>`:''}</td></tr>`).join('')||'<tr><td colspan="5" class="mute">ไม่พบรายการ</td></tr>'}</tbody></table></div>${moreBtn(L.length,U.ltotal||0,'more')}</div>`}
