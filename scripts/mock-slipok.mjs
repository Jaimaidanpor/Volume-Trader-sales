// Mock SlipOK API สำหรับทดสอบในเครื่องเท่านั้น (ไม่ต้องใช้คีย์จริง ไม่เสียโควตา)
//
//   node scripts/mock-slipok.mjs            → ฟังที่ http://localhost:4010
//   แล้วตั้ง SLIPOK_API_URL=http://localhost:4010/api/line/apikey ใน .env.local
//
// กำหนดผลลัพธ์ของ "การตรวจสลิปครั้งถัดไป" ด้วย:
//   curl -X POST localhost:4010/__scenario -d '{"type":"ok","transRef":"T1"}'
// type: ok | ok_wrong_amount | ok_wrong_receiver | ok_wrong_name | ok_wrong_bank | ok_old (minutesAgo) | ok_no_time | fake | no_qr | expired | dup | amount | receiver | bank_delay | quota
// ถ้าไม่ตั้ง จะตอบ "ok" พร้อม transRef สุ่ม

import http from "node:http";
import { randomUUID } from "node:crypto";

const PORT = Number(process.env.MOCK_SLIPOK_PORT || 4010);
const KEY = process.env.MOCK_SLIPOK_KEY || "test-key";
const queue = [];
const calls = [];
// mock Telegram Bot API (ตั้ง TELEGRAM_API_URL=http://localhost:<port> ตอนเทสต์)
const tg = { calls: [], fail: false };

// ผู้รับค่าเริ่มต้น = บัญชี SCB ของร้าน (423-008067-0) ในรูปแบบปิดบังแบบที่ SlipOK ส่งกลับ
const receiver = {
  displayName: process.env.MOCK_RECEIVER_NAME || "นาย ชัชชัย ศ",
  name: "MR. CHATCHAI S",
  proxy: { type: null, value: null },
  account: { type: "BANKAC", value: process.env.MOCK_RECEIVER_ACCOUNT || "xxx-x-x8067-x" },
};
const RECEIVING_BANK = process.env.MOCK_RECEIVING_BANK || "014"; // SCB

function slip({ amount, transRef, when = new Date(), recv = receiver, receivingBank = RECEIVING_BANK }) {
  const th = new Date(when.getTime() + 7 * 3600_000).toISOString();
  return {
    success: true,
    message: "✅",
    rqUID: randomUUID(),
    language: "TH",
    transRef: transRef || `MOCK${Date.now()}${Math.floor(Math.random() * 1e6)}`,
    sendingBank: "004",
    receivingBank,
    transDate: th.slice(0, 10).replace(/-/g, ""),
    transTime: th.slice(11, 19),
    sender: { displayName: "น.ส. ลูกค้า ท", name: "MISS CUSTOMER T", proxy: { type: null, value: null }, account: { type: "BANKAC", value: "xxx-x-x1111-x" } },
    receiver: recv,
    amount,
    paidLocalAmount: amount,
    paidLocalCurrency: "764",
    countryCode: "TH",
    transFeeAmount: 0,
    ref1: "",
    ref2: "",
    ref3: "",
    toMerchantId: "",
  };
}

function field(body, name) {
  const m = new RegExp(`name="${name}"\\r\\n\\r\\n([^\\r]*)`).exec(body);
  return m ? m[1] : undefined;
}

const send = (res, code, obj) => {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
};

