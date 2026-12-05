// ทดสอบ flow ชำระเงินผ่าน HTTP กับ mock SlipOK (ไม่ใช้คีย์จริง ไม่แตะ Sheet จริง)
// ปกติให้รันผ่าน: npm run test:payment  (scripts/run-payment-tests.mjs จะเปิด mock + next start ให้เอง)
import { readFileSync, existsSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import jsQR from "jsqr";
import { PNG } from "pngjs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const MOCK = process.env.MOCK_URL || "http://localhost:4010";
const OUTBOX = process.env.OUTBOX_FILE;
const EXPECT_PRICE = Number(process.env.EXPECT_PRICE || 5900);
// ว่าง = โหมดโอนเข้าเลขบัญชี (ค่าเริ่มต้น) — ข้ามเทสต์ QR ผ่าน HTTP (QR ยังมี unit test)
const EXPECT_PROMPTPAY = process.env.EXPECT_PROMPTPAY || "";
const EXPECT_ACCOUNT = process.env.EXPECT_ACCOUNT_NO || "423-008067-0";
const EXPECT_ACCESS = process.env.EXPECT_ACCESS_URL || "https://discord.gg/";
const results = [];
let failed = 0;

function record(name, pass, detail = "") {
  results.push({ case: name, result: pass ? `PASS ${detail}`.trim() : `FAIL ${detail}`.trim() });
  if (!pass) failed++;
  console.log(`${pass ? "✅" : "❌"} ${name} ${detail}`);
}

const j = async (method, url, body, headers = {}) => {
  const r = await fetch(BASE + url, { method, headers: { "Content-Type": "application/json", ...headers }, body: body ? JSON.stringify(body) : undefined });
  let json = null;
  try { json = await r.json(); } catch {}
  return { status: r.status, json };
};
const scenario = (s) => fetch(`${MOCK}/__scenario`, { method: "POST", body: JSON.stringify(s) });

// รูปสลิปปลอมสำหรับส่ง (mock ไม่ได้อ่านรูปจริง)
function fakeSlip() {
  const png = new PNG({ width: 120, height: 200 });
  for (let i = 0; i < png.data.length; i += 4) {
    png.data[i] = (i * 7) % 255; png.data[i + 1] = (i * 13) % 255; png.data[i + 2] = (i * 3) % 255; png.data[i + 3] = 255;
  }
  return "data:image/png;base64," + PNG.sync.write(png).toString("base64");
}
const SLIP = fakeSlip();

// ---- EMVCo helpers ----
function parseTLV(s) {
  const out = {};
  let i = 0;
  while (i < s.length) {
    const id = s.slice(i, i + 2), len = Number(s.slice(i + 2, i + 4));
    out[id] = s.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  return out;
}
function crc16(str) {
  let crc = 0xffff;
  for (const ch of Buffer.from(str, "utf8")) {
    crc ^= ch << 8;
    for (let k = 0; k < 8; k++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
export function decodeQrPng(buf) {
  const png = PNG.sync.read(buf);
  const code = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  return code?.data ?? null;
}
export function checkPromptPayPayload(payload, amount, promptpayId) {
  const t = parseTLV(payload);
  const merchant = parseTLV(t["29"] || "");
  const crcOk = crc16(payload.slice(0, -4)) === t["63"];
  const target = (merchant["01"] || merchant["02"] || "").replace(/^0066/, "0");
  return {
    ok: t["54"] === amount.toFixed(2) && t["53"] === "764" && t["58"] === "TH" && merchant["00"] === "A000000677010111" && target === promptpayId && crcOk && t["01"] === "12",
    amount: t["54"], target, crcOk, poi: t["01"],
  };
}

// จำลอง Script property COURSE_FOLDER_ID ของ Apps Script (FileStore อ่าน course-folder.json ข้างไฟล์ออเดอร์)
const COURSE_FOLDER_URL = "https://drive.google.com/drive/folders/TEST-COURSE-FOLDER";
const courseFolderFile = OUTBOX ? path.join(path.dirname(OUTBOX), "course-folder.json") : "";
const setCourseFolder = (on) => {
  if (!courseFolderFile) return;
  if (on) writeFileSync(courseFolderFile, JSON.stringify({ folderUrl: COURSE_FOLDER_URL }));
  else rmSync(courseFolderFile, { force: true });
};

async function newOrder(name = "สมชาย ใจดี", email = "somchai.test@gmail.com") {
  // +66 → ต้องถูกเก็บเป็น 0899999999 (ตรวจจากข้อความ Telegram)
  const r = await j("POST", "/api/orders", { name, email, contact: "+66 89-999-9999" });
  return r.json?.orderId;
}
async function verify(id) {
  return j("POST", `/api/orders/${id}/verify`, { slip: SLIP });
}

async function main() {
  await fetch(`${MOCK}/__reset`);
  setCourseFolder(true); // ออเดอร์ A: ตั้งโฟลเดอร์คอร์สไว้ → แชร์สำเร็จ (granted)

  // 1) validation
  const bad = await j("POST", "/api/orders", { name: "a", email: "bad", contact: "@lineid" });
  record("สร้างออเดอร์: ข้อมูลผิด → 400 + ข้อความไทย (กรุณากรอกชื่อ Facebook)", bad.status === 400 && !!bad.json?.errors?.email && bad.json?.errors?.name === "กรุณากรอกชื่อ Facebook" && bad.json?.errors?.contact === "กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง", JSON.stringify(bad.json?.errors));

  const shortPhone = await j("POST", "/api/orders", { name: "สมชาย ใจดี", email: "somchai.test@gmail.com", contact: "08123" });
  const landline = await j("POST", "/api/orders", { name: "สมชาย ใจดี", email: "somchai.test@gmail.com", contact: "02-123-4567" });
  record("เบอร์โทร: หลักไม่ครบ → 400 / เบอร์บ้าน 9 หลัก → สร้างได้", shortPhone.status === 400 && shortPhone.json?.errors?.contact === "กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง" && landline.status === 200 && !!landline.json?.orderId, `${shortPhone.status} ${landline.status}`);

  // 2) create
  const A = await newOrder();
  record("สร้างออเดอร์: ได้เลข ORD-YYYYMMDD-XXXXX", /^ORD-\d{8}-[A-Z0-9]{5}$/.test(A || ""), A);

  const pub = await j("GET", `/api/orders/${A}`);
  record(`ดูออเดอร์: ยอด ${EXPECT_PRICE} (จาก src/lib/pricing.ts) + ซ่อนอีเมล + ไม่หลุดเบอร์`, pub.json?.order?.amount === EXPECT_PRICE && pub.json.order.emailMasked.includes("***") && !JSON.stringify(pub.json).includes("0899999999"), pub.json?.order?.emailMasked);

  // 2.5) โหมดโอนเข้าบัญชี: /checkout เปิดรับเงินได้โดยไม่มี PROMPTPAY_ID + หน้า /pay แสดงบัญชี SCB + ยอด
  const coHtml = await (await fetch(`${BASE}/checkout`)).text();
  record(
    "/checkout เปิดรับเงินได้ (มีฟอร์ม ไม่ขึ้น 'กำลังจะเปิด')" + (EXPECT_PROMPTPAY ? "" : " โดยไม่ตั้ง PROMPTPAY_ID"),
    coHtml.includes('id="co-email"') && !coHtml.includes("กำลังจะเปิด") && coHtml.includes("Facebook</strong>") && !coHtml.includes("ชื่อ-นามสกุล")
  );
  const payHtml = await (await fetch(`${BASE}/pay/${A}`)).text();
  record(
    "/pay แสดงการ์ดบัญชี: ธนาคารไทยพาณิชย์ + ชื่อบัญชี + เลขบัญชี + ยอด + ปุ่มคัดลอกเลขบัญชี (ไม่มีปุ่มคัดลอกยอด)" + (EXPECT_PROMPTPAY ? "" : " (ไม่มี QR)"),
    payHtml.includes("ธนาคารไทยพาณิชย์") && payHtml.includes("ชัชชัย ศรีคำลือ") && payHtml.includes(EXPECT_ACCOUNT) &&
      payHtml.includes("5,900.00") && payHtml.includes("คัดลอกเลขบัญชี") && !payHtml.includes("คัดลอกยอด") &&
      (EXPECT_PROMPTPAY ? true : !payHtml.includes("THAI QR PAYMENT"))
  );

  // 3) QR decode (เฉพาะเมื่อตั้ง PROMPTPAY_ID)
  if (EXPECT_PROMPTPAY) {
  const qr = await j("GET", `/api/orders/${A}/qr`);
  const payload = decodeQrPng(Buffer.from(qr.json.qr.split(",")[1], "base64"));
  const chk = payload ? checkPromptPayPayload(payload, EXPECT_PRICE, EXPECT_PROMPTPAY) : { ok: false };
  record("QR: ถอดได้ยอด 5900.00 + พร้อมเพย์ถูกเบอร์ + CRC ถูก (EMVCo)", chk.ok, JSON.stringify({ payload, ...chk }));

  const exp1 = qr.json.qrExpiresAt;
  const mins = (new Date(exp1) - Date.now()) / 60000;
  record("QR: อายุ ~15 นาที", mins > 14 && mins <= 15.1, `${mins.toFixed(2)} นาที`);
  await new Promise((r) => setTimeout(r, 1100));
  const renew = await j("POST", `/api/orders/${A}/qr`);
  record("ขอ QR ใหม่: ต่ออายุ", new Date(renew.json.qrExpiresAt) > new Date(exp1), renew.json.qrExpiresAt);
  } else {
    const noQr = await j("GET", `/api/orders/${A}/qr`);
    record("ไม่ตั้ง PROMPTPAY_ID → API QR ไม่ออก QR (503)", noQr.status === 503);
  }

  // 4) failure cases on order A
  const cases = [
    ["สลิปปลอม (SlipOK 1008)", { type: "fake" }, "fake_slip"],
    ["รูปไม่มี QR (SlipOK 1007)", { type: "no_qr" }, "fake_slip"],
    ["ไม่พบรายการในธนาคาร (SlipOK 1011)", { type: "expired" }, "fake_slip"],
    ["ยอดไม่ตรง (SlipOK 1013)", { type: "amount", amount: 59 }, "amount_mismatch"],
    ["ยอดไม่ตรง (SlipOK ผ่าน แต่ยอด 5,899 — ตรวจเอง)", { type: "ok_wrong_amount" }, "amount_mismatch"],
    ["บัญชีผู้รับไม่ใช่ของร้าน — เลขบัญชี+ชื่ออื่น (ตรวจเอง)", { type: "ok_wrong_receiver" }, "wrong_receiver"],
    ["เลขบัญชีที่เห็นตรง แต่ชื่อผู้รับคนอื่น (ตรวจเอง)", { type: "ok_wrong_name" }, "wrong_receiver"],
    ["ชื่อ/เลขตรง แต่ธนาคารผู้รับไม่ใช่ SCB 014 (ตรวจเอง)", { type: "ok_wrong_bank" }, "wrong_receiver"],
    ["บัญชีผู้รับไม่ตรง (SlipOK 1014)", { type: "receiver" }, "wrong_receiver"],
    ["สลิปเก่าก่อนสร้างออเดอร์", { type: "ok_old" }, "old_slip"],
    ["สลิปโอนก่อนสร้างออเดอร์ 5 นาที (เกิน grace 2 นาที)", { type: "ok_old", minutesAgo: 5 }, "old_slip"],
    ["สลิปไม่มีเวลาโอน → ไม่ผ่าน", { type: "ok_no_time" }, "old_slip"],
    ["ธนาคารดีเลย์ (1010) → ไม่นับครั้ง", { type: "bank_delay" }, "retry_later"],
    ["โควตา SlipOK หมด (1004) → system_error", { type: "quota" }, "system_error"],
  ];
  // ใช้ออเดอร์ใหม่ทุกเคส เพื่อไม่ให้ชนลิมิตจำนวนครั้ง
  let F;
  for (const [name, s, code] of cases) {
    F = await newOrder("เคส ไม่ผ่าน");
    await fetch(`${MOCK}/__reset`);
    await scenario(s);
    const r = await verify(F);
    record(`ตรวจสลิป: ${name}`, r.json?.ok === false && r.json.code === code && /[ก-๙]/.test(r.json.message), `${r.status} ${r.json?.code} "${r.json?.message}" left=${r.json?.attemptsLeft}`);
  }
  const still = await j("GET", `/api/orders/${F}`);
  record("หลังสลิปไม่ผ่าน: ออเดอร์ยัง pending", still.json.order.status === "pending");

  // 5) pass
  await fetch(`${MOCK}/__reset`);
  await scenario({ type: "ok", transRef: "TREF-PASS-001" });
  const ok = await verify(A);
  record("ตรวจสลิป: ผ่าน → paid + ส่งลิงก์เข้าเรียน", ok.json?.ok === true && ok.json.order.status === "paid" && ok.json.accessUrl.startsWith(EXPECT_ACCESS), `${ok.status} ${ok.json?.order?.status} ${ok.json?.accessUrl}`);

  const tgMsgs = await (await fetch(`${MOCK}/__telegram`)).json();
  const tgA = tgMsgs.find((m) => (m.text || "").includes(A));
  record(
    "แจ้งเตือน Telegram (ภาษาไทย): เลขออเดอร์ + ชื่อ Facebook + ยอด + เวลา + เบอร์โทร (+66 แปลงเป็น 0 แล้ว) ไปที่ chat ที่ตั้งไว้",
    !!tgA && tgA.chat_id === "123456789" && tgA.token === "TEST-BOT-TOKEN" && tgA.text.includes("ชำระเงินสำเร็จ") && tgA.text.includes("ชื่อ Facebook: สมชาย ใจดี") &&
      tgA.text.includes("฿5,900") && tgA.text.includes("เวลา:") && tgA.text.includes("เบอร์โทร: 0899999999"),
    JSON.stringify(tgA?.text)
  );
  record("แจ้งเตือนเจ้าของ: ส่ง Telegram ครั้งเดียวต่อออเดอร์ที่จ่าย", tgMsgs.filter((m) => (m.text || "").includes(A)).length === 1);
  record(
    "แชร์โฟลเดอร์คอร์ส granted: ผลตรวจมี courseFolderUrl + Telegram '✅ เปิดให้อัตโนมัติแล้ว' (ไม่มีบรรทัดเตือนเปิดสิทธิ์เดิม)",
    ok.json?.order?.courseFolderUrl === COURSE_FOLDER_URL && !!tgA && tgA.text.includes("📂 สิทธิ์คอร์ส: ✅ เปิดให้อัตโนมัติแล้ว") && !tgA.text.includes("อย่าลืมเปิดสิทธิ์"),
    ok.json?.order?.courseFolderUrl
  );
  const paidHtmlA = await (await fetch(`${BASE}/pay/${A}`)).text();
  record(
    "หน้าสำเร็จ (granted): ปุ่ม 📂 เปิดโฟลเดอร์คอร์สเรียน + 'เปิดสิทธิ์ให้ ... แล้ว — Google จะส่งอีเมลแจ้งการแชร์' + ปุ่ม Discord ยังอยู่",
    paidHtmlA.includes("เปิดโฟลเดอร์คอร์สเรียน") && paidHtmlA.includes(COURSE_FOLDER_URL) && paidHtmlA.includes("Google จะส่งอีเมลแจ้งการแชร์") &&
      paidHtmlA.includes("เข้ากลุ่ม Discord ของคอร์ส") && !paidHtmlA.includes('data-testid="video-note"')
  );

  const calls = await (await fetch(`${MOCK}/__calls`)).json();
  const last = calls[calls.length - 1];
  record("SlipOK ถูกเรียกด้วย amount=5900 + ไฟล์ + log=true + branch", last.amount === EXPECT_PRICE && last.hasFile && last.log === "true" && last.branch === "99999", JSON.stringify(last));

  const again = await verify(A);
  record("ส่งซ้ำบนออเดอร์ที่จ่ายแล้ว → ตอบ paid (ไม่เรียก SlipOK ซ้ำ)", again.json?.ok === true && (await (await fetch(`${MOCK}/__calls`)).json()).length === calls.length);

  if (EXPECT_PROMPTPAY) {
    const qrPaid = await j("GET", `/api/orders/${A}/qr`);
    record("ออเดอร์จ่ายแล้ว → ไม่ออก QR (409)", qrPaid.status === 409);
  }

  // 6) duplicate slip on another order
  const B = await newOrder("สมหญิง ทดสอบ");
  await scenario({ type: "ok", transRef: "TREF-PASS-001" });
  const dup = await verify(B);
  record("สลิปซ้ำ (transRef เดิม ใช้กับออเดอร์ใหม่ — ตรวจจากฐานข้อมูลเราเอง)", dup.json?.ok === false && dup.json.code === "duplicate_slip", `${dup.json?.code} "${dup.json?.message}"`);
  await scenario({ type: "dup" });
  const dup2 = await verify(B);
  record("สลิปซ้ำ (SlipOK 1012)", dup2.json?.code === "duplicate_slip");

  // 6.5) Telegram ล่ม → ลูกค้ายังต้องได้ "ชำระสำเร็จ"
  await fetch(`${MOCK}/__telegram_mode`, { method: "POST", body: JSON.stringify({ fail: true }) });
  const D = await newOrder("เทเลแกรม ล่ม");
  await scenario({ type: "ok", transRef: "TREF-TG-DOWN" });
  const okD = await verify(D);
  const tgAfter = await (await fetch(`${MOCK}/__telegram`)).json();
  await fetch(`${MOCK}/__telegram_mode`, { method: "POST", body: JSON.stringify({ fail: false }) });
  record(
    "Telegram ส่งไม่ได้ (HTTP 500) → การยืนยันการจ่ายของลูกค้ายังสำเร็จ (paid)",
    okD.status === 200 && okD.json?.ok === true && okD.json.order.status === "paid" && tgAfter.some((m) => m.failed && (m.text || "").includes(D)),
    `${okD.status} ${okD.json?.order?.status}`
  );

  // 7) attempts limit
  const C = await newOrder("ลอง ครบจำนวน");
  let lastR;
  await fetch(`${MOCK}/__reset`);
  for (let i = 0; i < 9; i++) { await scenario({ type: "fake" }); lastR = await verify(C); }
  await fetch(`${MOCK}/__reset`);
  record("ส่งสลิปไม่ผ่านเกิน 8 ครั้ง → ล็อก ให้ติดต่อแอดมิน", lastR.json?.code === "too_many_attempts", lastR.json?.message);

  // 8) misc
  const nf = await j("GET", "/api/orders/ORD-20991231-ZZZZZ");
  const badId = await j("GET", "/api/orders/hello");
  record("ออเดอร์ไม่มีจริง / id ผิดรูป → 404", nf.status === 404 && badId.status === 404);
  const page404 = await fetch(`${BASE}/pay/ORD-20991231-ZZZZZ`);
  record("หน้า /pay ของออเดอร์ไม่มีจริง → 404", page404.status === 404);

  // 9) แชร์โฟลเดอร์คอร์ส failed / skipped — การจ่ายต้องสำเร็จทุกกรณี
  const grantCases = [
    ["failed (อีเมลไม่ใช่บัญชี Google)", true, "nogoogle@not-google.test", "TREF-GRANT-FAIL", "เปิดอัตโนมัติไม่สำเร็จ (Invalid argument"],
    ["skipped (ไม่ได้ตั้ง COURSE_FOLDER_ID)", false, "skip.test@gmail.com", "TREF-GRANT-SKIP", "เปิดอัตโนมัติไม่สำเร็จ (ยังไม่ได้ตั้ง COURSE_FOLDER_ID) ต้องเพิ่มเอง"],
  ];
  for (const [label, folderOn, email, tref, tgExpect] of grantCases) {
    setCourseFolder(folderOn);
    const id = await newOrder("ทดสอบ แชร์", email);
    await fetch(`${MOCK}/__reset`);
    await scenario({ type: "ok", transRef: tref });
    const v = await verify(id);
    const tg = (await (await fetch(`${MOCK}/__telegram`)).json()).find((m) => (m.text || "").includes(id));
    const html = await (await fetch(`${BASE}/pay/${id}`)).text();
    record(
      `แชร์โฟลเดอร์คอร์ส ${label}: จ่ายสำเร็จ + Telegram '⚠️ ... ต้องเพิ่มเอง' + หน้าสำเร็จใช้ข้อความเดิม (ไม่มีปุ่มโฟลเดอร์)`,
      v.json?.ok === true && v.json.order.status === "paid" && !v.json.order.courseFolderUrl &&
        !!tg && tg.text.includes("📂 สิทธิ์คอร์ส: ⚠️") && tg.text.includes(tgExpect) &&
        html.includes("ทีมงานจะเปิดสิทธิ์ดูวิดีโอ") && !html.includes("เปิดโฟลเดอร์คอร์สเรียน"),
      JSON.stringify(tg?.text?.split("\n").find((l) => l.includes("📂")))
    );
  }
  setCourseFolder(false);

  // 10) โค้ดส่วนลด — codes.json ข้างไฟล์ออเดอร์ = แท็บ Codes (FileStore จำลอง validateCode/นับ used แบบ Apps Script)
  const codesFile = path.join(path.dirname(OUTBOX), "codes.json");
  const readCodes = () => JSON.parse(readFileSync(codesFile, "utf8"));
  writeFileSync(codesFile, JSON.stringify([
    { code: "PCT20", type: "percent", value: 20, expiresAt: "", maxUses: "", used: 0, active: true },
    { code: "AMT1000", type: "amount", value: 1000, expiresAt: "", maxUses: "", used: 0, active: "TRUE" },
    { code: "P10", type: "price", value: 10, expiresAt: "", maxUses: 1, used: 0, active: true, note: "ทดสอบ" },
    { code: "OLDONE", type: "amount", value: 100, expiresAt: "2020-01-01", maxUses: "", used: 0, active: true },
    { code: "FULLX", type: "percent", value: 10, expiresAt: "", maxUses: 1, used: 1, active: true },
    { code: "OFFCODE", type: "percent", value: 50, expiresAt: "", maxUses: "", used: 0, active: false },
  ]));
  let ipN = 0;
  const ip = () => ({ "X-Forwarded-For": `10.1.0.${++ipN}` }); // กันชนลิมิตต่อ IP ระหว่างเทสต์
  const vc = (code, h = ip()) => j("POST", "/api/codes/validate", { code }, h);

  const vPct = await vc("  pct20 ");
  const vAmt = await vc("AMT1000");
  const vPrice = await vc("p10");
  record("โค้ด percent (ตัวพิมพ์เล็ก+ช่องว่าง) ลด 20% → ฿4,720", vPct.status === 200 && vPct.json.code === "PCT20" && vPct.json.original === EXPECT_PRICE && vPct.json.final === 4720 && vPct.json.discount === 1180, JSON.stringify(vPct.json));
  record("โค้ด amount ลด ฿1,000 → ฿4,900 / โค้ด price → ฿10", vAmt.json?.final === 4900 && vPrice.json?.final === 10 && vPrice.json.discount === 5890, `${vAmt.json?.final} ${vPrice.json?.final}`);
  const vOld = await vc("OLDONE"), vFull = await vc("FULLX"), vOff = await vc("OFFCODE"), vNope = await vc("NOPE123");
  record(
    "โค้ดหมดอายุ / เต็ม / ปิด → ข้อความไทย (ปิด = ข้อความเดียวกับโค้ดไม่มีจริง ไม่บอกว่ามีอยู่)",
    vOld.status === 400 && vOld.json.message.includes("หมดอายุ") && vFull.status === 400 && vFull.json.message.includes("ครบจำนวน") &&
      vOff.status === 400 && vOff.json.message === vNope.json.message && vOff.json.reason === "invalid",
    `${vOld.json?.message} | ${vFull.json?.message} | ${vOff.json?.message}`
  );

  // server ไม่เชื่อยอดจาก client
  const cheat = await j("POST", "/api/orders", { name: "ทดสอบ โค้ด", email: "code.test@gmail.com", contact: "0812345678", code: "pct20", amount: 1, final: 1, price: 1 }, ip());
  const cheatOrder = await j("GET", `/api/orders/${cheat.json?.orderId}`);
  record("สร้างออเดอร์ด้วยโค้ด: server คิดยอดเอง (ส่ง amount=1 มาก็ได้ ฿4,720) + เก็บโค้ด/ราคาเดิม", cheat.status === 200 && cheatOrder.json?.order?.amount === 4720 && cheatOrder.json.order.originalAmount === EXPECT_PRICE && cheatOrder.json.order.discountCode === "PCT20", JSON.stringify(cheatOrder.json?.order && { amount: cheatOrder.json.order.amount, originalAmount: cheatOrder.json.order.originalAmount }));
  const payHtmlCode = await (await fetch(`${BASE}/pay/${cheat.json?.orderId}`)).text();
  record("/pay ออเดอร์มีโค้ด: ยอดสุทธิ ฿4,720.00 + ราคาเดิมขีดฆ่า + 'ใช้โค้ด PCT20'", payHtmlCode.includes("4,720.00") && payHtmlCode.includes("amount-original") && payHtmlCode.includes("5,900.00") && payHtmlCode.includes("PCT20"));
  const badCode = await j("POST", "/api/orders", { name: "ทดสอบ โค้ด", email: "code.test@gmail.com", contact: "0812345678", code: "FULLX" }, ip());
  record("สร้างออเดอร์ด้วยโค้ดเต็ม → 400 errors.code (ไม่สร้างออเดอร์ราคาผิด)", badCode.status === 400 && badCode.json?.errors?.code?.includes("ครบจำนวน") && !badCode.json.orderId);

  // used นับตอนจ่าย ไม่ใช่ตอนสร้างออเดอร์ + โค้ดเต็มระหว่างโอน ยังยอมรับออเดอร์ที่ล็อกราคาแล้ว
  const oX = await j("POST", "/api/orders", { name: "ทดสอบ พีสิบ", email: "p10.x@gmail.com", contact: "0812345678", code: "P10" }, ip());
  const oY = await j("POST", "/api/orders", { name: "ทดสอบ พีสิบ", email: "p10.y@gmail.com", contact: "0812345678", code: "P10" }, ip());
  const usedAfterCreate = readCodes().find((c) => c.code === "P10").used;
  record("สร้างออเดอร์ด้วยโค้ด maxUses=1 สองออเดอร์: used ยังเป็น 0 (ไม่นับตอนสร้าง)", oX.status === 200 && oY.status === 200 && usedAfterCreate === 0, `used=${usedAfterCreate}`);
  await fetch(`${MOCK}/__reset`);
  await scenario({ type: "ok", transRef: "TREF-CODE-X" });
  const pX = await verify(oX.json.orderId);
  const usedAfterPay = readCodes().find((c) => c.code === "P10").used;
  const vAfter = await vc("P10");
  const tgX = (await (await fetch(`${MOCK}/__telegram`)).json()).find((m) => (m.text || "").includes(oX.json.orderId));
  const lastCall = (await (await fetch(`${MOCK}/__calls`)).json()).pop();
  record("จ่ายด้วยโค้ด price: SlipOK ตรวจยอด ฿10 → paid, used=1 แล้วโค้ดเต็ม", pX.json?.ok === true && lastCall.amount === 10 && usedAfterPay === 1 && vAfter.json?.reason === "full", `amount=${lastCall.amount} used=${usedAfterPay} ${vAfter.json?.reason}`);
  record("Telegram มี '🏷️ โค้ด: P10 (ลด ฿5,890) จากราคา ฿5,900'", !!tgX && tgX.text.includes("🏷️ โค้ด: P10 (ลด ฿5,890) จากราคา ฿5,900") && tgX.text.includes("ยอด: ฿10"), JSON.stringify(tgX?.text?.split("\n").find((l) => l.includes("🏷️"))));
  await fetch(`${MOCK}/__reset`);
  await scenario({ type: "ok", transRef: "TREF-CODE-Y" });
  const pY = await verify(oY.json.orderId);
  record("โค้ดเต็มระหว่างลูกค้ากำลังโอน: ออเดอร์ที่ล็อกราคาแล้วยังจ่ายสำเร็จ (used=2, log ไว้)", pY.json?.ok === true && readCodes().find((c) => c.code === "P10").used === 2);
  const mailsNow = existsSync(OUTBOX) ? readFileSync(OUTBOX, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : [];
  const codeMail = mailsNow.find((m) => m.orderId === oX.json.orderId);
  record("อีเมลลูกค้าแสดงส่วนลด (ใช้โค้ด P10 ลด ฿5,890 จากราคา ฿5,900)", !!codeMail && codeMail.sentHtml.includes("ใช้โค้ด <b>P10</b> ลด ฿5,890") && codeMail.sentHtml.includes("฿5,900"));

  // กันเดาโค้ด: 10 ครั้ง / 10 นาที / IP
  const sameIp = { "X-Forwarded-For": "10.9.9.9" };
  const codes11 = [];
  for (let i = 0; i < 11; i++) codes11.push((await vc(`GUESS${i}`, sameIp)).status);
  const viaOrder = await j("POST", "/api/orders", { name: "ทดสอบ เดา", email: "guess@gmail.com", contact: "0812345678", code: "GUESSX" }, sameIp);
  record("กันเดาโค้ด: IP เดิมครั้งที่ 11 → 429 (นับรวมการสร้างออเดอร์ด้วยโค้ด)", codes11.slice(0, 10).every((st) => st === 400) && codes11[10] === 429 && viaOrder.status === 429, codes11.join(","));

  // Apps Script เวอร์ชันเก่า (ไม่มี validateCode) — ช่องโค้ดแจ้งใช้ไม่ได้ชั่วคราว แต่ซื้อราคาปกติได้
  rmSync(codesFile, { force: true });
  const vUnavail = await vc("PCT20");
  const normal = await j("POST", "/api/orders", { name: "ทดสอบ ปกติ", email: "normal@gmail.com", contact: "0812345678" }, ip());
  const normalOrder = await j("GET", `/api/orders/${normal.json?.orderId}`);
  const withCode = await j("POST", "/api/orders", { name: "ทดสอบ ปกติ", email: "normal@gmail.com", contact: "0812345678", code: "PCT20" }, ip());
  record(
    "Apps Script เก่า: ตรวจโค้ด → 503 'ใช้ไม่ได้ชั่วคราว' แต่สร้างออเดอร์ราคาปกติได้ (ส่งโค้ดมา → ไม่สร้าง)",
    vUnavail.status === 503 && vUnavail.json.message.includes("ใช้ไม่ได้ชั่วคราว") && normal.status === 200 && normalOrder.json?.order?.amount === EXPECT_PRICE &&
      !normalOrder.json.order.discountCode && withCode.status === 503 && !withCode.json.orderId,
    `${vUnavail.status} ${normal.status} ${withCode.status}`
  );

  const outbox = OUTBOX;
  const mail = outbox && existsSync(outbox) ? readFileSync(outbox, "utf8").trim().split("\n").map((l) => JSON.parse(l)).find((m) => m.orderId === A) : null;
  record(
    "อีเมลลูกค้า: มีปุ่ม/ลิงก์เชิญ Discord + แจ้งเปิดสิทธิ์วิดีโอทาง Gmail; ไม่มีอีเมลแจ้งเจ้าของ",
    !!mail && mail.customerEmailHtml.includes(EXPECT_ACCESS) && mail.customerEmailHtml.includes("เข้ากลุ่ม Discord ของคอร์ส") &&
      mail.customerEmailHtml.includes("เปิดสิทธิ์ดูวิดีโอ") && !("ownerEmail" in mail) && !("ownerText" in mail),
    mail?.customerSubject
  );
  const mails = outbox && existsSync(outbox) ? readFileSync(outbox, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : [];
  const failMail = mails.find((m) => m.to === "nogoogle@not-google.test");
  record(
    "อีเมลลูกค้า: granted → ฉบับมีปุ่มโฟลเดอร์ (แทนลิงก์จริงแล้ว) / failed → ฉบับปกติ (ทีมงานเปิดสิทธิ์ให้)",
    !!mail && mail.sentHtml.includes(COURSE_FOLDER_URL) && mail.sentHtml.includes("เปิดโฟลเดอร์คอร์สเรียน") && !mail.sentHtml.includes("__COURSE_FOLDER_URL__") &&
      !!failMail && !failMail.sentHtml.includes("เปิดโฟลเดอร์คอร์สเรียน") && failMail.sentHtml.includes("ทีมงานจะเปิดสิทธิ์ดูวิดีโอ")
  );

  console.log(JSON.stringify({ A, B, C, failed, results }, null, 2));
  process.exit(failed ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
