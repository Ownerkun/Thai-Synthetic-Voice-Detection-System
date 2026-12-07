# แผนที่ไฟล์ของหน้าเว็บ (frontend)

เปิดดูผ่าน `index.html` ไฟล์อื่นถูกโหลดตามลำดับที่เขียนไว้ใน index.html (ห้ามสลับลำดับ)
โค้ดชุดนี้เหมือน `index.commented.html` ทุกตัวอักษรของโค้ด ต่างกันแค่ถูกหั่นเป็นไฟล์เล็ก ๆ

## โฟลเดอร์ js/ (ตรรกะ) เรียงตามลำดับโหลด

| ส่วนที่ | ไฟล์ | ทำอะไร |
| --- | --- | --- |
| 1 | `js/core/settings.js` | ตั้งค่า |
| 2 | `js/core/helpers.js` | ฟังก์ชันเล็ก ๆ |
| 3 | `js/core/state.js` | ที่เก็บข้อมูลของแอป |
| 4 | `js/core/api.js` | คุยกับ backend |
| 5 | `js/core/data.js` | แปลงข้อมูลจาก backend |
| 6 | `js/shared/parts.js` | ป้าย ไอคอน เมนู |
| 7 | `js/shared/calendar.js` | ปฏิทิน + ตัวกรอง |
| 8 | `js/core/render.js` | วาดหน้าจอ |
| 9 | `js/user/login.js` | หน้าล็อกอิน |
| 10 | `js/user/home.js` | หน้าตรวจเสียง + ผลตรวจ |
| 11 | `js/user/history.js` | หน้าประวัติผู้ใช้ |
| 12 | `js/user/profile.js` | หน้าข้อมูลผู้ใช้ |
| 13 | `js/admin/overview.js` | หน้าแอดมินหลัก |
| 14 | `js/admin/detail.js` | รายละเอียดแอดมิน |
| 15 | `js/admin/data.js` | ดึงข้อมูลแอดมิน |
| 16 | `js/core/load.js` | โหลดข้อมูลของหน้า |
| 17 | `js/shared/feedback.js` | แบบสอบถาม |
| 18 | `js/admin/users.js` | รายชื่อผู้ใช้ (แอดมิน) |
| 19 | `js/audio/store.js` | ที่เก็บไฟล์เสียง |
| 20 | `js/audio/play.js` | เล่นเสียง |
| 21 | `js/core/navigate.js` | เปลี่ยนหน้า / เข้า-ออก |
| 22 | `js/audio/send.js` | ส่งเสียงไปตรวจ |
| 23 | `js/audio/record.js` | อัดเสียง |
| 24 | `js/events/click.js` | การกดปุ่ม |
| 25 | `js/events/other.js` | เหตุการณ์อื่น |
| 26 | `js/core/start.js` | จุดเริ่มต้น |

## โฟลเดอร์ css/ (หน้าตา) เรียงตามลำดับโหลด

| ส่วนที่ | ไฟล์ | ทำอะไร |
| --- | --- | --- |
| 1 | `css/base.css` | พื้นฐาน |
| 2 | `css/layout.css` | แถบบนและเมนู |
| 3 | `css/parts.css` | ปุ่มและช่องกรอก |
| 4 | `css/login.css` | หน้าล็อกอิน |
| 5 | `css/home.css` | หน้าตรวจเสียง + ผล |
| 6 | `css/history.css` | ประวัติ + ปฏิทิน |
| 7 | `css/profile.css` | ข้อมูลผู้ใช้ |
| 8 | `css/admin.css` | หน้าแอดมิน |
| 9 | `css/theme.css` | สีพาสเทล |
| 10 | `css/extras.css` | ของที่เพิ่มทีหลัง |

## ลำดับการทำงานตอนตรวจเสียง (จำง่าย ๆ)

`audio/record` (กดอัด: rec) → `audio/send` (ส่ง /predict: run) → `core/data` (norm แปลงผล) → `user/home` (resV แสดงผล)

## หลักการ 3 ข้อ

1. ทุกอย่างอยู่ในตัวแปร `S` (core/state) เปลี่ยนค่าใน S แล้วเรียก `render()` เพื่อวาดหน้าใหม่
2. ทุกปุ่มไม่มี onclick แต่มี `data-...` แล้ว `events/click` เป็นคนดูว่ากดอะไร
3. ทุกการคุยกับ backend ผ่าน `api()` ที่เดียว (core/api)

## หมายเหตุ

- ส่วนที่ 9 และ 10 ของ CSS (theme, extras) เขียนทับกฎก่อนหน้า ลำดับไฟล์มีผล
- `udetV` และ `openUDet` อยู่ในไฟล์ `user/history.js` แต่ในไฟล์เดียวรวมถูกวางไว้กลางหมวดแอดมินตามลำดับเดิม
