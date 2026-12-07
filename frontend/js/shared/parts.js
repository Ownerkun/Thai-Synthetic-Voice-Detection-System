// ส่วนที่ 6: ป้าย ไอคอน เมนู (js/shared/parts.js)
// ป้ายผล ข้อความผิดพลาด ไอคอน เมนู โลโก้

// pill = ป้าย สังเคราะห์ / เสียงจริง
const pill=d=>isF(d)?'<span class="pill fake">สังเคราะห์</span>':'<span class="pill real">เสียงจริง</span>';

// fbp = ป้ายบอกว่าผู้ใช้ตอบว่า ถูกต้อง / ไม่ถูกต้อง / ยังไม่ระบุ
const fbp=d=>d.agree===null?'<span class="pill">ยังไม่ระบุ</span>':d.agree?'<span class="pill real">ผลถูกต้อง</span>':'<span class="pill fake">ผลไม่ถูกต้อง</span>';

// errBox = ข้อความผิดพลาดสีแดง (ขึ้นเมื่อ S.err มีค่า)
const errBox=()=>S.err?`<div class="err" role="alert">${esc(S.err)}</div>`:'';

// IC = ไอคอนทั้งหมด (mic clock user trash ...)
const IC={logout:'<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
  mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
  cross:'<path d="M6 6l12 12M18 6L6 18"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  left:'<path d="M15 6l-6 6 6 6"/>',right:'<path d="M9 6l6 6-6 6"/>'};

// ic('ชื่อ') = ได้ไอคอนนั้นไปวางในหน้า
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

// NAV = รายการเมนู ผู้ใช้กับแอดมินคนละชุด   แต่ละอัน = [หน้า, ไอคอน, ข้อความ]
const NAV={user:[['home','mic','ตรวจสอบเสียง'],['hist','clock','ประวัติการตรวจสอบ'],['prof','user','บัญชี']],admin:[['dash','grid','ภาพรวม'],['hist','clock','ประวัติการตรวจสอบ'],['users','user','ผู้ใช้งาน'],['th','sliders','เกณฑ์ตัดสิน']]};

// logo = โลโก้แท่งเสียง 5 แท่ง
const logo=()=>`<span class="logo" aria-hidden="true"><b>${[8,15,20,11,16].map(h=>`<i style="height:${h}px"></i>`).join('')}</b></span>`;
