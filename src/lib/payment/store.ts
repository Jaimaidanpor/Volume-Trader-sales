import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type { AccessGrant, Order } from "./types";
import { evaluateCodeRow, normalizeCode, type CodeCheck, type CodeRow } from "../discount";

// ที่เก็บออเดอร์
//
// - "sheets" (ใช้จริง): Apps Script แยก (standalone, apps-script/orders.gs) → แท็บ "Orders" ใน Sheet เดิม "สมาชิก Volume Trader"
//   ต่อยอดจากระบบ /member ที่ใช้ Apps Script + Sheet + Drive อยู่แล้ว ไม่ต้องสมัครบริการใหม่
//   Apps Script ใช้ LockService กันสลิปซ้ำ/อัปเดตชนกัน (ดู apps-script/orders.gs)
// - "file" (ทดสอบในเครื่องเท่านั้น): ไฟล์ JSON ใน .data/ — Vercel เขียนไฟล์ถาวรไม่ได้

export type MarkPaidInput = {
  orderId: string;
  transRef: string;
  paidAt: string;
  slipSender: string;
  slip?: string; // data URL — Apps Script เก็บลง Drive
  // อีเมลถึงลูกค้า (เจ้าของได้แจ้งเตือนทาง Telegram) — Apps Script แชร์โฟลเดอร์ก่อน แล้วเลือกส่ง
  // customerEmailHtmlGranted (แทน COURSE_FOLDER_PLACEHOLDER ด้วยลิงก์โฟลเดอร์) ถ้าแชร์สำเร็จ ไม่งั้นส่ง customerEmailHtml
  notify?: { customerEmailHtml?: string; customerEmailHtmlGranted?: string; customerSubject?: string };
};

// ต้องตรงกับ FOLDER_PLACEHOLDER ใน apps-script/orders.gs
export const COURSE_FOLDER_PLACEHOLDER = "__COURSE_FOLDER_URL__";

export type MarkPaidResult =
  | { ok: true; order: Order; accessGrant?: AccessGrant } // accessGrant ไม่มี = Apps Script เวอร์ชันเก่า
  | { ok: false; reason: "not_found" | "already_paid" | "duplicate_slip"; order?: Order };

export interface OrderStore {
  create(order: Order): Promise<void>;
  get(id: string): Promise<Order | null>;
  update(id: string, patch: Partial<Pick<Order, "qrExpiresAt" | "attempts">>): Promise<Order | null>;
  // +1 จำนวนครั้งที่ส่งสลิปไม่ผ่าน แบบ atomic (Apps Script ทำภายใต้ LockService)
  incrementAttempts(id: string): Promise<Order | null>;
  // ต้องทำแบบ atomic: เช็ค transRef ซ้ำ + ออเดอร์ยัง pending แล้วค่อยเปลี่ยนเป็น paid (+ นับ used ของโค้ดส่วนลด)
  markPaid(input: MarkPaidInput): Promise<MarkPaidResult>;
  // ตรวจโค้ดส่วนลดจากแท็บ Codes — throw ถ้าที่เก็บไม่รองรับ (Apps Script เวอร์ชันเก่า)
  validateCode(code: string): Promise<CodeCheck>;
}

// ---------------- file store (dev/test) ----------------

type FileDb = { orders: Record<string, Order>; transRefs: Record<string, string> };

class FileStore implements OrderStore {
  // ORDER_STORE_FILE = ใช้ไฟล์อื่นตอนรันเทสต์ (กันไปเขียนทับ .data/ ที่ใช้ทดสอบมือ)
  private file = process.env.ORDER_STORE_FILE || path.join(process.cwd(), ".data", "orders.json");
  private chain: Promise<unknown> = Promise.resolve();

