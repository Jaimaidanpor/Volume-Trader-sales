import "server-only";
import { getCourse } from "@/lib/course";
import { applyDiscount, CODE_MESSAGES, normalizeCode } from "@/lib/discount";
import { clientIp, takeToken } from "@/lib/rateLimit";
import { getStore } from "./store";

// ตรวจโค้ดส่วนลด 10 ครั้ง / 10 นาที / IP (CODE_RATE_LIMIT เปลี่ยนได้ — ใช้ตอนทดสอบ)
const LIMIT = () => Number(process.env.CODE_RATE_LIMIT || 10);
const WINDOW_MS = 10 * 60_000;

export type Quote =
  | { ok: true; code: string; original: number; final: number; discount: number }
  | { ok: false; status: number; reason: "invalid" | "expired" | "full" | "unavailable" | "rate_limited"; message: string };

// คิดราคาหลังใช้โค้ด — ฝั่ง server เท่านั้น (ไม่เชื่อยอดจากเบราว์เซอร์)
// ราคาตั้งต้น = getCourse().price (ถ้าตั้ง PAYMENT_TEST_AMOUNT บน Preview จะเป็นยอดทดสอบ แล้วหักโค้ดต่อ = ได้ค่าที่น้อยกว่าเสมอ)
export async function quoteCode(rawCode: string, req: Request): Promise<Quote> {
  const code = normalizeCode(rawCode);
  if (!code) return { ok: false, status: 400, reason: "invalid", message: CODE_MESSAGES.invalid };
  if (!takeToken(`code:${clientIp(req)}`, LIMIT(), WINDOW_MS)) {
    return { ok: false, status: 429, reason: "rate_limited", message: CODE_MESSAGES.rate_limited };
  }
  let check;
  try {
    check = await getStore().validateCode(code);
  } catch (err) {
    console.error("validateCode unavailable", err);
    return { ok: false, status: 503, reason: "unavailable", message: CODE_MESSAGES.unavailable };
  }
  if (!check.ok) return { ok: false, status: 400, reason: check.reason, message: CODE_MESSAGES[check.reason] };
  const original = getCourse().price;
  const { final, discount } = applyDiscount(original, check);
  return { ok: true, code: check.code, original, final, discount };
}
