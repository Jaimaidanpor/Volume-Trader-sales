# 💳 คู่มือเปิดระบบรับเงิน QR พร้อมเพย์ + ตรวจสลิปอัตโนมัติ (SlipOK)

Flow ของลูกค้า (เมื่อเปิด flag): ปุ่มสมัคร → `/checkout` (กรอก ชื่อ / อีเมล / เบอร์หรือ LINE ID) → `/pay/ORD-YYYYMMDD-XXXXX`
(QR พร้อมเพย์ที่ฝังยอดเงิน, นับถอยหลัง 15 นาที, ปุ่ม "ขอ QR ใหม่") → อัปโหลดสลิป → ระบบตรวจกับ SlipOK
→ ผ่าน: หน้า "ชำระเงินสำเร็จ" พร้อมปุ่มลิงก์เชิญ Discord (`PAID_ACCESS_URL`) + อีเมลลิงก์เดียวกันถึงลูกค้า
  + ข้อความว่า "ทีมงานจะเปิดสิทธิ์ดูวิดีโอให้ทาง Gmail ภายใน 24 ชม." (ทีมงานทำมือจาก Sheet ออเดอร์)
→ แจ้งคุณ Big ทาง **Telegram อย่างเดียว** (ถ้า Telegram ล่ม ลูกค้ายังได้ผลสำเร็จตามปกติ ระบบแค่ log ไว้ — เช็กได้ใน Sheet)

ช่องทางสำรอง: หน้า `/member` (โอนผ่านเลขบัญชีเอง + แนบสลิป ทีมงานตรวจเอง) ยังเปิดอยู่ หน้า /checkout และ /pay มีลิงก์
"สแกนไม่ได้? โอนผ่านบัญชีแล้วแนบสลิปแทน" ไปที่หน้านี้

เงินเข้าบัญชีพร้อมเพย์ของคุณ Big โดยตรง ไม่ผ่าน Payment Gateway

## สิ่งที่ระบบตรวจทุกสลิป (ฝั่ง server)
1. สลิปจริง — SlipOK ตรวจกับธนาคาร (ถ้าปลอม / ไม่มี QR / ไม่พบรายการ จะไม่ผ่าน)
2. ยอดตรงกับออเดอร์ — ส่ง `amount` ให้ SlipOK ตรวจ และระบบตรวจซ้ำเองอีกชั้น
3. ผู้รับเป็นบัญชีของคุณ Big — เทียบเลขบัญชี/พร้อมเพย์ที่ปิดบังบางส่วน + ชื่อผู้รับ กับ `RECEIVER_ACCOUNT_NO`, `PROMPTPAY_ID`, `RECEIVER_NAMES`
4. สลิปไม่ซ้ำ — เก็บ `transRef` ใน Google Sheet เอง (กันใช้สลิปเดียวกับหลายออเดอร์) + ให้ SlipOK ตรวจซ้ำด้วย `log=true`
5. สลิปต้องโอนหลังสร้างออเดอร์ (ยอมนาฬิกาคลาด `SLIP_GRACE_MINUTES` = 2 นาที, สลิปที่ไม่มีเวลาโอนไม่ผ่าน) และส่งสลิปไม่ผ่านได้ไม่เกิน 8 ครั้งต่อออเดอร์ (นับแบบ atomic ใน Apps Script)
6. ราคามาจาก `src/lib/pricing.ts` ที่เดียว (ค่าเดียวกับหน้าแรก/หน้า /member) — ยอดมาจาก server เท่านั้น

---

## ขั้นที่ 1 — สมัคร SlipOK
1. เข้า https://slipok.com สมัคร แล้วเพิ่ม LINE OA / สร้าง "สาขา" (branch)
2. เลือกแพ็กเกจตามจำนวนสลิปต่อเดือน (คิดเป็นจำนวนครั้งที่ตรวจ รวมครั้งที่ไม่ผ่านด้วย)
3. ในหน้าตั้งค่าสาขา ผูกบัญชีรับเงินหลัก (บัญชีเดียวกับพร้อมเพย์) — SlipOK จะตรวจบัญชีผู้รับให้อีกชั้น
4. คัดลอก **API Key** → `SLIPOK_API_KEY` และ **Branch ID** → `SLIPOK_BRANCH_ID`

## ขั้นที่ 2 — สร้าง Google Sheet เก็บออเดอร์ (แยกจาก Sheet สมาชิกเดิม)
1. สร้าง Google Sheet ใหม่ ชื่อ **"ออเดอร์ Volume Trader"**
2. Extensions → Apps Script → ลบโค้ดเดิม → วางโค้ดทั้งหมดจากไฟล์ `apps-script/orders.gs` → Save
3. Project Settings (⚙️) → Script properties → เพิ่ม
   - `SECRET` = รหัสลับยาว ๆ ที่สุ่มเอง (ค่าเดียวกับ `ORDERS_SCRIPT_SECRET`)
   - `FOLDER_ID` = (ไม่บังคับ) ไอดีโฟลเดอร์ Drive ที่จะเก็บสลิปของออเดอร์ที่จ่ายแล้ว
