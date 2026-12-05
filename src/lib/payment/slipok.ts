import "server-only";
import type { PaymentConfig } from "./config";

// เรียก SlipOK API ตรวจสลิป (ฝั่ง server เท่านั้น — คีย์ไม่ออกไปถึงเบราว์เซอร์)
// Docs: https://slipok.com/api-documentation/check-slip/

export type SlipParty = {
  displayName?: string;
  name?: string;
  proxy?: { type?: string | null; value?: string | null };
  account?: { type?: string | null; value?: string | null };
};

export type SlipData = {
  success?: boolean;
  message?: string;
  transRef: string;
  transDate?: string; // yyyyMMdd
  transTime?: string; // HH:mm:ss
  transTimestamp?: string;
  sendingBank?: string;
  receivingBank?: string;
  amount: number;
  sender?: SlipParty;
  receiver?: SlipParty;
};

export type SlipOkResult =
  | { kind: "ok"; data: SlipData }
  | { kind: "error"; code: number; message: string; data?: SlipData }
  | { kind: "network"; message: string };

export async function checkSlipWithSlipOk(
  cfg: PaymentConfig["slipok"],
  image: { bytes: Buffer; mime: string; filename: string },
  amount: number
): Promise<SlipOkResult> {
  const form = new FormData();
  form.append("files", new Blob([new Uint8Array(image.bytes)], { type: image.mime }), image.filename);
  form.append("amount", String(amount));
  if (cfg.log) form.append("log", "true");

  let res: Response;
  try {
    res = await fetch(`${cfg.apiUrl}/${encodeURIComponent(cfg.branchId)}`, {
      method: "POST",
      headers: { "x-authorization": cfg.apiKey },
      body: form,
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
  } catch (err) {
    return { kind: "network", message: String(err) };
  }

  let json: { success?: boolean; data?: SlipData; code?: number; message?: string };
  try {
    json = await res.json();
  } catch {
    return { kind: "network", message: `SlipOK ตอบกลับไม่ใช่ JSON (HTTP ${res.status})` };
  }

  if (res.ok && json.success && json.data?.success !== false && json.data?.transRef) {
    return { kind: "ok", data: json.data };
  }
  return {
    kind: "error",
    code: typeof json.code === "number" ? json.code : -1,
    message: json.message || `HTTP ${res.status}`,
    data: json.data,
  };
}