  private async read(): Promise<FileDb> {
    try {
      return JSON.parse(await fs.readFile(this.file, "utf8")) as FileDb;
    } catch {
      return { orders: {}, transRefs: {} };
    }
  }
  private async write(db: FileDb) {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    await fs.writeFile(this.file, JSON.stringify(db, null, 2));
  }
  // คิวทีละงาน กันเขียนไฟล์ชนกัน
  private locked<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.chain.then(fn, fn);
    this.chain = next.catch(() => undefined);
    return next;
  }

  create(order: Order) {
    return this.locked(async () => {
      const db = await this.read();
      db.orders[order.id] = order;
      await this.write(db);
    });
  }
  async get(id: string) {
    const db = await this.read();
    return db.orders[id] ?? null;
  }
  update(id: string, patch: Partial<Order>) {
    return this.locked(async () => {
      const db = await this.read();
      const o = db.orders[id];
      if (!o) return null;
      db.orders[id] = { ...o, ...patch };
      await this.write(db);
      return db.orders[id];
    });
  }
  incrementAttempts(id: string) {
    return this.locked(async () => {
      const db = await this.read();
      const o = db.orders[id];
      if (!o) return null;
      db.orders[id] = { ...o, attempts: (o.attempts || 0) + 1 };
      await this.write(db);
      return db.orders[id];
    });
  }
  // จำลองแท็บ Codes: codes.json (ข้างไฟล์ออเดอร์) = รายการแถวโค้ด; ไม่มีไฟล์ = จำลอง Apps Script เวอร์ชันเก่า (ไม่มี validateCode)
  private codesFile() {
    return path.join(path.dirname(this.file), "codes.json");
  }
  private async readCodes(): Promise<CodeRow[] | null> {
    try {
      return JSON.parse(await fs.readFile(this.codesFile(), "utf8")) as CodeRow[];
    } catch {
      return null;
    }
  }
  async validateCode(code: string): Promise<CodeCheck> {
    const rows = await this.readCodes();
    if (!rows) throw new Error("Apps Script error: unknown action");
    const c = normalizeCode(code);
    const row = rows.find((r) => normalizeCode(r.code) === c);
    return row ? evaluateCodeRow(row) : { ok: false, reason: "invalid" };
  }
  // นับ used ตอนจ่ายสำเร็จ (อยู่ใน locked เหมือน LockService) — เกิน maxUses ก็ยังยอมรับ (ราคาล็อกแล้ว) แค่ log
  private async bumpCodeUsed(code: string, orderId: string) {
    const rows = await this.readCodes();
    const row = rows?.find((r) => normalizeCode(r.code) === normalizeCode(code));
    if (!rows || !row) return;
    row.used = Number(row.used || 0) + 1;
    if (row.maxUses !== undefined && row.maxUses !== "" && Number(row.used) > Number(row.maxUses)) {
      console.warn(`discount code ${code} used ${row.used} > maxUses ${row.maxUses} (order ${orderId} — ราคาล็อกไว้แล้ว ยอมรับ)`);
    }
    await fs.writeFile(this.codesFile(), JSON.stringify(rows, null, 2));
  }

  // จำลองการแชร์โฟลเดอร์ของ Apps Script: course-folder.json (ข้างไฟล์ออเดอร์) = Script property COURSE_FOLDER_ID
  // ไม่มีไฟล์ → skipped; อีเมลโดเมน not-google.test → failed (เหมือนอีเมลที่ไม่ใช่บัญชี Google)
  private async mockGrant(email: string): Promise<AccessGrant> {
    let folderUrl = "";
    try {
      folderUrl = JSON.parse(await fs.readFile(path.join(path.dirname(this.file), "course-folder.json"), "utf8")).folderUrl || "";
    } catch {
      /* ไม่มีไฟล์ = ไม่ได้ตั้งโฟลเดอร์ */
    }
    if (!folderUrl) return { status: "skipped" };
    if (/@not-google\.test$/i.test(email)) return { status: "failed", error: "Invalid argument: email is not a Google account (mock)" };
    return { status: "granted", folderUrl };
  }
  markPaid(input: MarkPaidInput) {
    return this.locked<MarkPaidResult>(async () => {
      const db = await this.read();
      const o = db.orders[input.orderId];
      if (!o) return { ok: false, reason: "not_found" };
      if (o.status === "paid") return { ok: false, reason: "already_paid", order: o };
      if (db.transRefs[input.transRef]) return { ok: false, reason: "duplicate_slip", order: o };
      db.transRefs[input.transRef] = o.id;
      if (o.discountCode) await this.bumpCodeUsed(o.discountCode, o.id);
      const grant = await this.mockGrant(o.email);
      db.orders[o.id] = {
        ...o,
        status: "paid",
        paidAt: input.paidAt,
        transRef: input.transRef,
        slipSender: input.slipSender,
        slipUrl: input.slip ? "(local test — ไม่ได้อัปโหลด)" : undefined,
        accessStatus: grant.status === "failed" ? `failed: ${grant.error}` : grant.status,
        accessFolderUrl: grant.folderUrl,
      };
      await this.write(db);
      // จำลองอีเมลที่ Apps Script จะส่ง (เลือกฉบับเดียวกับ orders.gs) เพื่อให้ทดสอบได้ในเครื่อง
      if (input.notify) {
        const n = input.notify;
        const sentHtml =
          grant.status === "granted" && n.customerEmailHtmlGranted && grant.folderUrl
            ? n.customerEmailHtmlGranted.split(COURSE_FOLDER_PLACEHOLDER).join(grant.folderUrl)
            : n.customerEmailHtml;
        const outbox = path.join(path.dirname(this.file), "outbox.jsonl");
        await fs.appendFile(
          outbox,
          JSON.stringify({ at: new Date().toISOString(), orderId: o.id, to: o.email, ...n, sentHtml }) + "\n"
        );
      }
      return { ok: true, order: db.orders[o.id], accessGrant: grant };
    });
  }
}

