// ตรวจว่า "บัญชีผู้รับ" ในสลิปเป็นของคุณ Big
// SlipOK ส่งเลขบัญชีแบบปิดบังบางส่วน (เช่น xxx-x-x8003-x) และชื่อแบบไม่เต็ม (เช่น นาย ชัชชัย ศ)
// จึงเทียบเฉพาะตัวเลขที่มองเห็น และเทียบชื่อแบบ prefix

import type { SlipParty } from "./slipok";

// เทียบเลขที่ปิดบัง กับเลขจริง — ตัวเลขที่มองเห็นต้องตรงทุกตัว และต้องเห็นอย่างน้อย 3 ตัว
export function maskedDigitsMatch(masked: string | null | undefined, expected: string): boolean {
  if (!masked || !expected) return false;
  const m = masked.replace(/[^0-9xX*]/g, "").toLowerCase().replace(/\*/g, "x");
  const e = expected.replace(/\D/g, "");
  if (!m || !e) return false;
  // จัดชิดขวา (เผื่อธนาคารแสดงความยาวต่างกัน / เบอร์โทรขึ้นต้น 66)
  let visible = 0;
  for (let i = 1; i <= Math.min(m.length, e.length); i++) {
    const mc = m[m.length - i];
    if (mc === "x") continue;
    if (mc !== e[e.length - i]) return false;
    visible++;
  }
  // ตัวเลขที่เกินความยาวเลขจริง ถือว่าไม่ตรง
  if (m.length > e.length && /\d/.test(m.slice(0, m.length - e.length))) return false;
  return visible >= 3;
}

const TITLES = /^(นาย|นางสาว|นาง|น\.ส\.|ด\.ช\.|ด\.ญ\.|mr\.?|mrs\.?|ms\.?|miss)\s*/i;

export function normalizeName(s: string): string {
  return s
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .replace(TITLES, "")
    .replace(/\./g, "")
    .trim();
}

export function nameMatches(slipName: string | undefined, accepted: string[]): boolean {
  if (!slipName) return false;
  const a = normalizeName(slipName);
  if (a.length < 3) return false;
  return accepted.some((raw) => {
    const b = normalizeName(raw);
    if (b.length < 3) return false;
    return a.startsWith(b) || b.startsWith(a);
  });
}

// กติกา (โหมดโอนเข้าบัญชี SCB):
// 1) ถ้าสลิปบอกธนาคารผู้รับ (receivingBank) ต้องอยู่ใน bankCodes (SCB = 014)
// 2) ถ้าสลิปมีเลขบัญชี/พร้อมเพย์ที่มองเห็น ≥ 3 หลัก ต้องตรงกับบัญชีที่ตั้งไว้ (เทียบเฉพาะหลักที่เห็น)
// 3) ถ้าสลิปมีชื่อผู้รับ ต้องตรงแบบ prefix (ไทย/อังกฤษ ไม่สนตัวพิมพ์/คำนำหน้า)
// 4) ต้องมีอย่างน้อย 1 อย่างที่ยืนยันได้ (เลขบัญชีตรง หรือชื่อตรง)
export function receiverMatches(
  receiver: SlipParty | undefined,
  cfg: { names: string[]; accounts: string[]; promptpayId: string; bankCodes?: string[] },
  receivingBank?: string | null
): { ok: boolean; detail: string } {
  if (!receiver) return { ok: false, detail: "สลิปไม่มีข้อมูลผู้รับ" };

  const bankCodes = (cfg.bankCodes ?? []).filter(Boolean);
  if (receivingBank && bankCodes.length > 0 && !bankCodes.includes(String(receivingBank).padStart(3, "0"))) {
    return { ok: false, detail: `ธนาคารผู้รับไม่ตรง (${receivingBank})` };
  }

  const acct = receiver.account?.value ?? "";
  const proxy = receiver.proxy?.value ?? "";
  const expectedNumbers = [...cfg.accounts, cfg.promptpayId].filter(Boolean);
  const numberHit = expectedNumbers.some((n) => maskedDigitsMatch(acct, n) || maskedDigitsMatch(proxy, n));
  const acctVisible = acct.replace(/\D/g, "").length >= 3 || proxy.replace(/\D/g, "").length >= 3;
  if (acctVisible && !numberHit) {
    return { ok: false, detail: `เลขบัญชีผู้รับไม่ตรง (${acct || proxy})` };
  }

  const slipNames = [receiver.displayName, receiver.name].filter((n): n is string => !!n && n.trim().length > 0);
  const nameHit = slipNames.some((n) => nameMatches(n, cfg.names));
  if (slipNames.length > 0 && !nameHit) {
    return { ok: false, detail: `ชื่อผู้รับไม่ตรง (${slipNames.join(" / ")})` };
  }

  if (numberHit || nameHit) return { ok: true, detail: [numberHit && "เลขบัญชีตรง", nameHit && "ชื่อผู้รับตรง"].filter(Boolean).join(" + ") };
  return { ok: false, detail: "สลิปไม่มีเลขบัญชีหรือชื่อผู้รับที่ยืนยันได้" };
}
