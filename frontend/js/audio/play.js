// ส่วนที่ 20: เล่นเสียงในประวัติ (js/audio/play.js)
// ปุ่มฟังเสียง ตัวเล่น ปุ่มถังขยะ

// fetchAudio = ขอไฟล์เสียงจาก backend (ลองหลายที่อยู่) ไม่เจอได้ null
async function fetchAudio(id){
  // ลองขอไฟล์เสียงจากหลายเส้นทางของ backend ตามลำดับ
  for(const p of ['/history/'+id+'/audio','/admin/detections/'+id+'/audio','/history/'+id+'/file']){
    // ถ้าเส้นทางนี้ตอบเป็นไฟล์เสียง คืนไฟล์นั้น ถ้าไม่ใช่ลองเส้นทางต่อไป
    try{const r=await fetch(API+p,{headers:{Authorization:'Bearer '+S.token}});if(r.ok&&/audio|octet/i.test(r.headers.get('content-type')||''))return await r.blob()}catch(e){}}

  // ถ้าไม่เจอทุกเส้นทาง คืนค่าว่าง
  return null}

// playAudio = กดฟัง: หาไฟล์ในเครื่องก่อน ไม่มีค่อยขอ backend แล้วเปลี่ยนปุ่มเป็นตัวเล่น (ไม่เจอ = "ไม่พบไฟล์เสียง")
async function playAudio(id,b){
  // หาช่องเล่นเสียงของรายการนี้ และเปลี่ยนปุ่มเป็น "กำลังโหลด..."
  const box=document.getElementById('pl-'+id);b.disabled=true;const old=b.innerHTML;b.textContent='กำลังโหลด...';

  // เสียงที่โหลดไว้แล้ว (ถ้ามี)
  let u=S.aurl[id];

  // ถ้ายังไม่มี หาจากเครื่องก่อน ไม่เจอค่อยขอจาก backend
  if(!u){const bl=(await AU.get(id))||(await fetchAudio(id));if(bl)u=S.aurl[id]=URL.createObjectURL(bl)}

  // ถ้าได้เสียงแล้ว แสดงตัวเล่นเสียงแทนปุ่ม
  if(u&&box){box.innerHTML=`<audio controls autoplay src="${u}" aria-label="ฟังเสียงที่ตรวจ"></audio>`;b.remove()}
  else{b.disabled=false;b.innerHTML=old;if(box)box.insertAdjacentHTML('beforeend','<div class="small mute nofile">ไม่พบไฟล์เสียงของรายการนี้ ระบบเก็บเฉพาะผลตรวจ จะฟังได้เฉพาะเสียงที่ตรวจจากเบราว์เซอร์นี้หลังอัปเดตแล้ว</div>')}}

// playBox = ส่วนเสียงในแถวประวัติ: มีไฟล์ = ตัวเล่น + ถังขยะ   ยังไม่โหลด = ปุ่มฟัง
const playBox=d=>{if(!d.id)return'';const has=S.aurl[d.id]||S.ahas.has(String(d.id)),tb=has&&!S.sel?`<button type="button" class="iconbtn adel" data-adel="${d.id}" aria-label="ลบไฟล์เสียง ${esc(d.name)}" title="ลบไฟล์เสียงนี้">${ic('trash')}</button>`:'';

  // ส่งกล่องเล่นเสียง: ตัวเล่นถ้ามีเสียงแล้ว หรือปุ่มโหลดถ้าเคยเก็บไว้
  return `<div class="pl" id="pl-${d.id}">${S.aurl[d.id]?`<span class="plr"><audio controls src="${S.aurl[d.id]}" aria-label="ฟังเสียงที่ตรวจ"></audio>${tb}</span>`:has?`<span class="plr"><button class="btn ghost sm" data-play="${d.id}">${ic('play')}ฟังเสียง</button>${tb}</span>`:`<div class="small mute nofile">ไม่มีไฟล์เสียงในเบราว์เซอร์นี้</div>`}</div>`};
