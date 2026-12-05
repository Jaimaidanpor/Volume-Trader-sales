import "server-only";
import { paymentConfig, missingPaymentEnv } from "./config";
import { getStore } from "./store";
import { checkSlipWithSlipOk, type SlipData } from "./slipok";
import { receiverMatches } from "./receiver";
import { buildCustomerEmail, buildOwnerPaidText, notifyTelegram } from "./notify";
import { grantFromOrder, toPublicOrder, type PublicOrder } from "./types";

export type VerifyFailCode =
  | "not_found"
  | "not_configured"
  | "too_many_attempts"
  | "bad_image"
  | "fake_slip"
  | "amount_mismatch"
  | "wrong_receiver"
  | "duplicate_slip"
  | "old_slip"
  | "retry_later"
  | "system_error";

export type VerifyResult =
  | { ok: true; order: PublicOrder; accessUrl: string; accessLabel: string }
  | { ok: false; code: VerifyFailCode; message: string; attemptsLeft?: number };

const baht = (n: number) => n.toLocaleString("th-TH", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

function slipTime(d: SlipData): Date | null {
  if (d.transTimestamp) {
    const t = new Date(d.transTimestamp);
    if (!isNaN(t.getTime())) return t;
  }
  if (d.transDate && /^\d{8}$/.test(d.transDate)) {
    const iso = `${d.transDate.slice(0, 4)}-${d.transDate.slice(4, 6)}-${d.transDate.slice(6, 8)}T${d.transTime || "00:00:00"}+07:00`;
    const t = new Date(iso);
    if (!isNaN(t.getTime())) return t;
  }
  return null;
}

function partyLabel(p?: SlipData["sender"]) {
  return [p?.displayName || p?.name, p?.account?.value || p?.proxy?.value].filter(Boolean).join(" ");
}

export async function verifySlip(orderId: string, slipDataUrl: string): Promise<VerifyResult> {
  const cfg = paymentConfig();
  if (missingPaymentEnv().length) {
    return { ok: false, code: "not_configured", message: "ระบบตรวจสลิปยังไม่พร้อมใช้งาน กรุณาติดต่อแอดมินทาง LINE ค่ะ" };
  }

  const store = getStore();
  const order = await store.get(orderId);
  if (!order) return { ok: false, code: "not_found", message: "ไม่พบออเดอร์นี้ค่ะ" };
  if (order.status === "paid") {
    return { ok: true, order: toPublicOrder(order), accessUrl: cfg.access.url, accessLabel: cfg.access.label };
  }
  if (order.attempts >= cfg.maxSlipAttempts) {
    return {
      ok: false,
      code: "too_many_attempts",
      message: "ส่งสลิปไม่ผ่านหลายครั้งเกินไป กรุณาติดต่อแอดมินทาง LINE เพื่อตรวจสอบให้ค่ะ",
      attemptsLeft: 0,
    };
  }

  const m = /^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/.exec(slipDataUrl);
  if (!m) return { ok: false, code: "bad_image", message: "ไฟล์สลิปไม่ถูกต้อง กรุณาแนบรูป JPG หรือ PNG ค่ะ" };
  const bytes = Buffer.from(m[2], "base64");
  if (bytes.length < 1000 || bytes.length > 4 * 1024 * 1024) {
    return { ok: false, code: "bad_image", message: "ขนาดรูปสลิปไม่ถูกต้อง กรุณาลองแคปหน้าจอสลิปใหม่ค่ะ" };
  }

  // ความผิดพลาดที่เกิดจากสลิป (นับครั้ง) vs. ระบบ/ธนาคารขัดข้อง (ไม่นับ)
  const fail = async (code: VerifyFailCode, message: string, countAttempt = true): Promise<VerifyResult> => {
    let attemptsLeft: number | undefined;
    if (countAttempt) {
      const updated = await store.incrementAttempts(order.id);
      attemptsLeft = Math.max(0, cfg.maxSlipAttempts - (updated?.attempts ?? order.attempts + 1));
    }
    return { ok: false, code, message, attemptsLeft };
  };

  const r = await checkSlipWithSlipOk(
    cfg.slipok,
    { bytes, mime: m[1] === "image/jpg" ? "image/jpeg" : m[1], filename: `${order.id}.jpg` },
    order.amount
  );

  if (r.kind === "network") {
    console.error("SlipOK network error", r.message);
    return fail("retry_later", "เชื่อมต่อระบบตรวจสลิปไม่ได้ชั่วคราว กรุณาลองใหม่อีกครั้งในอีกสักครู่ค่ะ", false);
  }

  if (r.kind === "error") {
    switch (r.code) {
      case 1012:
        return fail("duplicate_slip", "สลิปนี้เคยถูกใช้ยืนยันการชำระเงินไปแล้ว กรุณาใช้สลิปของรายการโอนครั้งนี้ค่ะ");
      case 1013:
        return fail(
          "amount_mismatch",
          `ยอดเงินในสลิป${r.data?.amount != null ? ` (฿${baht(r.data.amount)})` : ""} ไม่ตรงกับยอดที่ต้องชำระ (฿${baht(order.amount)}) ค่ะ`
        );
      case 1014:
        return fail("wrong_receiver", "บัญชีผู้รับในสลิปไม่ใช่บัญชีของเรา กรุณาโอนเข้าบัญชีที่แสดงบนหน้านี้เท่านั้นค่ะ");
      case 1005:
      case 1006:
        return fail("bad_image", "ระบบอ่านรูปนี้ไม่ได้ กรุณาแนบรูปสลิปที่ชัดเจน (JPG/PNG) ค่ะ");
      case 1007:
        return fail("fake_slip", "ไม่พบ QR Code บนสลิป กรุณาแนบสลิปตัวเต็มที่เห็น QR มุมสลิปชัดเจนค่ะ");
      case 1008:
        return fail("fake_slip", "รูปนี้ไม่ใช่สลิปโอนเงินที่ตรวจสอบได้ กรุณาแนบสลิปจากแอปธนาคารค่ะ");
      case 1011:
        return fail("fake_slip", "ไม่พบรายการโอนนี้ในระบบธนาคาร สลิปอาจไม่ถูกต้องหรือหมดอายุการตรวจสอบค่ะ");
      case 1009:
        return fail("retry_later", "ระบบธนาคารขัดข้องชั่วคราว กรุณาลองส่งสลิปอีกครั้งในอีก 15 นาทีค่ะ", false);
      case 1010:
        return fail("retry_later", `${r.message || "ธนาคารยังไม่อัปเดตรายการ"} — กรุณารอสักครู่แล้วส่งสลิปเดิมอีกครั้งค่ะ`, false);
      default:
        // 1000-1004: คีย์ผิด / แพ็กเกจหมด / โควตาเต็ม → ปัญหาฝั่งร้าน ไม่ใช่ลูกค้า
        console.error("SlipOK error", r.code, r.message);
        await notifyTelegram(cfg, `⚠️ SlipOK error ${r.code}: ${r.message} (ออเดอร์ ${order.id})`);
        return fail("system_error", "ระบบตรวจสลิปขัดข้อง กรุณาติดต่อแอดมินทาง LINE พร้อมแนบสลิปนี้ค่ะ", false);
    }
  }

  // ----- SlipOK ยืนยันว่าเป็นสลิปจริง → ตรวจซ้ำเองทุกเงื่อนไข -----
  const d = r.data;

  if (Math.abs(Number(d.amount) - order.amount) > 0.009) {
    return fail("amount_mismatch", `ยอดเงินในสลิป (฿${baht(Number(d.amount))}) ไม่ตรงกับยอดที่ต้องชำระ (฿${baht(order.amount)}) ค่ะ`);
  }

  const recv = receiverMatches(d.receiver, { ...cfg.receiver, promptpayId: cfg.promptpayId }, d.receivingBank);
  if (!recv.ok) {
    console.warn("receiver mismatch", order.id, recv.detail);
    return fail("wrong_receiver", "บัญชีผู้รับในสลิปไม่ใช่บัญชีของเรา กรุณาโอนเข้าบัญชีที่แสดงบนหน้านี้เท่านั้นค่ะ");
  }

  const t = slipTime(d);
  if (!t) {
    // ไม่มีเวลาโอนในสลิป = ยืนยันไม่ได้ว่าเป็นการโอนครั้งนี้ → ไม่ผ่าน (ให้แอดมินตรวจเอง)
    return fail("old_slip", "ระบบอ่านเวลาโอนในสลิปไม่ได้ กรุณาแนบสลิปตัวเต็มจากแอปธนาคาร หรือติดต่อแอดมินทาง LINE ค่ะ");
  }
  // สลิปต้องโอน "หลังสร้างออเดอร์" (เลขบัญชี/ยอดแสดงหลังสร้างออเดอร์) — เผื่อนาฬิกาธนาคาร/เซิร์ฟเวอร์คลาดกันได้ SLIP_GRACE_MINUTES
  const earliest = new Date(order.createdAt).getTime() - cfg.slipGraceMinutes * 60_000;
  if (t.getTime() < earliest) {
    return fail("old_slip", "สลิปนี้เป็นรายการโอนก่อนสร้างออเดอร์ กรุณาใช้สลิปของการโอนครั้งนี้ค่ะ");
  }

  const paidAt = new Date().toISOString();
  const draft = { ...order, status: "paid" as const, paidAt, transRef: d.transRef, slipSender: partyLabel(d.sender) };
  const email = buildCustomerEmail(draft, cfg);
  const paid = await store.markPaid({
    orderId: order.id,
    transRef: d.transRef,
    paidAt,
    slipSender: draft.slipSender,
    slip: slipDataUrl,
    // อีเมลถึงลูกค้าเท่านั้น — แจ้งเจ้าของทาง Telegram (ด้านล่าง) ไม่ส่งอีเมลแจ้งเจ้าของ
    notify: { customerSubject: email.subject, customerEmailHtml: email.html, customerEmailHtmlGranted: email.htmlGranted },
  });

  if (!paid.ok) {
    if (paid.reason === "duplicate_slip") {
      return fail("duplicate_slip", "สลิปนี้เคยถูกใช้ยืนยันการชำระเงินไปแล้ว กรุณาใช้สลิปของรายการโอนครั้งนี้ค่ะ");
    }
    if (paid.reason === "already_paid" && paid.order) {
      return { ok: true, order: toPublicOrder(paid.order), accessUrl: cfg.access.url, accessLabel: cfg.access.label };
    }
    return { ok: false, code: "not_found", message: "ไม่พบออเดอร์นี้ค่ะ" };
  }

  // แจ้งคุณ Big ทาง Telegram — notifyTelegram ไม่ throw; ถ้าส่งไม่ได้แค่ log ไว้ ลูกค้ายังได้ผล "ชำระสำเร็จ" ตามปกติ
  // ผลแชร์โฟลเดอร์คอร์ส — ไม่ว่าผลเป็นอะไร การจ่ายสำเร็จแล้ว (Apps Script ไม่ทำให้ markPaid ล้มเพราะแชร์ไม่ได้)
  const grant = paid.accessGrant ?? grantFromOrder(paid.order);
  const sent = await notifyTelegram(cfg, buildOwnerPaidText(paid.order, cfg, grant));
  if (!sent) console.error("owner telegram notify failed for paid order", order.id);
  return { ok: true, order: toPublicOrder(paid.order), accessUrl: cfg.access.url, accessLabel: cfg.access.label };
}
