import { NextResponse } from "next/server";
import { missingPaymentEnv } from "@/lib/payment/config";
import { quoteCode } from "@/lib/payment/discount";

export const runtime = "nodejs";

// ตรวจโค้ดส่วนลดจากฟอร์ม /checkout — แสดงราคาให้ดูเท่านั้น ตอนสร้างออเดอร์ server ตรวจซ้ำเสมอ
export async function POST(request: Request) {
  if (missingPaymentEnv().length) {
    return NextResponse.json({ ok: false, message: "ระบบชำระเงินออนไลน์ยังไม่เปิดใช้งาน" }, { status: 503 });
  }
  let body: { code?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "invalid json" }, { status: 400 });
  }
  const q = await quoteCode(String(body.code ?? ""), request);
  if (!q.ok) return NextResponse.json({ ok: false, reason: q.reason, message: q.message }, { status: q.status });
  return NextResponse.json(q, { headers: { "Cache-Control": "no-store" } });
}
