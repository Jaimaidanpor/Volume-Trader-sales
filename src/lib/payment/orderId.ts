import { randomInt } from "crypto";

// ไม่ใช้ตัวที่สับสนง่าย (0/O, 1/I/L)
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export const ORDER_ID_RE = /^ORD-\d{8}-[2-9A-HJKMNP-Z]{5}$/;

// ORD-YYYYMMDD-XXXXX (วันที่ตามเวลาไทย)
export function newOrderId(now = new Date()): string {
  const th = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const ymd = th.toISOString().slice(0, 10).replace(/-/g, "");
  let rand = "";
  for (let i = 0; i < 5; i++) rand += ALPHABET[randomInt(ALPHABET.length)];
  return `ORD-${ymd}-${rand}`;
}
