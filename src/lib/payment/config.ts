import "server-only";
import { DEFAULT_ACCESS_LABEL } from "./messages";

// อ่านค่าตั้งค่าระบบชำระเงินจาก env (ฝั่ง server เท่านั้น)
// ห้าม hardcode คีย์/ความลับในโค้ด — ยกเว้นข้อมูลบัญชีรับโอนด้านล่าง ซึ่งเป็นข้อมูลสาธารณะที่ลูกค้าเห็นอยู่แล้ว (override ด้วย env ได้)

// บัญชีรับเงินค่าเริ่มต้น (คุณ Big อนุมัติ 2026-12-05): โอนเข้าเลขบัญชี + แนบสลิป แล้วตรวจด้วย SlipOK
export const DEFAULT_BANK = {
  code: "014", // รหัสธนาคารไทยพาณิชย์ (receivingBank ใน SlipOK)
  name: "ธนาคารไทยพาณิชย์",
  shortName: "SCB",
  accountName: "ชัชชัย ศรีคำลือ",
  accountNameEn: "CHATCHAI SRIKHAMLUR",
  accountNo: "423-008067-0",
};

const list = (v?: string) =>
  (v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export function paymentConfig() {
  return {
    // ไม่บังคับ: ว่าง = โหมดโอนเข้าเลขบัญชี (ค่าเริ่มต้น) | ตั้งค่า = โชว์ QR พร้อมเพย์เพิ่มเหนือการ์ดบัญชี
    promptpayId: (process.env.PROMPTPAY_ID ?? "").replace(/\D/g, ""),
    bank: {
      code: process.env.BANK_CODE || DEFAULT_BANK.code,
      name: process.env.BANK_NAME || DEFAULT_BANK.name,
      shortName: process.env.BANK_SHORT_NAME || DEFAULT_BANK.shortName,
      accountName: process.env.BANK_ACCOUNT_NAME || DEFAULT_BANK.accountName,
      accountNo: process.env.BANK_ACCOUNT_NO || DEFAULT_BANK.accountNo, // แสดงตามที่ใส่ (มีขีดได้)
    },
    slipok: {
      apiKey: process.env.SLIPOK_API_KEY ?? "",
      branchId: process.env.SLIPOK_BRANCH_ID ?? "",
      apiUrl: (process.env.SLIPOK_API_URL || "https://api.slipok.com/api/line/apikey").replace(/\/+$/, ""),
      // log=true ให้ SlipOK ตรวจสลิปซ้ำ/บัญชีผู้รับให้อีกชั้น (เราก็ตรวจซ้ำเองอยู่แล้ว)
      log: process.env.SLIPOK_LOG !== "0",
    },
    // ใช้เทียบกับ "ผู้รับ" ในสลิป — ค่าเริ่มต้น = บัญชีด้านบน
    receiver: {
      // ชื่อผู้รับที่ยอมรับ (เทียบแบบ prefix ไม่สนตัวพิมพ์/คำนำหน้า เช่น สลิปขึ้น "นาย ชัชชัย ศ", "MR. CHATCHAI S") คั่นด้วย ,
      names: list(process.env.RECEIVER_NAMES).length
        ? list(process.env.RECEIVER_NAMES)
        : [process.env.BANK_ACCOUNT_NAME || DEFAULT_BANK.accountName, DEFAULT_BANK.accountNameEn],
      // เลขบัญชีที่รับเงิน (ตัวเลขล้วน) คั่นด้วย , ถ้ามีหลายบัญชี
      accounts: (list(process.env.RECEIVER_ACCOUNT_NO).length
        ? list(process.env.RECEIVER_ACCOUNT_NO)
        : [process.env.BANK_ACCOUNT_NO || DEFAULT_BANK.accountNo]
      ).map((s) => s.replace(/\D/g, "")),
      // รหัสธนาคารผู้รับที่ยอมรับ (เทียบกับ receivingBank ถ้าสลิปมี)
      bankCodes: [process.env.BANK_CODE || DEFAULT_BANK.code],
    },
    qrTtlMinutes: Number(process.env.QR_TTL_MINUTES || 15),
    maxSlipAttempts: Number(process.env.SLIP_MAX_ATTEMPTS || 8),
    // ยอมรับสลิปที่โอนก่อนสร้างออเดอร์ได้ไม่เกินกี่นาที (กันเอาสลิปเก่ามาใช้)
    slipGraceMinutes: Number(process.env.SLIP_GRACE_MINUTES || 2),
    siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, ""),
    access: {
      url: process.env.PAID_ACCESS_URL ?? "",
      label: process.env.PAID_ACCESS_LABEL || DEFAULT_ACCESS_LABEL,
    },
    // แจ้งเตือนคุณ Big เมื่อมีคนจ่ายสำเร็จ — Telegram อย่างเดียว (ไม่มีอีเมลแจ้งเจ้าของ)
    telegram: {
      token: process.env.TELEGRAM_BOT_TOKEN ?? "",
      chatId: process.env.TELEGRAM_CHAT_ID ?? "",
      // เปลี่ยนได้เฉพาะตอนเทสต์ (mock) — ปกติ https://api.telegram.org
      apiUrl: (process.env.TELEGRAM_API_URL || "https://api.telegram.org").replace(/\/+$/, ""),
    },
  };
}

export type PaymentConfig = ReturnType<typeof paymentConfig>;

// ระบบพร้อมรับเงินหรือยัง — ถ้ายังไม่ครบ หน้า /checkout จะพาไปหน้า /member (โอน + แนบสลิปแบบเดิม) แทน
export function missingPaymentEnv(): string[] {
  const c = paymentConfig();
  const missing: string[] = [];
  if (!c.slipok.apiKey) missing.push("SLIPOK_API_KEY");
  if (!c.slipok.branchId) missing.push("SLIPOK_BRANCH_ID");
  // PROMPTPAY_ID ไม่บังคับแล้ว (โหมดโอนเข้าเลขบัญชี) — บัญชีรับเงินมีค่าเริ่มต้นเสมอ
  if (c.receiver.accounts.filter(Boolean).length === 0) missing.push("BANK_ACCOUNT_NO");
  // บังคับมี Telegram — ไม่งั้นคุณ Big จะไม่รู้ว่ามีคนจ่ายแล้ว (ช่องทางแจ้งเตือนเดียว)
  if (!c.telegram.token) missing.push("TELEGRAM_BOT_TOKEN");
  if (!c.telegram.chatId) missing.push("TELEGRAM_CHAT_ID");
  return missing;
}
