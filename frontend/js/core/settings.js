// ส่วนที่ 1: ตั้งค่า (js/core/settings.js)
// บอกว่า backend อยู่ที่ไหน (ตัวแปร API)

// เลือกที่อยู่ตามลำดับ: window.API_BASE → ?api=... ท้ายลิงก์ → เว็บเดียวกัน + /api → http://localhost:8000
const API=window.API_BASE||(()=>{try{const q=new URLSearchParams(location.search).get('api');if(q)return q.replace(/\/$/,'');if(/^https?:$/.test(location.protocol)&&location.hostname)return location.origin+'/api'}catch(e){}return'http://localhost:8000'})();
