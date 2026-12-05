import { NextResponse } from "next/server";
import { missingPaymentEnv } from "@/lib/payment/config";
import { ORDER_ID_RE } from "@/lib/payment/orderId";
import { getStore } from "@/lib/payment/store";
import { toPublicOrder } from "@/lib/payment/types";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  if (!ORDER_ID_RE.test(orderId)) return NextResponse.json({ error: "not found" }, { status: 404 });
  // ยังไม่ตั้ง env ระบบชำระเงิน (เช่น production ก่อนเปิด flag) → ตอบ 503 แทน 500
  if (missingPaymentEnv().length) return NextResponse.json({ error: "ระบบชำระเงินออนไลน์ยังไม่เปิดใช้งาน" }, { status: 503 });
  let order;
  try {
    order = await getStore().get(orderId);
  } catch (err) {
    console.error("get order failed", err);
    return NextResponse.json({ error: "ระบบขัดข้องชั่วคราว" }, { status: 503 });
  }
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ order: toPublicOrder(order) }, { headers: { "Cache-Control": "no-store" } });
}
