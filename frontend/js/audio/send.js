// ส่วนที่ 22: ส่งเสียงไปตรวจ (js/audio/send.js)
// run() = รับไฟล์เสียง (อัดเองหรืออัปโหลด) แปลงเป็น WAV ส่งไป /predict แล้วรอผล

// pk = ย่อคลื่นเสียงเหลือจำนวนแท่งที่ต้องการ
function pk(x,n){const o=[],st=Math.floor(x.length/n)||1;for(let i=0;i<n;i++){let m=0;for(let j=i*st;j<Math.min(x.length,(i+1)*st);j+=8)m=Math.max(m,Math.abs(x[j]));o.push(m)}const t=Math.max(...o)||1;return o.map(v=>v/t)}

// draw = วาดคลื่นเสียงลง #wave (ช่วงเกินเกณฑ์สีแดง ที่เหลือสีเขียว)
function draw(){const c=$('#wave'),r=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;c.width=w*r;c.height=h*r;const g=c.getContext('2d');g.scale(r,r);const d=S.cur,P=d.peaks,bw=w/P.length,n=d.scores.length,cs=getComputedStyle(document.documentElement),th=d.th||S.th;

// วางตัวคลื่นเสียงของผลตรวจ: ช่วงไหนเสี่ยงให้ระบายสี
P.forEach((p,i)=>{const tot=n&&d.segs&&d.segs.length==n?d.segs[n-1].e:0,tt=i/P.length*tot;let k=tot?d.segs.findIndex(g=>tt>=g.s&&tt<g.e):-1;if(k<0)k=Math.min(n-1,Math.floor(i/P.length*n));const s=n?d.scores[k]:d.score;const lv=lvl(s,th);g.fillStyle=cs.getPropertyValue(lv?'--fake':'--real').trim();const bh=Math.max(4,p*h*.92);g.beginPath();if(g.roundRect)g.roundRect(i*bw+bw*.22,(h-bh)/2,bw*.56,bh,bw*.28);else g.rect(i*bw+bw*.22,(h-bh)/2,bw*.56,bh);g.fill()})}

// toWav = แปลงเสียงเป็น WAV 16kHz ช่องเดียว (แบบที่ backend รับ)
async function toWav(a){
  // เตรียมแปลงเสียงเป็น 16000 Hz ช่องเดียว
  const sr=16000,n=Math.max(1,Math.ceil(a.duration*sr)),oc=new OfflineAudioContext(1,n,sr),src=oc.createBufferSource();

  // เริ่มประมวลผลเสียง
  src.buffer=a;src.connect(oc.destination);src.start();

  // ได้เสียงที่แปลงแล้ว เตรียมหัวไฟล์ WAV
  const x=(await oc.startRendering()).getChannelData(0),buf=new ArrayBuffer(44+x.length*2),v=new DataView(buf),w=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));

  // เขียนหัวไฟล์ WAV (ข้อมูลบอกชนิดและขนาดของเสียง)
  w(0,'RIFF');v.setUint32(4,36+x.length*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,x.length*2,true);

  // เขียนตัวเสียงลงไฟล์ทีละค่า
  for(let i=0;i<x.length;i++){const t=Math.max(-1,Math.min(1,x[i]));v.setInt16(44+i*2,t<0?t*32768:t*32767,true)}

  // คืนไฟล์ WAV
  return new Blob([buf],{type:'audio/wav'})}