http
  .createServer((req, res) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks);
      if (req.url === "/__scenario" && req.method === "POST") {
        queue.push(JSON.parse(raw.toString() || "{}"));
        return send(res, 200, { queued: queue.length });
      }
      if (req.url === "/__calls") return send(res, 200, calls);
      if (req.url === "/__telegram") return send(res, 200, tg.calls);
      if (req.url === "/__telegram_mode" && req.method === "POST") {
        tg.fail = !!JSON.parse(raw.toString() || "{}").fail;
        return send(res, 200, { fail: tg.fail });
      }
      if (req.url === "/__reset") {
        queue.length = 0;
        calls.length = 0;
        return send(res, 200, { ok: true });
      }
      const tgm = /^\/bot([^/]+)\/sendMessage$/.exec(req.url || "");
      if (tgm && req.method === "POST") {
        let body = {};
        try { body = JSON.parse(raw.toString() || "{}"); } catch {}
        tg.calls.push({ token: tgm[1], chat_id: body.chat_id, text: body.text, failed: tg.fail });
        if (tg.fail) return send(res, 500, { ok: false, description: "mock telegram failure" });
        return send(res, 200, { ok: true, result: { message_id: tg.calls.length } });
      }
      if (!req.url?.startsWith("/api/line/apikey/")) return send(res, 404, { message: "not found" });
      if (req.headers["x-authorization"] !== KEY) return send(res, 401, { code: 1002, message: "Authorization Header ไม่ถูกต้อง" });

      const body = raw.toString("latin1");
      const hasFile = /name="files"; filename=/.test(body);
      const amount = Number(field(body, "amount"));
      const log = field(body, "log");
      calls.push({ branch: req.url.split("/").pop(), hasFile, amount, log, bytes: raw.length });
      if (!hasFile) return send(res, 400, { code: 1000, message: "กรุณาใส่ข้อมูล QR Code ให้ครบใน field data, files หรือ url" });

      const s = queue.shift() || { type: "ok" };
      switch (s.type) {
        case "ok":
          return send(res, 200, { success: true, data: slip({ amount: s.amount ?? amount, transRef: s.transRef }) });
        case "ok_wrong_amount":
          return send(res, 200, { success: true, data: slip({ amount: s.amount ?? amount - 1, transRef: s.transRef }) });
        case "ok_wrong_receiver":
          return send(res, 200, {
            success: true,
            data: slip({ amount, transRef: s.transRef, recv: { displayName: "นาย คนอื่น ข", name: "MR. OTHER K", proxy: { type: null, value: null }, account: { type: "BANKAC", value: "xxx-x-x0000-x" } } }),
          });
        case "ok_wrong_name": // เลขบัญชี (ส่วนที่เห็น) ตรง แต่ชื่อผู้รับเป็นคนอื่น
          return send(res, 200, {
            success: true,
            data: slip({ amount, transRef: s.transRef, recv: { ...receiver, displayName: "นาย สมปอง ข", name: "MR. SOMPONG K" } }),
          });
        case "ok_wrong_bank": // ชื่อ/เลขที่เห็นตรง แต่โอนเข้าธนาคารอื่น (กสิกร 004)
          return send(res, 200, { success: true, data: slip({ amount, transRef: s.transRef, receivingBank: "004" }) });
        case "ok_old":
          return send(res, 200, { success: true, data: slip({ amount, transRef: s.transRef, when: new Date(Date.now() - (s.minutesAgo ? s.minutesAgo * 60_000 : 3 * 86400_000)) }) });
        case "ok_no_time": {
          const d = slip({ amount, transRef: s.transRef });
          delete d.transDate;
          delete d.transTime;
          return send(res, 200, { success: true, data: d });
        }
        case "fake":
          return send(res, 400, { code: 1008, message: "QR ดังกล่าวไม่ใช่ QR สำหรับตรวจสอบการชำระเงิน" });
        case "no_qr":
          return send(res, 400, { code: 1007, message: "รูปภาพไม่มี QR Code" });
        case "expired":
          return send(res, 400, { code: 1011, message: "QR Code หมดอายุ หรือ ไม่มีรายการอยู่จริง" });
        case "dup":
          return send(res, 400, { code: 1012, message: "สลิปซ้ำ สลิปนี้เคยส่งเข้ามาในระบบเมื่อ ...", data: slip({ amount, transRef: s.transRef }) });
        case "amount":
          return send(res, 400, { code: 1013, message: "ยอดที่ส่งมาไม่ตรงกับยอดสลิป", data: slip({ amount: s.amount ?? 59, transRef: s.transRef }) });
        case "receiver":
          return send(res, 400, { code: 1014, message: "บัญชีผู้รับไม่ตรงกับบัญชีหลักของร้าน", data: slip({ amount, transRef: s.transRef }) });
        case "bank_delay":
          return send(res, 400, { code: 1010, message: "เนื่องจากเป็นสลิปจากธนาคาร SCB กรุณารอการตรวจสอบสลิปหลังการโอนประมาณ 2 นาที" });
        case "quota":
          return send(res, 400, { code: 1004, message: "Package ของคุณหมดโควต้าแล้ว" });
        default:
          return send(res, 500, { message: "unknown scenario" });
      }
    });
  })
  .listen(PORT, () => console.log(`mock SlipOK listening on http://localhost:${PORT}`));
