// ส่วนที่ 23: อัดเสียง (js/audio/record.js)
// rec() = กดครั้งแรกเริ่มอัด กดอีกครั้งหยุดแล้วส่งไปตรวจ

// drawLive = วาดคลื่นสดลง #live (ไม่ส่งค่ามา = เส้นนิ่ง)
function drawLive(arr){
  // เตรียมผืนผ้าใบวาดคลื่นเสียงสด ขนาดตามหน้าจอ
  const c=$('#live');if(!c)return;const r=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;if(!w)return;

  // ตั้งขนาดผืนผ้าใบให้คมชัด
  c.width=w*r;c.height=h*r;const g=c.getContext('2d');g.scale(r,r);

  // คำนวณจำนวนแท่งคลื่น และเลือกสี (เสียงเข้าใช้สีเน้น ไม่มีเสียงใช้สีเส้น)
  const n=Math.max(16,Math.floor(w/8)),bw=w/n,cs=getComputedStyle(document.documentElement);g.fillStyle=cs.getPropertyValue(arr?'--accent':'--line').trim();

  // วาดแท่งคลื่นทีละแท่ง สูงตามความดังของเสียง
  for(let i=0;i<n;i++){const v=arr?Math.pow((arr[Math.floor(i/n*arr.length*.6)]||0)/255,1.4):0,bh=Math.max(4,v*h);g.beginPath();if(g.roundRect)g.roundRect(i*bw+bw*.3,(h-bh)/2,bw*.4,bh,2);else g.rect(i*bw+bw*.3,(h-bh)/2,bw*.4,bh);g.fill()}}

// pcmWav = ห่อเสียงที่อัดไว้เป็นไฟล์ WAV
// อัดแบบ PCM ดิบถ้าเบราว์เซอร์รองรับ ไม่งั้นใช้ MediaRecorder

// เขียนไฟล์ WAV จากเสียงที่อัดสดมา
function pcmWav(ch,sr){const n=ch.reduce((a,c)=>a+c.length,0),buf=new ArrayBuffer(44+n*2),v=new DataView(buf),w=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));

  // เขียนหัวไฟล์ WAV
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);

  // เขียนตัวเสียงลงไฟล์ทีละค่า
  let o=44;for(const c of ch)for(let i=0;i<c.length;i++){const t=Math.max(-1,Math.min(1,c[i]));v.setInt16(o,t<0?t*32768:t*32767,true);o+=2}

  // คืนไฟล์ WAV
  return new Blob([buf],{type:'audio/wav'})}

// rec = เริ่ม/หยุดอัด
async function rec(){
  // กำลังอัดอยู่ กดซ้ำ = หยุดอัด
  if(S.rec){S.rec.mr.stop();return}

  // ขอใช้ไมค์ (ปิดตัวตัดเสียงรบกวนทั้งหมดเพื่อให้ตรวจเสียงตามจริง) แล้วเตรียมอัดและคลื่นสด
  try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}});

    // ตัวแปรของการอัดเสียง: ระบบเสียง ตัววิเคราะห์ ข้อมูลที่อัดมา
    let ac=null,an=null,buf=null,pcm=null;

    // ตั้งตัววิเคราะห์ให้ดูความดังเสียงสด
    try{ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.resume)ac.resume();an=ac.createAnalyser();an.fftSize=128;const src=ac.createMediaStreamSource(st);src.connect(an);buf=new Uint8Array(an.frequencyBinCount);

      // ถ้าเบราว์เซอร์รองรับ เก็บเสียงดิบเป็นชิ้น ๆ ระหว่างอัด
      if(ac.createScriptProcessor){const sp=ac.createScriptProcessor(4096,1,1),mute=ac.createGain(),ch=[];mute.gain.value=0;sp.onaudioprocess=e=>{ch.push(new Float32Array(e.inputBuffer.getChannelData(0)))};src.connect(sp);sp.connect(mute);mute.connect(ac.destination);pcm={sp,mute,ch,sr:ac.sampleRate}}}
    catch(e){ac=null;an=null;pcm=null}

    // tick = วาดคลื่นสดซ้ำทุกเฟรมตราบที่ยังอัด
    const tick=()=>{if(!S.rec)return;if(an){an.getByteFrequencyData(buf);drawLive(buf)}S.rec.raf=requestAnimationFrame(tick)};

    // clean = ปิดไมค์และตัวนับเวลาตอนหยุดอัด
    const clean=()=>{st.getTracks().forEach(t=>t.stop());clearInterval(S.rec.t);cancelAnimationFrame(S.rec.raf);if(pcm){try{pcm.sp.disconnect();pcm.mute.disconnect()}catch(e){}}if(ac&&ac.close)ac.close()};

    // mr = ตัวหยุดอัด มี 2 แบบ: PCM (จบแล้วทำ WAV เอง) หรือ MediaRecorder (จบแล้วส่งให้ run)
    let mr;

    // ถ้าอัดแบบดิบได้ ตอนหยุดให้ส่งไฟล์ WAV ไปตรวจ
    if(pcm){mr={stop(){clean();const r=pcm;S.rec=null;run(pcmWav(r.ch,r.sr),'บันทึกเสียง '+T(new Date())+'.wav','recorded_in_app')}}}
    else{const ch=[],m=new MediaRecorder(st);m.ondataavailable=e=>ch.push(e.data);m.onstop=()=>{clean();S.rec=null;run(new Blob(ch,{type:m.mimeType}),'บันทึกเสียง '+T(new Date())+'.webm','recorded_in_app')};m.start();mr=m}

    // จดว่ากำลังอัด เริ่มนับวินาที แล้ววาดหน้าใหม่ (ปุ่มเป็นปุ่มหยุด)
    S.rec={mr,sec:0,raf:0,t:setInterval(()=>{S.rec.sec++;const e=$('#rt');if(e)e.textContent=mmss(S.rec.sec)},1000)};S.err='';

    // เริ่มวาดคลื่นเสียงสดและเริ่มจับเวลา
    render();S.rec.raf=requestAnimationFrame(tick);return}

  // เปิดไมค์ไม่ได้ (ไม่อนุญาตหรือไม่มีไมค์) ขึ้นข้อความ
  catch(e){S.err='เปิดไมโครโฟนไม่ได้ ตรวจสิทธิ์การใช้ไมโครโฟนของเบราว์เซอร์ หรือใช้การอัปโหลดไฟล์แทน'}

  // วาดหน้าใหม่
  render()}
