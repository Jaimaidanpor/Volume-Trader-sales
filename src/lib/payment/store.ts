import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type { Order } from "./types";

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
  notify?: { customerEmailHtml?: string; customerSubject?: string }; // อีเมลถึงลูกค้า (เจ้าของได้แจ้งเตือนทาง Telegram)
};

export type MarkPaidResult =
  | { ok: true; order: Order }
  | { ok: false; reason: "not_found" | "already_paid" | "duplicate_slip"; order?: Order };

export interface OrderStore {
  create(order: Order): Promise<void>;
  get(id: string): Promise<Order | null>;
  update(id: string, patch: Partial<Pick<Order, "qrExpiresAt" | "attempts">>): Promise<Order | null>;
  // +1 จำนวนครั้งที่ส่งสลิปไม่ผ่าน แบบ atomic (Apps Script ทำภายใต้ LockService)
  incrementAttempts(id: string): Promise<Order | null>;
  // ต้องทำแบบ atomic: เช็ค transRef ซ้ำ + ออเดอร์ยัง pending แล้วค่อยเปลี่ยนเป็น paid
  markPaid(input: MarkPaidInput): Promise<MarkPaidResult>;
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
  markPaid(input: MarkPaidInput) {
    return this.locked<MarkPaidResult>(async () => {
      const db = await this.read();
      const o = db.orders[input.orderId];
      if (!o) return { ok: false, reason: "not_found" };
      if (o.status === "paid") return { ok: false, reason: "already_paid", order: o };
      if (db.transRefs[input.transRef]) return { ok: false, reason: "duplicate_slip", order: o };
      db.transRefs[input.transRef] = o.id;
      db.orders[o.id] = {
        ...o,
        status: "paid",
        paidAt: input.paidAt,
        transRef: input.transRef,
        slipSender: input.slipSender,
        slipUrl: input.slip ? "(local test — ไม่ได้อัปโหลด)" : undefined,
      };
      await this.write(db);
      // จำลองอีเมลที่ Apps Script จะส่ง เพื่อให้ทดสอบได้ในเครื่อง
      if (input.notify) {
        const outbox = path.join(path.dirname(this.file), "outbox.jsonl");
        await fs.appendFile(
          outbox,
          JSON.stringify({ at: new Date().toISOString(), orderId: o.id, to: o.email, ...input.notify }) + "\n"
        );
      }
      return { ok: true, order: db.orders[o.id] };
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