// ---------------- Google Apps Script store (production) ----------------

class SheetsStore implements OrderStore {
  constructor(private url: string, private secret: string) {}

  private async call<T>(action: string, payload: Record<string, unknown>): Promise<T> {
    const res = await fetch(this.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, secret: this.secret, ...payload }),
      redirect: "follow",
      cache: "no-store",
    });
    const text = await res.text();
    let json: { ok?: boolean; error?: string; [k: string]: unknown };
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(`Apps Script ตอบกลับไม่ใช่ JSON (HTTP ${res.status})`);
    }
    if (json.error) throw new Error(`Apps Script error: ${json.error}`);
    return json as T;
  }

  async create(order: Order) {
    await this.call("createOrder", { order });
  }
  async get(id: string) {
    const r = await this.call<{ order: Order | null }>("getOrder", { id });
    return r.order;
  }
  async update(id: string, patch: Partial<Order>) {
    const r = await this.call<{ order: Order | null }>("updateOrder", { id, patch });
    return r.order;
  }
  async incrementAttempts(id: string) {
    const r = await this.call<{ order: Order | null }>("updateOrder", { id, patch: { attemptsInc: true } });
    return r.order;
  }
  async markPaid(input: MarkPaidInput) {
    return this.call<MarkPaidResult>("markPaid", { ...input });
  }
  async validateCode(code: string) {
    // Apps Script เก่าตอบ {error:"unknown action"} → call() throw → API แจ้ง "ใช้ไม่ได้ชั่วคราว"
    return this.call<CodeCheck>("validateCode", { code });
  }
}

let cached: OrderStore | null = null;

export function getStore(): OrderStore {
  if (cached) return cached;
  const url = process.env.ORDERS_SCRIPT_URL;
  const mode = process.env.ORDER_STORE || (url ? "sheets" : "file");
  if (mode === "sheets") {
    const secret = process.env.ORDERS_SCRIPT_SECRET;
    if (!url || !secret) throw new Error("ต้องตั้ง ORDERS_SCRIPT_URL และ ORDERS_SCRIPT_SECRET");
    cached = new SheetsStore(url, secret);
  } else {
    if (process.env.VERCEL) throw new Error("file store ใช้ได้เฉพาะในเครื่อง — ตั้ง ORDERS_SCRIPT_URL บน Vercel");
    cached = new FileStore();
  }
  return cached;
}
