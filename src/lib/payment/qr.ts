import "server-only";
import generatePayload from "promptpay-qr";
import QRCode from "qrcode";

// สร้าง QR พร้อมเพย์ตามมาตรฐาน EMVCo / Thai QR (ฝังยอดเงิน)
// ใช้ error correction ระดับ H เพื่อให้วางโลโก้ Thai QR Payment ทับตรงกลางได้โดยยังสแกนได้
export async function promptpayQrDataUrl(promptpayId: string, amount: number) {
  const payload = generatePayload(promptpayId, { amount });
  const dataUrl = await QRCode.toDataURL(payload, {
    errorCorrectionLevel: "H",
    margin: 1,
    width: 640,
    color: { dark: "#0B1F33", light: "#FFFFFF" },
  });
  return { payload, dataUrl };
}
