// ส่วนที่ 13: หน้าแอดมินหลัก (js/admin/overview.js)
// ภาพรวมระบบ ประวัติทั้งระบบ ตั้งเกณฑ์

// ovBlocks = ส่วนสถิติที่ใช้ซ้ำ: ตัวเลข 4 อัน → แถบสัดส่วน → กราฟรายวัน (เลือก 7 / 15 / 30 วัน หรือเลือกเอง)
function ovBlocks(){
  // สรุปตัวเลขสถิติรวมของระบบ (ถ้าดึงไม่ได้ใช้ 0)
  const st=S.stats||{},ok=typeof st.total_detections=='number',total=ok?st.total_detections:0,fake=ok?(st.total_spoof_verdicts||0):0,real=ok?(st.total_real_verdicts!==undefined?st.total_real_verdicts:total-fake):0,users=typeof st.total_users=='number'?st.total_users:'–',tv=v=>ok?v:'–',
    dc=S.dcnt||[],nd=dc.length,mx=Math.max(1,...dc.map(x=>x.c)),today=dk(new Date()),sum=dc.reduce((a,x)=>a+x.c,0),
    lab=x=>nd<=7?x.d.toLocaleDateString('th-TH',{weekday:'short'}):x.d.getDate()+'/'+(x.d.getMonth()+1),stp=nd>45?10:nd>20?6:nd>7?3:1,
    rb=[[7,'7 วัน'],[15,'15 วัน'],[30,'30 วัน']].map(c=>`<button class="chip ${S.dr.n==c[0]?'on':''}" data-dr="${c[0]}">${c[1]}</button>`).join('')+`<button class="chip ${!S.dr.n?'on':''}" data-dr="custom">${ic('cal')}เลือกช่วงวันที่</button>`,
    cust=(S.dr.open||!S.dr.n)?`<div class="drcust"><label>ตั้งแต่<input class="in" type="date" id="d1" value="${S.dr.from}" max="${today}"></label><label>ถึง<input class="in" type="date" id="d2" value="${S.dr.to}" max="${today}"></label><button class="btn sm" data-act="drapply">ดูช่วงนี้</button></div>`:'',
    ttl=S.dr.n?S.dr.n+' วันล่าสุด':(S.dr.from?D(new Date(S.dr.from+'T00:00:00'))+' – '+D(new Date(S.dr.to+'T00:00:00')):'เลือกช่วงเวลา');

  // ส่งกล่องตัวเลขสถิติ (ถ้าดึงสถิติไม่ได้จะขึ้นข้อความเตือนก่อน)
  return `${ok?'':'<div class="err" role="alert">ดึงสถิติรวมจากระบบไม่ได้ ตรวจว่า backend ทำงานอยู่และยังล็อกอินแอดมินอยู่</div>'}
  <div class="stats"><button class="stat" data-go="hist" data-res=""><span class="k">ตรวจทั้งหมด</span><strong class="num">${tv(total)}</strong><span class="sub num">100%</span></button><button class="stat" style="--c:var(--fake)" data-go="hist" data-res="fake"><span class="k"><i></i>เสียงสังเคราะห์</span><strong class="num">${tv(fake)}</strong><span class="sub num">${total?Math.round(fake/total*100):0}% ของทั้งหมด</span></button><button class="stat" style="--c:var(--real)" data-go="hist" data-res="real"><span class="k"><i></i>เสียงจริง</span><strong class="num">${tv(real)}</strong><span class="sub num">${total?Math.round(real/total*100):0}% ของทั้งหมด</span></button><button class="stat" data-go="users"><span class="k">ผู้ใช้งาน</span><strong class="num">${users}</strong><span class="sub">ดูรายชื่อผู้ใช้</span></button></div>
  <div class="card"><h3>สัดส่วนผลตรวจ</h3>${total>0?`<div class="ratio">${fake>0?`<button class="rf" style="flex:${fake}" data-go="hist" data-res="fake" aria-label="เสียงสังเคราะห์ ${fake} รายการ"></button>`:''}${real>0?`<button class="rr" style="flex:${real}" data-go="hist" data-res="real" aria-label="เสียงจริง ${real} รายการ"></button>`:''}</div><div class="legend num"><span>เสียงสังเคราะห์ ${fake} (${Math.round(fake/total*100)}%)</span><span>เสียงจริง ${real} (${Math.round(real/total*100)}%)</span></div>`:'<p class="mute" style="margin-top:8px">ยังไม่มีผลตรวจ</p>'}</div>
  <div class="card"><h3>จำนวนการตรวจ ${ttl}</h3><div class="chips" style="margin-top:14px">${rb}</div>${cust}${nd?`<p class="small mute num drsum">${D(dc[0].d)} ถึง ${D(dc[nd-1].d)} · รวม ${sum} ครั้ง ใน ${nd} วัน (เฉลี่ย ${(sum/nd).toFixed(1)} ครั้งต่อวัน)</p><div class="chartw"><div class="chart2" style="min-width:${nd>7?nd*44:0}px">${dc.map((x,i)=>`<button type="button" class="${x.k==today?'today':''} ${x.c?'':'z'}" ${x.c?`data-gday="${x.k}"`:'disabled'} title="${D(x.d)}: ${x.c} ครั้ง${x.c?' · กดเพื่อดูไฟล์เสียงของวันนั้น':''}"><div class="pl"><i style="height:${x.c?Math.max(8,Math.sqrt(x.c/mx)*100):0}%"></i></div><b class="num">${x.c}</b><span class="num">${nd<=7||[1,5,10,15,20,25,30].includes(x.d.getDate())||i==nd-1?x.d.getDate()+'/'+(x.d.getMonth()+1):''}</span></button>`).join('')}</div></div>`:'<p class="mute" style="margin-top:14px">เลือกวันที่เริ่มและวันที่สิ้นสุด แล้วกด "ดูช่วงนี้"</p>'}</div>`}

