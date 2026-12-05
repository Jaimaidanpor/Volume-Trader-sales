import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { missingPaymentEnv, paymentConfig } from "@/lib/payment/config";
import { ORDER_ID_RE } from "@/lib/payment/orderId";
import { getStore } from "@/lib/payment/store";
import { toPublicOrder } from "@/lib/payment/types";
import { PaymentShell } from "@/components/payment/PaymentShell";
import PayClient from "./PayClient";

export const metadata: Metadata = {
  title: "โอนเงิน & แนบสลิป — Volume Trader",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PayPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  if (!ORDER_ID_RE.test(orderId)) notFound();
  // ยังไม่ตั้ง env ระบบชำระเงิน → ไม่มีออเดอร์ให้แสดง (กัน 500 จาก store)
  if (missingPaymentEnv().length) notFound();
  const order = await getStore().get(orderId);
  if (!order) notFound();

  const cfg = paymentConfig();
  const paid = order.status === "paid";

  return (
    <PaymentShell>
      <PayClient
        initialOrder={toPublicOrder(order)}
        accessUrl={paid ? cfg.access.url : ""}
        accessLabel={cfg.access.label}
        bank={{ name: cfg.bank.name, shortName: cfg.bank.shortName, accountName: cfg.bank.accountName, accountNo: cfg.bank.accountNo }}
        promptpayEnabled={!!cfg.promptpayId}
      />
    </PaymentShell>
  );
}
