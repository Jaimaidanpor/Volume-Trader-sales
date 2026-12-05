// โค้ดส่วนลด — กติกาเดียวกับ apps-script/orders.gs (validateCode_) — แก้ที่หนึ่งต้องแก้อีกที่ให้ตรงกัน
// ไฟล์นี้ไม่มี import ใด ๆ เพื่อให้ใช้ได้ทั้ง server, FileStore (ทดสอบในเครื่อง) และ unit test
//
// แท็บ "Codes" ใน Sheet: code | type | value | expiresAt | maxUses | used | active | note
//   type = "percent" (ลด %), "amount" (ลดเป็นบาท), "price" (ยอดสุทธิเท่ากับค่านี้ — ใช้ทำโค้ดทดสอบ)
//   expiresAt ว่าง = ไม่หมดอายุ (หมดเมื่อสิ้นวันนั้นเวลาไทย) · maxUses ว่าง = ไม่จำกัด · active ต้องเป็น TRUE

export type DiscountType = "percent" | "amount" | "price";
export type DiscountCode = { code: string; type: DiscountType; value: number };
export type CodeRejectReason = "invalid" | "expired" | "full";
export type CodeCheck = ({ ok: true } & DiscountCode) | { ok: false; reason: CodeRejectReason };

export type CodeRow = {
  code?: unknown;
  type?: unknown;
  value?: unknown;
  expiresAt?: unknown;
  maxUses?: unknown;
  used?: unknown;
  active?: unknown;
};

export const CODE_MESSAGES: Record<CodeRejectReason | "unavailable" | "rate_limited", string> = {
  // ไม่บอกว่าโค้ดมีอยู่แต่ถูกปิด — รวมเป็น "ใช้ไม่ได้"
  invalid: "โค้ดนี้ใช้ไม่ได้ กรุณาตรวจตัวสะกดอีกครั้งค่ะ",
  expired: "โค้ดนี้หมดอายุแล้วค่ะ",
  full: "โค้ดนี้ถูกใช้ครบจำนวนแล้วค่ะ",
  unavailable: "ระบบโค้ดส่วนลดใช้ไม่ได้ชั่วคราว — ซื้อในราคาปกติได้เลยค่ะ",
  rate_limited: "ลองใส่โค้ดหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่ค่ะ",
};

// ไม่สนตัวพิมพ์เล็กใหญ่ ตัดช่องว่างทั้งหมด
export function normalizeCode(raw: unknown): string {
  return String(raw ?? "").replace(/\s+/g, "").toUpperCase().slice(0, 40);
}

function truthy(v: unknown): boolean {
  if (v === true) return true;
  return ["TRUE", "YES", "Y", "1", "ใช่", "เปิด"].includes(String(v ?? "").trim().toUpperCase());
}

function num(v: unknown): number | null {
  if (v === null || v === undefined || String(v).trim() === "") return null;
  const n = Number(String(v).replace(/[,฿\s%]/g, ""));
  return Number.isFinite(n) ? n : null;
}

// วันหมดอายุ → เวลาสิ้นวันนั้นตามเวลาไทย (UTC+7) — รับ Date, "2026-12-31", "31/12/2026", "31/12/2569" (พ.ศ.)
export function expiryEndOfDayBangkok(v: unknown): Date | null {
  if (v === null || v === undefined || String(v).trim() === "") return null;
  let y: number, m: number, d: number;
  if (v instanceof Date) {
    if (isNaN(v.getTime())) return null;
    // วันที่จาก Sheet (เขตเวลาไทย) — อ่านเป็นวันที่ตามเวลาไทย
    const bkk = new Date(v.getTime() + 7 * 3600_000);
    y = bkk.getUTCFullYear();
    m = bkk.getUTCMonth() + 1;
    d = bkk.getUTCDate();
  } else {
    const s = String(v).trim();
    let mt = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (mt) [y, m, d] = [Number(mt[1]), Number(mt[2]), Number(mt[3])];
    else if ((mt = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) [d, m, y] = [Number(mt[1]), Number(mt[2]), Number(mt[3])];
    else return null;
  }
  if (y > 2400) y -= 543; // พ.ศ. → ค.ศ.
  if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null;
  // 23:59:59.999 เวลาไทย = 16:59:59.999 UTC ของวันเดียวกัน
  return new Date(Date.UTC(y, m - 1, d, 23, 59, 59, 999) - 7 * 3600_000);
}

// ตรวจแถวโค้ดตามกติกา (ไม่สนเรื่องหาแถว) — ค่าผิดรูปแบบ = invalid
export function evaluateCodeRow(row: CodeRow, now: Date = new Date()): CodeCheck {
  const code = normalizeCode(row.code);
  const type = String(row.type ?? "").trim().toLowerCase();
  const value = num(row.value);
  if (!code || !truthy(row.active)) return { ok: false, reason: "invalid" };
  if (type !== "percent" && type !== "amount" && type !== "price") return { ok: false, reason: "invalid" };
  if (value === null || value <= 0 || (type === "percent" && value > 100)) return { ok: false, reason: "invalid" };
  const hasExpiry = row.expiresAt !== null && row.expiresAt !== undefined && String(row.expiresAt).trim() !== "";
  const exp = expiryEndOfDayBangkok(row.expiresAt);
  if (hasExpiry && !exp) return { ok: false, reason: "invalid" };
  if (exp && now.getTime() > exp.getTime()) return { ok: false, reason: "expired" };
  const max = num(row.maxUses);
  const used = num(row.used) ?? 0;
  if (max !== null && used >= max) return { ok: false, reason: "full" };
  return { ok: true, code, type, value };
}

// คำนวณยอดสุทธิ: ปัดเป็นบาทเต็ม ต่ำสุด 1 บาท ไม่เกินราคาเดิม
export function applyDiscount(base: number, c: Pick<DiscountCode, "type" | "value">): { final: number; discount: number } {
  let final = base;
  if (c.type === "percent") final = base * (1 - c.value / 100);
  else if (c.type === "amount") final = base - c.value;
  else if (c.type === "price") final = c.value;
  final = Math.min(base, Math.max(1, Math.round(final)));
  return { final, discount: base - final };
}