4. เลือกฟังก์ชัน `setup` → กด Run 1 ครั้ง → อนุญาตสิทธิ์ (Sheet / Drive / ส่งอีเมลถึงลูกค้า)
5. Deploy → New deployment → Web app → Execute as **Me**, Who has access **Anyone** → Deploy
6. คัดลอก Web app URL → `ORDERS_SCRIPT_URL`
   (แก้โค้ดทีหลังต้อง Deploy → Manage deployments → New version ทุกครั้ง เหมือนของ /member)

## ขั้นที่ 2.5 — สร้างบอท Telegram (แจ้งเตือนเมื่อมีคนจ่าย)
1. เปิดแอป Telegram ค้นหา **@BotFather** (มีเครื่องหมายยืนยันสีฟ้า) → กด Start
2. พิมพ์ `/newbot` → ตั้งชื่อบอท (เช่น `Volume Trader แจ้งเตือน`) → ตั้ง username ลงท้ายด้วย `bot` (เช่น `vt_orders_bot`)
3. BotFather จะส่ง **token** หน้าตาแบบ `123456789:AAH...` → ใส่เป็น `TELEGRAM_BOT_TOKEN` (เก็บเป็นความลับ ห้ามแชร์)
4. หา **chat id** ของคุณ Big:
   - กดเข้าไปคุยกับบอทที่เพิ่งสร้าง แล้วกด **Start** (หรือพิมพ์อะไรก็ได้ 1 ข้อความ) — บอทส่งหาเราได้ก็ต่อเมื่อเราทักก่อน
   - เปิดเบราว์เซอร์ไปที่ `https://api.telegram.org/bot<TOKEN>/getUpdates` (แทน `<TOKEN>` ด้วย token จริง)
   - หา `"chat":{"id":123456789,...}` → ตัวเลขนั้นคือ `TELEGRAM_CHAT_ID`
   - (ถ้าอยากให้แจ้งเข้ากลุ่ม: เพิ่มบอทเข้ากลุ่ม พิมพ์ข้อความในกลุ่ม 1 ครั้ง แล้วเปิด getUpdates อีกรอบ — chat id ของกลุ่มจะติดลบ เช่น `-1001234567890`)
5. ทดสอบ: เปิด `https://api.telegram.org/bot<TOKEN>/sendMessage?chat_id=<CHAT_ID>&text=ทดสอบ` ต้องมีข้อความเด้งใน Telegram

ข้อความแจ้งเตือนมี: เลขออเดอร์, ชื่อ, ยอด, เวลา, เบอร์/LINE ID, อีเมล, ชื่อผู้โอนจากสลิป, Ref และเตือนให้เปิดสิทธิ์ดูวิดีโอ
(ถ้า SlipOK มีปัญหาฝั่งร้าน เช่น โควตาหมด ก็จะแจ้งเตือนทาง Telegram เช่นกัน)

## ขั้นที่ 3 — ใส่ env ใน Vercel (Settings → Environment Variables)
ดูรายการทั้งหมดและคำอธิบายใน `.env.example` ค่าที่ต้องมีขั้นต่ำ:
`PROMPTPAY_ID`, `SLIPOK_API_KEY`, `SLIPOK_BRANCH_ID`, `RECEIVER_NAMES`, `RECEIVER_ACCOUNT_NO`,
`ORDERS_SCRIPT_URL`, `ORDERS_SCRIPT_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `NEXT_PUBLIC_SITE_URL`, `PAID_ACCESS_URL`

> แนะนำใส่ใน **Preview** ก่อน แล้วทดสอบโอนจริง 1 บาทด้วย `PAYMENT_TEST_AMOUNT=1` บน Preview URL
> (Production เมินค่านี้เสมอ — หน้า /checkout จะขึ้นแถบ "โหมดทดสอบ" ถ้าเปิดอยู่)

## ขั้นที่ 4 — เปิดใช้บนหน้าเว็บจริง
- ถ้ายังไม่ได้ใส่ค่าครบ หน้า `/checkout` จะขึ้นว่า "กำลังจะเปิด" + ปุ่มไปหน้า `/member` (ไม่มีอะไรพัง)
- ปุ่ม "สมัครเรียน" บนหน้าแรกยังไป `/member` จนกว่าจะตั้ง `NEXT_PUBLIC_CHECKOUT_ENABLED=true` แล้ว Redeploy
- ปิดกลับ: ลบค่า/เปลี่ยนเป็นค่าอื่น แล้ว Redeploy → ปุ่มกลับไป `/member` ทันที

---

## ทดสอบในเครื่อง (ไม่ใช้คีย์จริง)
```bash
npm run build
npm run test:payment   # unit (QR EMVCo ยอด+CRC, เทียบบัญชีผู้รับ) + integration ทุกเคสกับ mock SlipOK
                       # ใช้ไฟล์ออเดอร์ชั่วคราวใน /tmp ไม่แตะ .data/ ไม่ต่อ SlipOK/Sheet จริง
```
