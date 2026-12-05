import { NextResponse } from "next/server";
import { missingPaymentEnv, paymentConfig } from "@/lib/payment/config";
import { ORDER_ID_RE } from "@/lib/payment/orderId";
import { promptpayQrDataUrl } from "@/lib/payment/qr";
import { getStore } from "@/lib/payment/store";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ orderId: string }> };

// GET  = ขอรูป QR ของออเดอร์ (ยอดเงินจากออเดอร์ใน server)
// POST = "ขอ QR ใหม่" → ต่ออายุอีก QR_TTL_MINUTES นาที
async function handle(orderId: string, renew: boolean) {
  if (!ORDER_ID_RE.test(orderId)) return NextResponse.json({ error: "not found" }, { status: 404 });
  const cfg = paymentConfig();
  if (!cfg.promptpayId || missingPaymentEnv().length) return NextResponse.json({ error: "ยังไม่ได้ตั้งค่าพร้อมเพย์" }, { status: 503 });

  const store = getStore();
  let order = await store.get(orderId);
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (order.status === "paid") return NextResponse.json({ error: "paid", status: "paid" }, { status: 409 });

  if (renew) {
    const qrExpiresAt = new Date(Date.now() + cfg.qrTtlMinutes * 60_000).toISOString();
    order = (await store.update(orderId, { qrExpiresAt })) ?? order;
  } else if (new Date(order.qrExpiresAt).getTime() <= Date.now()) {
    // หมดอายุแล้ว ไม่ส่งรูป QR ให้ — ต้องกด "ขอ QR ใหม่"
    return NextResponse.json({ expired: true, qrExpiresAt: order.qrExpiresAt }, { headers: { "Cache-Control": "no-store" } });
  }

  const { dataUrl } = await promptpayQrDataUrl(cfg.promptpayId, order.amount);
  return NextResponse.json(
    { qr: dataUrl, amount: order.amount, qrExpiresAt: order.qrExpiresAt },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function GET(_req: Request, { params }: Ctx) {
  return handle((await params).orderId, false);
}
export async function POST(_req: Request, { params }: Ctx) {
  return handle((await params).orderId, true);
}
