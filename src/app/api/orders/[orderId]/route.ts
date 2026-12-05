import { NextResponse } from "next/server";
import { ORDER_ID_RE } from "@/lib/payment/orderId";
import { getStore } from "@/lib/payment/store";
import { toPublicOrder } from "@/lib/payment/types";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  if (!ORDER_ID_RE.test(orderId)) return NextResponse.json({ error: "not found" }, { status: 404 });
  const order = await getStore().get(orderId);
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ order: toPublicOrder(order) }, { headers: { "Cache-Control": "no-store" } });
}
