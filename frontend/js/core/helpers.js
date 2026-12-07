// ส่วนที่ 2: ฟังก์ชันเล็ก ๆ (js/core/helpers.js)
// ใช้ได้ทั้งแอป: หาส่วนในหน้า จัดรูปวันที่ เวลา เปอร์เซ็นต์

// $ = หาส่วนในหน้า   esc = กัน < > & " ไม่ให้กลายเป็นโค้ด (ใช้กับข้อความจากผู้ใช้ทุกครั้ง)
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

// D = วันที่ไทย (5 พ.ย. 2569)   T = เวลา (14:30)
const D=d=>d.toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'}),T=d=>d.toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'});

// dk = วันที่เป็น 2026-11-22
const dk=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

// mmss = 75 วินาที → 1:15
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');

// lvl = ช่วงนี้เกินเกณฑ์ไหม (เกิน = 2 น่าสงสัย   ไม่เกิน = 0)

// adj = ปรับคะแนนให้ "เกณฑ์" ตรงกับ 50% (เช่น เกณฑ์ 0.8 แสดงเป็น 50%)
const adj=(v,th)=>{if(v===undefined||v===null||isNaN(v))return v;th=th||S.th||.5;const c=x=>Math.min(1-2**-53,Math.max(1e-300,x)),lg=x=>Math.log(c(x)/(1-c(x)));return 1/(1+Math.exp(-(lg(v)-lg(th))))};

// fp = คะแนน 0-1 เป็นข้อความเปอร์เซ็นต์ (ใกล้ 100 ไม่ปัดเป็น 100   ต่ำกว่า 0.5% แสดงทศนิยม)
const fp=v=>{const p=v*100;return p>=100?'100':p>=99.5?(Math.floor(p*100)/100).toFixed(2):p>0&&p<.5?(p<.01?'&lt;0.01':p.toFixed(2)):String(Math.round(p))};

// ts = 75.3 วินาที → 1:15.3
const ts=s=>{const m=Math.floor(s/60);return m+':'+(s-m*60).toFixed(1).padStart(4,'0')};

// segT = เวลาเริ่ม-จบของช่วงเสียง (ถ้า backend ไม่บอก จะแบ่งเท่า ๆ กัน)
const segT=(d,k)=>d.segs&&d.segs.length==d.scores.length?[d.segs[k].s,d.segs[k].e]:[k*(d.dur||0)/d.scores.length,(k+1)*(d.dur||0)/d.scores.length];

// ระดับสีของแต่ละช่วง: คะแนนถึงเกณฑ์ = 2 (เสี่ยง) ไม่ถึง = 0 (ปกติ)
const lvl=(s,th)=>s>=th?2:0;
