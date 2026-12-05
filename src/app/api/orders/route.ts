import { NextResponse } from "next/server";
import { getCourse } from "@/lib/course";
import { missingPaymentEnv, paymentConfig } from "@/lib/payment/config";
import { newOrderId } from "@/lib/payment/orderId";
import { getStore } from "@/lib/payment/store";
import { quoteCode } from "@/lib/payment/discount";
import { normalizeThaiPhone, PHONE_ERROR } from "@/lib/phone";
import type { Order } from "@/lib/payment/types";

export const runtime = "nodejs";

// สร้างออเดอร์ใหม่จากฟอร์ม /checkout — ยอดเงินมาจาก server เท่านั้น
export async function POST(request: Request) {
  if (missingPaymentEnv().length) {
    return NextResponse.json({ error: "ระบบชำระเงินออนไลน์ยังไม่เปิดใช้งาน" }, { status: 503 });
  }

  let body: { name?: string; email?: string; contact?: string; website?: string; code?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  // honeypot กันบอท
  if (body.website) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const name = (body.name ?? "").trim().slice(0, 100);
  const email = (body.email ?? "").trim().toLowerCase().slice(0, 120);
  // เบอร์โทรไทยเท่านั้น — เก็บค่าที่ normalize แล้ว (เช่น 0812345678) ใน field contact เดิม
  const contact = normalizeThaiPhone(String(body.contact ?? "").slice(0, 30)) ?? "";

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "กรุณากรอกชื่อ Facebook";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "รูปแบบอีเมลไม่ถูกต้อง";
  if (!contact) errors.contact = PHONE_ERROR;
  if (Object.keys(errors).length) return NextResponse.json({ error: "invalid", errors }, { status: 400 });

  // โค้ดส่วนลด: ตรวจซ้ำและคิดยอดเองเสมอ (ไม่รับยอดจากเบราว์เซอร์) — ยอดสุทธิล็อกในออเดอร์
  let discount: { code: string; original: number; final: number } | null = null;
  if (String(body.code ?? "").trim()) {
    const q = await quoteCode(String(body.code), request);
    if (!q.ok) return NextResponse.json({ error: q.message, errors: { code: q.message } }, { status: q.status === 503 ? 503 : q.status });
    if (q.discount > 0) discount = { code: q.code, original: q.original, final: q.final };
  }

  const course = getCourse();
  const cfg = paymentConfig();
  const now = new Date();
  const order: Order = {
    id: newOrderId(now),
    createdAt: now.toISOString(),
    courseId: course.id,
    courseName: course.name,
    amount: discount ? discount.final : course.price,
    ...(discount ? { discountCode: discount.code, originalAmount: discount.original } : {}),
    name,
    email,
    contact,
    status: "pending",
    qrExpiresAt: new Date(now.getTime() + cfg.qrTtlMinutes * 60_000).toISOString(),
    attempts: 0,
  };

  try {
    await getStore().create(order);
  } catch (err) {
    console.error("create order failed", err);
    return NextResponse.json({ error: "บันทึกออเดอร์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" }, { status: 502 });
  }
  return NextResponse.json({ orderId: order.id });
}