// dashV = หน้าภาพรวมระบบ (+ ความคิดเห็นล่าสุดจากผู้ใช้)
function dashV(){
  // ข้อมูลความคิดเห็นกับสถิติของแอดมิน
  const A=S.fbrec||[],st=S.stats||{};

  // ส่งหน้าภาพรวมระบบของแอดมิน
  return `<h1>ภาพรวมระบบ</h1>${errBox()}${ovBlocks()}
  <div class="card"><h3>ความคิดเห็นล่าสุดจากผู้ใช้</h3>${typeof st.feedback_agreement_rate=='number'?`<p class="agree num"><b>${Math.round(st.feedback_agreement_rate*100)}%</b> ของผู้ใช้ที่ให้ความคิดเห็นบอกว่าผลถูกต้อง</p>`:''}<div style="margin-top:8px">${A.map(d=>`<div class="row" style="justify-content:space-between;padding:14px 0;border-top:1px solid var(--line)"><div style="min-width:0;overflow-wrap:anywhere">${uLink(d)}<div class="small mute">${D(d.at)} ${T(d.at)} น.</div><div style="margin-top:8px">${pill(d)}${fbp(d)}</div></div><div style="text-align:right"><div class="pctbadge num" style="color:${isF(d)?'var(--fake)':'var(--real)'}">${fp(adj(d.score,d.th))}%</div>${d.id?`<button class="btn ghost sm" style="margin-top:8px" data-ddet="${d.id}">รายละเอียด</button>`:''}</div></div>`).join('')||'<p class="mute">ยังไม่มีความคิดเห็นจากผู้ใช้</p>'}</div></div>`}

// aHistV = หน้าประวัติทั้งระบบ: สถิติ + ตัวกรอง + ส่งออก CSV/JSON + ตาราง
function aHistV(){
  // รายการตรวจทั้งหมดที่โหลดมา
  const l=S.adet;

  // ส่งหน้าประวัติรวมของแอดมิน: ตัวกรอง รายการ ปุ่มส่งออก
  return `<h1>ประวัติการตรวจสอบ</h1>${errBox()}${ovBlocks()}<h2 class="ovh">รายการตรวจ</h2>${filterBar()}${atNote()}${typeof location!='undefined'&&location.search.includes('debug')&&S.adet[0]?`<pre class="dbg">${esc(JSON.stringify(S.adet[0].raw,null,1))}</pre>`:''}<div class="row" style="gap:10px;margin:6px 0 14px;flex-wrap:wrap"><button class="btn ghost sm" data-exp="csv">ส่งออก CSV</button><button class="btn ghost sm" data-exp="json">ส่งออก JSON</button></div><div class="card tw"><table><thead><tr><th>เวลา</th><th>ผู้ใช้</th><th>ผลตรวจ</th><th>โมเดล</th><th>เกณฑ์ตอนตรวจ</th><th>ผลตอบรับจากผู้ใช้</th><th></th></tr></thead><tbody>${l.map(d=>`<tr><td>${D(d.at)}<br>${T(d.at)} น.</td><td>${uLink(d)}</td><td>${pill(d)} <span class="num">${fp(adj(d.score,d.th))}%</span></td><td>${esc(d.model||'–')}</td><td class="num">${thTxt(d)}</td><td>${fbp(d)}</td><td>${d.id?`<button class="btn ghost sm" data-ddet="${d.id}">รายละเอียด</button>`:''}</td></tr>`).join('')||'<tr><td colspan="7" class="mute">ไม่พบรายการตามตัวกรองนี้</td></tr>'}</tbody></table></div>${moreBtn(S.adet.length,S.atotal,'more')}`}

// thV = หน้าตั้งเกณฑ์ ใส่ได้ 0.001 ถึง 0.997 (ปุ่มบันทึกอยู่ที่ case "th" ในส่วนที่ 24)
function thV(){
  // ข้อมูลเกณฑ์ปัจจุบัน ใครตั้ง ตั้งเมื่อไหร่ และตำแหน่งบนแถบเลื่อน
  const i=S.thinfo,by=pick(i,['updated_by','set_by']),at=pick(i,['effective_from','updated_at','created_at']),x=((Math.min(.997,Math.max(.001,S.th))-.001)/.996*100).toFixed(1),v=String(S.th);

  // ส่งหน้าเกณฑ์การตัดสินใจ: ตัวเลขเกณฑ์ แถบเลื่อน และปุ่มบันทึก
  return `<h1>เกณฑ์การตัดสินใจ</h1>${errBox()}
  <input class="thbig num" id="tv" type="number" inputmode="decimal" min="0.001" max="0.997" step="any" value="${v}" ${v.length>8?'style="font-size:clamp(24px,7vw,44px)"':''} aria-label="ค่า threshold (ทศนิยมได้ถึง 14 ตำแหน่ง)">

  <div class="zones"><span style="color:var(--real)">ต่ำกว่าค่านี้เป็นเสียงจริง</span><span style="color:var(--fake);text-align:right">ตั้งแต่ค่านี้ขึ้นไป เป็นเสียงสังเคราะห์</span></div>
  ${S.msg?`<div class="ok">${ic('check')}${S.msg}</div>`:''}<button class="btn block" style="margin-top:24px" data-act="th">บันทึกการตั้งค่า</button>
  ${at?`<p class="small mute center" style="margin-top:14px">บันทึกล่าสุดเมื่อ ${D(new Date(at))} ${T(new Date(at))} น.${by?' โดย '+esc(by):''}</p>`:''}`}
