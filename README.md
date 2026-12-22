# AI-Backoffice — เดโมระบบ AI หลังบ้านสำหรับบริษัท

**เปิดดูเดโม:** https://mikedev115.github.io/AI-Backoffice/

เว็บเดโม 3 หน้าสาธิตแนวคิดระบบ AI หลังบ้านของบริษัทสมมุติ **ภูผาเฮลท์** (ชาสมุนไพรพร้อมดื่ม)

- `/knowledge` — คลังความรู้: ถาม–ตอบจากเอกสารในคลัง ค้นด้วยคะแนนคำจริง พร้อมแหล่งที่มา (ชื่อไฟล์ + หัวข้อ) เปิดดู/ดาวน์โหลดเอกสารได้ และรองรับ "ขอไฟล์…"
- `/agents` — ทีม Agent การตลาด: เลือกคู่แข่ง → 4 ขั้น (ศึกษาคู่แข่ง → คิดคอนเทนต์ → ภาพโพสต์ → คลิป + เสียงพากย์) → สรุปคู่แข่ง ไอเดียคอนเทนต์ ภาพโพสต์ และสตอรีบอร์ดคลิป 15 วินาที
- `/ads` — วิเคราะห์แอด Facebook: อ่าน CSV (ลากไฟล์หรือเลือกไฟล์) → KPI, กราฟแนวโน้มรายวัน, ตารางต่อแคมเปญ, ข้อสังเกตจากตัวเลขจริง

เว็บเดโมในโฟลเดอร์นี้สร้างด้วย Svelte 5 (runes) + TypeScript + Vite + Tailwind CSS — 3 หน้า ไม่มี backend/ฐานข้อมูล/ล็อกอิน ไม่เรียกอินเทอร์เน็ตตอนรัน และเก็บ state ไว้ในหน่วยความจำ ข้อมูลตัวอย่างทั้งหมดสมมุติ

### วิธีรัน

```bash
npm install
npm run dev      # ถ้าพอร์ต 5173 ถูกใช้อยู่: npm run dev -- --port 5180
npm run build
npm run preview
npm run test
npm run check
```

`/knowledge`, `/agents`, `/ads` เป็น deep link ของ SPA — dev server ต้องมี SPA fallback และบน static host ต้องตั้ง rewrite ทุกเส้นทางไป `index.html` (GitHub Pages ใช้ `404.html` ที่เป็นสำเนาของ `index.html` + build ด้วย `--base=/AI-Backoffice/` ตาม `.github/workflows/deploy.yml`)

### ข้อมูลตัวอย่าง (ทั้งหมดสมมุติ — บริษัท ภูผาเฮลท์)

- **คลังความรู้**: `src/lib/data/knowledge/` — ไฟล์ `.md` 8 ไฟล์ใน 3 หมวด (บุคลากร / ลูกค้า / สินค้า) + `index.ts`
- **ทีม Agent**: `src/lib/data/agents.ts` — คู่แข่ง 2 ราย (สวนดินดริ๊งค์, เฮิร์บไลฟ์ พลัส) + วัสดุคอนเทนต์ของ agent
- **แอด**: `src/lib/data/ads-sample.csv` — 28 แถว 2 แคมเปญ × 14 วัน (2026-12-01…14) 9 คอลัมน์ตามพรอมป์

### วิธีเปลี่ยน CSV

- ในหน้า `/ads` ลากไฟล์ CSV มาวาง หรือกด "เลือกไฟล์ CSV"
- ไฟล์ต้องมี 9 คอลัมน์: `date, campaign_name, ad_set_name, spend, impressions, reach, clicks, results, revenue`
- ไฟล์ผิดจะขึ้นข้อความภาษาไทยบอกคอลัมน์ที่ขาด/แถวที่ผิด และคงข้อมูลเดิมไว้
- หรือแก้ไฟล์ `src/lib/data/ads-sample.csv` แล้วโหลดใหม่
- ปุ่ม "ใช้ไฟล์ตัวอย่าง" คืนค่าเดิม

### สิ่งที่ยังไม่ได้ทำ / ข้อจำกัด

- ไม่มี backend / ฐานข้อมูล / ล็อกอิน (ตามพรอมป์)
- ไม่เรียก LLM · Facebook Ads API และไม่สร้างภาพ/วิดีโอจริง — ผลลัพธ์ agent ประกอบจากข้อมูลตัวอย่างแบบ deterministic
- ปุ่มเพิ่มเอกสารเข้าคลัง / ส่งเข้าตารางโพสต์ / เชื่อมต่อ Facebook Ads ต้องใช้ระบบหลังบ้าน → ขึ้นข้อความ `ฟีเจอร์นี้ต้องใช้ระบบหลังบ้าน — เดโมนี้ยังไม่เชื่อมต่อ`
- ไม่มีโหมดมืด ภาษาไทยอย่างเดียว

### การตัดสินใจที่จดไว้

- Router ทำเองด้วย History API (ไม่มีไลบรารี) — ไม่มี dependency ตอนรัน (`devDependencies` เท่านั้น), Tailwind v4
- สถาปัตยกรรมแบบ seam: UI (`src/lib/features/**`) ใช้แค่ `services` จาก `$lib/services` + types `$lib/contracts/**` + `$lib/format/th` + `$lib/components/**` ห้ามแตะ `data/` หรือ `core/`
- adapter (`*.demo.ts`) เป็นตัวเดียวที่แตะ `core/` + `data/`; ของจริงสลับเป็น `*.http.ts` แล้วแก้ import ที่ `src/lib/services/index.ts` จุดเดียว
- การค้นคลังความรู้ใช้คะแนนคำ (`Intl.Segmenter` + token scoring, `MIN_SCORE` 2)
- demo agent หน่วง ~700ms/ขั้น; คำนวณแอดจาก CSV จริงในเบราว์เซอร์
- motion: CSS transitions/keyframes อย่างเดียว (ไม่มีไลบรารี) — press scale, page rise, modal/toast transition, stagger การ์ด, เคารพ `prefers-reduced-motion`