// run(ไฟล์, ชื่อ, วิธีได้ไฟล์) ตรวจเสียงตามลำดับ:
//  1) แอดมินส่งไม่ได้
//  2) phase = busy (หน้า "กำลังประมวลผล")
//  3) ถอดเสียง แปลงเป็น WAV ถ้ายังไม่ใช่
//  4) POST /predict
//  5) norm() แปลงผล แล้วเติมชื่อ ลิงก์เล่นเสียง คลื่นเสียง
//  6) ขอรายละเอียดจาก /history/{id} มาเติม (เกณฑ์ ผลตัดสิน)
//  7) เก็บไฟล์เสียงในเครื่อง (AU.put)
//  8) phase = done วาดหน้าผล   (พลาดตรงไหน phase กลับเป็น idle แล้วโชว์ error)
async function run(blob,name,method){
  // ถ้าเป็นแอดมินส่งไฟล์ตรวจไม่ได้ ขึ้นข้อความแล้วหยุด
  if(S.role=='admin'){S.err='ผู้ดูแลระบบส่งไฟล์เข้าตรวจไม่ได้ ใช้ได้เฉพาะบัญชีผู้ใช้';render();return}

  // ล้างข้อความผิดพลาด ตั้งสถานะเป็นกำลังตรวจ
  S.err='';S.phase='busy';render();

  // ลองตรวจเสียง ถ้าพังจะเข้า catch ด้านล่าง
  try{
    // ตัวแปรเก็บเสียงที่ถอดรหัสแล้ว กับไฟล์ WAV ที่แปลงแล้ว
    let a,wav;

    // ถอดรหัสไฟล์เสียงแล้วแปลงเป็น WAV
    try{const ax=new(window.AudioContext||window.webkitAudioContext)();a=await ax.decodeAudioData(await blob.arrayBuffer());ax.close&&ax.close();wav=await toWav(a)}
    catch(e){throw new Error('เบราว์เซอร์อ่านไฟล์เสียงนี้ไม่ได้ ลองไฟล์ .wav หรือ .mp3 ที่ไม่เสียหาย')}

    // ถ้าเป็น WAV อยู่แล้วส่งไฟล์เดิม ถ้าไม่ใช่ส่งที่แปลง แล้วใส่ลงฟอร์ม
    const isW=/\.wav$/i.test(name)||/^audio\/(x-)?wav/i.test(blob.type||''),snd=isW?blob:wav,fd=new FormData();fd.append('files',snd,name.replace(/\.[^.]+$/,'')+'.wav');

    // ส่งไฟล์ไปที่ backend (/predict) เพื่อตรวจ
    const j=await api('/predict',{method:'POST',form:fd});console.log('คำตอบจาก /predict',j);

    // ถ้า backend ไม่คืนผลตรวจ แจ้งว่าตรวจไม่ได้
    if(!list(j).length&&!Array.isArray(j)){const ff=j&&j.failed_files;throw new Error('backend ตรวจไฟล์นี้ไม่ได้: '+(ff&&ff.length?JSON.stringify(ff):'ไม่มีผลลัพธ์กลับมา'))}

    // หยิบผลของไฟล์แรกแล้วจัดรูป
    const f0=Array.isArray(j)?j[0]:list(j)[0],x=(f0&&typeof f0=='object')?f0:j,d=norm(x);

    // ใส่ชื่อไฟล์ ลิงก์ฟังเสียง คลื่นเสียง และความยาว
    d.name=String(name).replace(/\.(webm|wav|mp3|m4a|ogg|flac|aac|opus|mp4)$/i,'');d.url=URL.createObjectURL(blob);d.peaks=pk(a.getChannelData(0),64);if(!d.dur)d.dur=Math.round(a.duration);

    // ถ้ามี id ไปขอรายละเอียดช่วงเสียงเพิ่ม
    if(d.id){try{const det=norm(await api('/history/'+d.id));if(det.th!==undefined)d.th=det.th;if(det.fake!==undefined)d.fake=det.fake;if(det.scores.length)d.scores=det.scores;if(det.segs.length)d.segs=det.segs}catch(e){}}

    // ถ้ายังไม่มี id หา id จากประวัติรายการล่าสุด
    if(!d.id){try{const l=list(await api('/history?limit=1')).map(norm)[0];if(l&&l.id&&(!l.name||String(l.name)==String(d.name)||true))d.id=l.id}catch(e){}}

    // เก็บไฟล์เสียงไว้ในเครื่อง และจำลิงก์ฟัง
    d.audioSaved=d.id?await AU.put(d.id,snd):false;if(d.id)S.aurl[d.id]=d.url;

    // โหลดแบบสอบถาม จำวิธีที่ใช้ แล้วแสดงผลตรวจ
    await loadFO();d.method=method;S.cur=d;S.phase='done'}
  catch(e){S.phase='idle';S.err=e.message}

  // วาดหน้าใหม่ (ทั้งกรณีสำเร็จและพลาด)
  render()}
