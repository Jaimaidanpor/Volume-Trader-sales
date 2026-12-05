import "server-only";
import type { PaymentConfig } from "./config";
import type { Order } from "./types";

const baht = (n: number) => n.toLocaleString("th-TH");

// ข้อความ/อีเมลหลังจ่ายสำเร็จ — ส่งจริงผ่าน Apps Script (MailApp ใช้ Gmail ของคุณ Big)
export function buildPaidMessages(order: Order, cfg: PaymentConfig) {
  const payUrl = `${cfg.siteUrl}/pay/${order.id}`;
  const access = cfg.access.url
    ? `<p style="margin:24px 0"><a href="${cfg.access.url}" style="background:#D9B565;color:#0A2418;padding:14px 28px;border-radius:999px;font-weight:bold;text-decoration:none">${cfg.access.label}</a></p>
       <p style="font-size:13px;color:#666">หรือคัดลอกลิงก์: ${cfg.access.url}</p>`
    : `<p>ทีมงานจะส่งสิทธิ์เข้าเรียนไปที่อีเมลนี้ภายใน 24 ชั่วโมงค่ะ</p>`;

  const customerEmailHtml = `
  <div style="font-family:Tahoma,sans-serif;max-width:560px;margin:auto;color:#14261C">
    <h2 style="color:#0A2418">ชำระเงินสำเร็จ 🎉</h2>
    <p>สวัสดีค่ะคุณ ${escapeHtml(order.name)} ขอบคุณที่สมัครคอร์ส <b>${escapeHtml(order.courseName)}</b></p>
    <p>เลขออเดอร์: <b>${order.id}</b><br/>ยอดชำระ: <b>฿${baht(order.amount)}</b></p>
    ${access}
    <p style="font-size:13px;color:#666">ดูสถานะออเดอร์ได้ที่ ${payUrl}</p>
  </div>`;

  const ownerText =
    `💰 ออเดอร์จ่ายสำเร็จ ${order.id}\n` +
    `คอร์ส: ${order.courseName}\nยอด: ฿${baht(order.amount)}\n` +
    `ชื่อ: ${order.name}\nอีเมล: ${order.email}\nติดต่อ: ${order.contact}\n` +
    `ผู้โอน: ${order.slipSender ?? "-"}\nRef: ${order.transRef ?? "-"}\n${payUrl}`;

  return {
    customerSubject: `ชำระเงินสำเร็จ — ${order.courseName} (${order.id})`,
    customerEmailHtml,
    ownerSubject: `💰 ออเดอร์ใหม่ ${order.id} ฿${baht(order.amount)} — ${order.name}`,
    ownerText,
  };
}

// แจ้งเตือนเพิ่มเติมทาง Telegram (ถ้าตั้งค่าไว้) — LINE Notify ปิดบริการไปแล้วตั้งแต่ 31 มี.ค. 2025
export async function notifyTelegram(cfg: PaymentConfig, text: string) {
  if (!cfg.telegram.token || !cfg.telegram.chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${cfg.telegram.token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: cfg.telegram.chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    console.error("telegram notify failed", err);
  }
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
