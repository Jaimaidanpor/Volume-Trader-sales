// unit tests ระบบชำระเงิน — รันด้วย npm run test:payment (node --test + type stripping, ไม่ต้องลง test framework)
import { test } from "node:test";
import assert from "node:assert/strict";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { promptpayQrDataUrl } from "../src/lib/payment/qr.ts";
import { maskedDigitsMatch, nameMatches, receiverMatches } from "../src/lib/payment/receiver.ts";
import { PRICE_VALUE, FULL_PRICE_VALUE } from "../src/lib/pricing.ts";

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

test("receiverMatches: เลขบัญชีไม่ตรงต้องไม่ผ่านแม้ชื่อคล้าย", () => {
  const cfg = { names: ["ชัชชัย ศรีคำลือ"], accounts: ["0281780034"], promptpayId: "0812345678" };
  assert.equal(receiverMatches({ displayName: "นาย ชัชชัย ศ", account: { value: "xxx-x-x8003-x" } }, cfg).ok, true);
  assert.equal(receiverMatches({ displayName: "นาย ชัชชัย ศ", account: { value: "xxx-x-x1111-x" } }, cfg).ok, false);
  assert.equal(receiverMatches({ displayName: "นาย ใครก็ได้", proxy: { value: "xxx-xxx-5678" } }, cfg).ok, true);
  assert.equal(receiverMatches(undefined, cfg).ok, false);
});
