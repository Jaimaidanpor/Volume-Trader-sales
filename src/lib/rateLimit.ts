// จำกัดจำนวนครั้งแบบง่ายในหน่วยความจำ (ต่อ instance ของ server) — ใช้กันเดาโค้ดส่วนลด
// บน Vercel แต่ละ instance นับแยกกัน จึงเป็นการชะลอ ไม่ใช่กำแพงเด็ดขาด (โค้ดควรยาวเดายาก)
const hits = new Map<string, number[]>();

export function clientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  return (xf ? xf.split(",")[0] : req.headers.get("x-real-ip") || "local").trim() || "local";
}

// คืน true = ยังไม่เกิน (และนับครั้งนี้แล้ว)
export function takeToken(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) {
    hits.set(key, arr);
    return false;
  }
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return true;
}
