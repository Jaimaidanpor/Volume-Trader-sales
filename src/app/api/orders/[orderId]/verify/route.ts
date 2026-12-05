import { NextResponse } from "next/server";
import { ORDER_ID_RE } from "@/lib/payment/orderId";
import { verifySlip } from "@/lib/payment/verify";

export const runtime = "nodejs";
export const maxDuration = 30;

// ตรวจสลิปด้วย SlipOK (ฝั่ง server เท่านั้น)
export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  if (!ORDER_ID_RE.test(orderId)) return NextResponse.json({ ok: false, code: "not_found", message: "ไม่พบออเดอร์นี้ค่ะ" }, { status: 404 });

  let body: { slip?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: "bad_image", message: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  try {
    const result = await verifySlip(orderId, (body.slip ?? "").trim());
    const status = result.ok ? 200 : result.code === "not_found" ? 404 : result.code === "system_error" || result.code === "not_configured" ? 503 : 422;
    return NextResponse.json(result, { status });
  } catch (err) {
    console.error("verify failed", err);
    return NextResponse.json(
      { ok: false, code: "system_error", message: "ระบบขัดข้องชั่วคราว กรุณาลองใหม่ หรือติดต่อแอดมินทาง LINE ค่ะ" },
      { status: 503 }
    );
  }
}
