// unit tests ระบบชำระเงิน — รันด้วย npm run test:payment (node --test + type stripping, ไม่ต้องลง test framework)
import { test } from "node:test";
import assert from "node:assert/strict";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { promptpayQrDataUrl } from "../src/lib/payment/qr.ts";
import { maskedDigitsMatch, nameMatches, receiverMatches } from "../src/lib/payment/receiver.ts";
import { PRICE_VALUE, FULL_PRICE_VALUE } from "../src/lib/pricing.ts";
import { normalizeThaiPhone } from "../src/lib/phone.ts";
import { applyDiscount, evaluateCodeRow, expiryEndOfDayBangkok, normalizeCode } from "../src/lib/discount.ts";

function parseTLV(s: string) {
  const out: Record<string, string> = {};
  let i = 0;
  while (i < s.length) {
    const id = s.slice(i, i + 2);
    const len = Number(s.slice(i + 2, i + 4));
    out[id] = s.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  return out;
}
function crc16(str: string) {
  let crc = 0xffff;
  for (const ch of Buffer.from(str, "utf8")) {
    crc ^= ch << 8;
    for (let k = 0; k < 8; k++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

test("ราคาแหล่งเดียว: 5,900 / 14,900", () => {
  assert.equal(PRICE_VALUE, 5900);
  assert.equal(FULL_PRICE_VALUE, 14900);
});

for (const [id, amount] of [["0812345678", PRICE_VALUE], ["1234567890123", PRICE_VALUE], ["0812345678", 1], ["0812345678", 1234.5]] as const) {
  test(`QR EMVCo: ${id} ยอด ${amount} — ถอดจากรูปได้ ยอดตรง CRC ถูก`, async () => {
    const { payload, dataUrl } = await promptpayQrDataUrl(id, amount);
    // ถอด QR จากรูปจริง (ไม่ใช่แค่ payload) ให้แน่ใจว่าสแกนได้
    const png = PNG.sync.read(Buffer.from(dataUrl.split(",")[1], "base64"));
    const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data;
    assert.equal(decoded, payload);

    const t = parseTLV(payload);
    assert.equal(t["00"], "01"); // payload format
    assert.equal(t["01"], "12"); // dynamic QR (มียอด)
    assert.equal(t["53"], "764"); // THB
    assert.equal(t["58"], "TH");
    assert.equal(t["54"], amount.toFixed(2)); // ยอดเงิน
    assert.equal(t["63"], crc16(payload.slice(0, -4))); // CRC16-CCITT
    const m = parseTLV(t["29"]);
    assert.equal(m["00"], "A000000677010111"); // PromptPay AID
    const target = (m["01"] || m["02"]).replace(/^0066/, "0");
    assert.equal(target, id);
  });
}

test("เลขบัญชีปิดบัง: ตรง/ไม่ตรง", () => {
  assert.equal(maskedDigitsMatch("xxx-x-x6789-x", "1234567890"), true);
  assert.equal(maskedDigitsMatch("xxx-x-x6789-x", "1234500000"), false);
  assert.equal(maskedDigitsMatch("xxx-x-x8003-x", "0281780034"), true);
  assert.equal(maskedDigitsMatch("xxx-x-x8003-x", "0281799934"), false);
  assert.equal(maskedDigitsMatch("xxx-xxx-5678", "0812345678"), true);
  assert.equal(maskedDigitsMatch("xxx-xxx-xxxx", "0812345678"), false); // เห็นตัวเลขน้อยกว่า 3 ตัว
});

test("ชื่อผู้รับ: ตัดคำนำหน้า เทียบแบบ prefix", () => {
  assert.equal(nameMatches("นาย ชัชชัย ศ", ["ชัชชัย ศรีคำลือ"]), true);
  assert.equal(nameMatches("MR. CHATCHAI S", ["CHATCHAI S"]), true);
  assert.equal(nameMatches("นาย คนอื่น ข", ["ชัชชัย ศรีคำลือ"]), false);
});

// บัญชีรับเงินจริงของโหมดโอนเข้าบัญชี: SCB 423-008067-0 ชัชชัย ศรีคำลือ / CHATCHAI SRIKHAMLUR
const SCB = { names: ["ชัชชัย ศรีคำลือ", "CHATCHAI SRIKHAMLUR"], accounts: ["4230080670"], promptpayId: "", bankCodes: ["014"] };

test("SCB: เลขบัญชีปิดบังแบบ SlipOK (xxx-x-x8067-x) ตรง", () => {
  assert.equal(maskedDigitsMatch("xxx-x-x8067-x", "4230080670"), true);
  assert.equal(maskedDigitsMatch("xxx-xxx067-0", "4230080670"), true);
  assert.equal(maskedDigitsMatch("xxx-x-x8068-x", "4230080670"), false);
});

test("SCB: ชื่อ partial ไทย/อังกฤษ ไม่สนตัวพิมพ์/คำนำหน้า", () => {
  for (const n of ["นาย ชัชชัย ศ", "ชัชชัย ศรีคำลือ", "MR. CHATCHAI S", "Mr Chatchai Srikhamlur", "chatchai sri"]) {
    assert.equal(nameMatches(n, SCB.names), true, n);
  }
  assert.equal(nameMatches("นาย ชัยวัฒน์ ก", SCB.names), false);
  assert.equal(nameMatches("MR. SOMPONG K", SCB.names), false);
});

test("SCB receiverMatches: ผ่านเมื่อบัญชี+ชื่อ+ธนาคารตรง", () => {
  const r = { displayName: "นาย ชัชชัย ศ", name: "MR. CHATCHAI S", account: { value: "xxx-x-x8067-x" } };
  assert.equal(receiverMatches(r, SCB, "014").ok, true);
  assert.equal(receiverMatches(r, SCB, undefined).ok, true); // สลิปไม่บอกธนาคาร → ไม่บังคับ
  assert.equal(receiverMatches({ account: { value: "xxx-x-x8067-x" } }, SCB, "014").ok, true); // ไม่มีชื่อแต่เลขตรง
  assert.equal(receiverMatches({ displayName: "นาย ชัชชัย ศ" }, SCB, "014").ok, true); // ไม่มีเลขแต่ชื่อตรง
});

test("SCB receiverMatches: ไม่ผ่านเมื่อบัญชี/ชื่อ/ธนาคารไม่ตรง", () => {
  const ok = { displayName: "นาย ชัชชัย ศ", name: "MR. CHATCHAI S", account: { value: "xxx-x-x8067-x" } };
  assert.equal(receiverMatches({ ...ok, account: { value: "xxx-x-x1111-x" } }, SCB, "014").ok, false); // เลขอื่น
  assert.equal(receiverMatches({ ...ok, displayName: "นาย สมปอง ข", name: "MR. SOMPONG K" }, SCB, "014").ok, false); // ชื่ออื่น
  assert.equal(receiverMatches(ok, SCB, "004").ok, false); // ธนาคารอื่น
  assert.equal(receiverMatches({}, SCB, "014").ok, false); // ไม่มีข้อมูลยืนยัน
  assert.equal(receiverMatches(undefined, SCB, "014").ok, false);
});

test("เบอร์โทรไทย: รับมือถือ 10 หลัก / เบอร์บ้าน 9 หลัก / +66 → normalize", () => {
  assert.equal(normalizeThaiPhone("0812345678"), "0812345678");
  assert.equal(normalizeThaiPhone("081-234-5678"), "0812345678");
  assert.equal(normalizeThaiPhone(" 09 1234 5678 "), "0912345678");
  assert.equal(normalizeThaiPhone("0612345678"), "0612345678");
  assert.equal(normalizeThaiPhone("+66812345678"), "0812345678");
  assert.equal(normalizeThaiPhone("+66 81 234 5678"), "0812345678");
  assert.equal(normalizeThaiPhone("66812345678"), "0812345678");
  assert.equal(normalizeThaiPhone("021234567"), "021234567");
  assert.equal(normalizeThaiPhone("+6621234567"), "021234567");
});

test("เบอร์โทรไทย: ไม่รับ LINE ID / หลักไม่ครบ / ขึ้นต้นผิด", () => {
  for (const bad of ["", "@lineid", "somchai", "081234567", "08123456789", "0712345678", "1812345678", "0112345678", "+1 555 123 4567", "08x2345678"]) {
    assert.equal(normalizeThaiPhone(bad), null, bad);
  }
});

test("โค้ดส่วนลด: คำนวณยอด percent/amount/price ปัดบาทเต็ม ต่ำสุด ฿1 ไม่เกินราคาเดิม", () => {
  assert.deepEqual(applyDiscount(5900, { type: "percent", value: 20 }), { final: 4720, discount: 1180 });
  assert.deepEqual(applyDiscount(5900, { type: "percent", value: 33 }), { final: 3953, discount: 1947 }); // 3953.0 ปัด
  assert.deepEqual(applyDiscount(5900, { type: "percent", value: 12.5 }), { final: 5163, discount: 737 }); // 5162.5 → 5163
  assert.deepEqual(applyDiscount(5900, { type: "amount", value: 1000 }), { final: 4900, discount: 1000 });
  assert.deepEqual(applyDiscount(5900, { type: "amount", value: 9999 }), { final: 1, discount: 5899 });
  assert.deepEqual(applyDiscount(5900, { type: "price", value: 10 }), { final: 10, discount: 5890 });
  assert.deepEqual(applyDiscount(5900, { type: "price", value: 9000 }), { final: 5900, discount: 0 });
  assert.deepEqual(applyDiscount(5900, { type: "percent", value: 100 }), { final: 1, discount: 5899 });
  assert.deepEqual(applyDiscount(1, { type: "price", value: 10 }), { final: 1, discount: 0 }); // PAYMENT_TEST_AMOUNT=1 มาก่อน
});

test("โค้ดส่วนลด: normalize ไม่สนตัวพิมพ์/ช่องว่าง + วันหมดอายุสิ้นวันเวลาไทย", () => {
  assert.equal(normalizeCode("  vip 20 "), "VIP20");
  const end = expiryEndOfDayBangkok("2026-12-31")!;
  assert.equal(end.toISOString(), "2026-12-31T16:59:59.999Z"); // 23:59:59.999 เวลาไทย
  assert.equal(expiryEndOfDayBangkok("31/12/2569")!.toISOString(), end.toISOString()); // พ.ศ.
  assert.equal(expiryEndOfDayBangkok(new Date("2026-12-30T17:00:00Z"))!.toISOString(), end.toISOString()); // เซลล์วันที่ (เที่ยงคืนไทย)
  const row = { code: "x", type: "percent", value: 10, expiresAt: "2026-12-31", active: true };
  assert.equal(evaluateCodeRow(row, new Date("2026-12-31T16:59:00Z")).ok, true); // 23:59 ไทยวันสุดท้าย ยังใช้ได้
  assert.deepEqual(evaluateCodeRow(row, new Date("2026-12-31T17:00:01Z")), { ok: false, reason: "expired" }); // 00:00 ไทยวันถัดไป
});

test("โค้ดส่วนลด: กติกา active / maxUses / ค่าผิดรูปแบบ", () => {
  const now = new Date("2026-06-01T00:00:00Z");
  assert.deepEqual(evaluateCodeRow({ code: "a", type: "percent", value: 10, active: false }, now), { ok: false, reason: "invalid" });
  assert.deepEqual(evaluateCodeRow({ code: "a", type: "percent", value: 10, active: "TRUE", maxUses: 2, used: 2 }, now), { ok: false, reason: "full" });
  assert.equal(evaluateCodeRow({ code: "a", type: "percent", value: 10, active: "TRUE", maxUses: 2, used: 1 }, now).ok, true);
  assert.equal(evaluateCodeRow({ code: "a", type: "amount", value: "1,000", active: true, maxUses: "", used: "" }, now).ok, true);
  for (const bad of [{ type: "free", value: 10 }, { type: "percent", value: 150 }, { type: "amount", value: 0 }, { type: "price", value: "abc" }, { type: "percent", value: 10, expiresAt: "พรุ่งนี้" }]) {
    assert.deepEqual(evaluateCodeRow({ code: "a", active: true, ...bad }, now), { ok: false, reason: "invalid" }, JSON.stringify(bad));
  }
});
