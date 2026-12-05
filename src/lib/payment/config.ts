import "server-only";
import { DEFAULT_ACCESS_LABEL } from "./messages";

// อ่านค่าตั้งค่าระบบชำระเงินจาก env (ฝั่ง server เท่านั้น)
// ห้าม hardcode เลขพร้อมเพย์ / คีย์ / ชื่อบัญชี ไว้ในโค้ด

const list = (v?: string) =>
  (v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export function paymentConfig() {
  return {
    promptpayId: (process.env.PROMPTPAY_ID ?? "").replace(/\D/g, ""),
    slipok: {
      apiKey: process.env.SLIPOK_API_KEY ?? "",
      branchId: process.env.SLIPOK_BRANCH_ID ?? "",
      apiUrl: (process.env.SLIPOK_API_URL || "https://api.slipok.com/api/line/apikey").replace(/\/+$/, ""),
      // log=true ให้ SlipOK ตรวจสลิปซ้ำ/บัญชีผู้รับให้อีกชั้น (เราก็ตรวจซ้ำเองอยู่แล้ว)
      log: process.env.SLIPOK_LOG !== "0",
    },
    receiver: {
      // ชื่อผู้รับที่ยอมรับ (บางส่วนก็ได้ เช่น "ชัชชัย ศ", "CHATCHAI S") คั่นด้วย ,
      names: list(process.env.RECEIVER_NAMES),
      // เลขบัญชีธนาคารที่รับเงิน (ตัวเลขล้วน) คั่นด้วย , ถ้ามีหลายบัญชี
      accounts: list(process.env.RECEIVER_ACCOUNT_NO).map((s) => s.replace(/\D/g, "")),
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
  if (!c.promptpayId) missing.push("PROMPTPAY_ID");
  if (!c.slipok.apiKey) missing.push("SLIPOK_API_KEY");
  if (!c.slipok.branchId) missing.push("SLIPOK_BRANCH_ID");
  if (c.receiver.names.length === 0 && c.receiver.accounts.length === 0)
    missing.push("RECEIVER_NAMES หรือ RECEIVER_ACCOUNT_NO");
  // บังคับมี Telegram — ไม่งั้นคุณ Big จะไม่รู้ว่ามีคนจ่ายแล้ว (ช่องทางแจ้งเตือนเดียว)
  if (!c.telegram.token) missing.push("TELEGRAM_BOT_TOKEN");
  if (!c.telegram.chatId) missing.push("TELEGRAM_CHAT_ID");
  return missing;
}
