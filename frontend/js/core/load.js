// ส่วนที่ 16: โหลดข้อมูลของหน้า (js/core/load.js)
// load() = ดึงข้อมูลที่หน้านี้ต้องใช้จาก backend (พลาด → เก็บข้อความใน S.err)

// แอดมิน: dash hist ddet usum users th   ผู้ใช้: hist prof
async function load(){
  // ลองโหลดข้อมูลตามบทบาท ล้างข้อความผิดพลาดเก่าก่อน
  try{S.err='';

    // ถ้าเป็นแอดมิน
    if(S.role=='admin'){
      // แอดมิน dash: สถิติรวม + จำนวนรายวัน + ความคิดเห็นล่าสุด
      if(S.page=='dash'){const fb=z=>api('/admin/detections?limit=5&feedback='+z).then(j=>list(j).map(norm)).catch(()=>[]);const[ag,dg,st]=await Promise.all([fb('agree'),fb('disagree'),api('/admin/stats').catch(e=>{S.err=e.message;return{}})]);S.fbrec=ag.concat(dg).sort((a,b)=>b.at-a.at).slice(0,5);S.stats=st||{};await loadRange()}

      // แอดมิน hist: สถิติ + เกณฑ์ปัจจุบัน + ตัวเลือกกรอง + รายการประวัติ
      else if(S.page=='hist'){const[st,tc]=await Promise.all([api('/admin/stats').catch(e=>{S.err=e.message;return{}}),api('/admin/threshold').catch(()=>null),loadFopt().then(()=>loadHist(true))]);S.stats=st||{};const cv=tc&&pick(tc,['value','threshold','current']);S.curth=cv!==undefined&&cv!==null?+cv:undefined;await loadRange();if(!S.fopt){optScan=0;scanOpts()}}

      // แอดมิน ddet: รายละเอียดการตรวจ 1 รายการ
      else if(S.page=='ddet'){await loadFO();const x=await api('/admin/detections/'+S.did),d=norm(x),fd=x&&x.feedback_details;if(fd){d.comment=fd.comment||'';d.fd=pickFd(fd)}d.x=x;S.dd=d}

      // แอดมิน usum: สรุปผู้ใช้ 1 คน (จำนวนผลตรวจแต่ละแบบ + บัญชี)
      else if(S.page=='usum'){const u=S.us.u,q='user_id='+encodeURIComponent(u.id),g=z=>api('/admin/detections?limit=1&'+q+z).then(j=>(j&&j.total)||0).catch(()=>0);await loadFO();

        // นับรายการของผู้ใช้คนนี้ทีเดียวหลายแบบ (ทั้งหมด/สังเคราะห์/เห็นด้วย/ไม่เห็นด้วย) และข้อมูลคนนั้น
        const[tot,sp,ag,dg,ul]=await Promise.all([g(''),g('&verdict=spoof'),g('&feedback=agree'),g('&feedback=disagree'),u.email?api('/admin/users?limit=5&q='+encodeURIComponent(u.email)).catch(()=>null):null]);

        // เก็บข้อมูลผู้ใช้ไว้ แล้วโหลดรายการตรวจของคนนั้น
        const m=ul&&list(ul).find(x=>x.id==u.id);S.us={u:Object.assign({},u,m||{}),list:[],total:tot,ltotal:0,spoof:sp,agree:ag,dis:dg};await loadUList(true)}

      // แอดมิน users: รายชื่อผู้ใช้ (ค้นหา กรองสถานะได้)
      else if(S.page=='users'){const q=new URLSearchParams({limit:200});if(S.uq)q.set('q',S.uq);if(S.ua)q.set('is_active',S.ua);const j=await api('/admin/users?'+q);S.users=list(j);S.utotal=j.total||S.users.length}

      // แอดมิน th: เกณฑ์ปัจจุบัน
      else if(S.page=='th'){const t=await api('/admin/threshold');S.thinfo=t||{};S.th=+(pick(t,['value','threshold','current'])??S.th)}

    // ผู้ใช้: นับไฟล์เสียงในเครื่อง ถ้าอยู่หน้าประวัติก็โหลดประวัติ 200 รายการล่าสุด
    }else if(S.page=='hist'||S.page=='prof'){await AU.scan();if(S.page=='prof'){}else{S.hist=list(await api('/history?limit=200')).map(norm);await mergeFb(S.hist);await enrich(uPage().items)}}
  }catch(e){S.err=e.message}
}
