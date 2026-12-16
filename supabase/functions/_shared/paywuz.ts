// Klien Paywuz API v2 + verifikasi signature webhook.
// Rahasia hanya dibaca dari env (Deno.env), tidak pernah di-hardcode.

import { requireEnv } from "./http.ts";

const DEFAULT_BASE_URL = "https://api.paywuz.id/v2";

export type PaywuzMethod = "qris" | "va";

export interface PaywuzCustomer {
  name: string;
  phone: string;
  email: string;
}

export interface CreateTransactionInput {
  method: PaywuzMethod;
  orderId: string;
  amount: number;
  customer: PaywuzCustomer;
  feePaidBy?: "merchant" | "customer";
  metadata?: Record<string, unknown>;
  bank?: string;
}

export interface PaywuzPaymentInfo {
  url?: string;
  qrString?: string;
  vaNumber?: string;
  expiresAt?: string;
}

export interface PaywuzTransaction {
  id?: string;
  status?: string;
  amount?: number;
  payment: PaywuzPaymentInfo;
  url?: string;
  vaNumber?: string;
  expiresAt?: string;
  raw: Record<string, unknown>;
}

export type PaywuzStatus =
  | "paid"
  | "pending"
  | "cancelled"
  | "expired"
  | "failed"
  | "unknown";

export class PaywuzClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(apiKey: string, baseUrl: string = DEFAULT_BASE_URL) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  static fromEnv(): PaywuzClient {
    return new PaywuzClient(
      requireEnv("PAYWUZ_API_KEY"),
      Deno.env.get("PAYWUZ_BASE_URL") || DEFAULT_BASE_URL,
    );
  }

  private headers(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      "Content-Type": "application/json",
    };
  }

  private async request(
    path: string,
    init: RequestInit,
  ): Promise<Record<string, unknown>> {
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}${path}`, init);
    } catch (err) {
      throw new Error(`Gagal menghubungi Paywuz: ${(err as Error).message}`);
    }

    const text = await res.text();
    let parsed: unknown = {};
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = {};
      }
    }

    const obj = asRecord(parsed) ?? {};
    if (!res.ok) {
      throw new Error(formatApiError(obj, res.status));
    }
    return obj;
  }

  async createTransaction(
    input: CreateTransactionInput,
  ): Promise<PaywuzTransaction> {
    const body: Record<string, unknown> = {
      orderId: input.orderId,
      amount: input.amount,
      customer: input.customer,
      feePaidBy: input.feePaidBy ?? "merchant",
      metadata: input.metadata ?? {},
    };
    if (input.method === "va" && input.bank) {
      body.bank = input.bank;
    }

    const path = input.method === "qris"
      ? "/transactions/qris"
      : "/transactions/va";

    const obj = await this.request(path, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(body),
    });
    return toTransaction(unwrap(obj));
  }

  async getTransaction(orderId: string): Promise<PaywuzTransaction> {
    const obj = await this.request(
      `/transactions/${encodeURIComponent(orderId)}`,
      { method: "GET", headers: this.headers() },
    );
    return toTransaction(unwrap(obj));
  }

  async cancelTransaction(orderId: string): Promise<PaywuzTransaction> {
    const obj = await this.request(
      `/transactions/${encodeURIComponent(orderId)}/cancel`,
      { method: "POST", headers: this.headers() },
    );
    return toTransaction(unwrap(obj));
  }
}

export async function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  apiKey: string,
): Promise<boolean> {
  if (!signatureHeader) return false;

  const provided = signatureHeader.trim().replace(/^sha256=/i, "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(provided)) return false;

  const expected = await hmacSha256Hex(apiKey, rawBody);
  return constantTimeEqual(expected, provided);
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return toHex(new Uint8Array(digest));
}

export function classifyPaywuzStatus(raw: string | null | undefined): PaywuzStatus {
  const status = (raw ?? "").trim().toLowerCase();
  if (status === "") return "unknown";
  if (
    ["settlement", "paid", "success", "succeeded", "completed", "capture"]
      .includes(status)
  ) {
    return "paid";
  }
  if (
    ["pending", "waiting", "unpaid", "processing", "process", "created"]
      .includes(status)
  ) {
    return "pending";
  }
  if (["cancelled", "canceled", "cancel", "void"].includes(status)) {
    return "cancelled";
  }
  if (["expired", "expire", "timeout"].includes(status)) return "expired";
  if (["failed", "failure", "denied", "error", "rejected"].includes(status)) {
    return "failed";
  }
  return "unknown";
}

async function hmacSha256Hex(secret: string, text: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(text),
  );
  return toHex(new Uint8Array(signature));
}

function toHex(bytes: Uint8Array): string {
  let out = "";
  for (const byte of bytes) {
    out += byte.toString(16).padStart(2, "0");
  }
  return out;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function unwrap(obj: Record<string, unknown>): Record<string, unknown> {
  return asRecord(obj.data) ?? obj;
}

function formatApiError(obj: Record<string, unknown>, httpStatus: number): string {
  const error = asRecord(obj.error);
  const message = asString(error?.message) ??
    `Paywuz menolak permintaan (HTTP ${httpStatus}).`;
  const parts = [message];
  const code = asString(error?.code);
  const field = asString(error?.field);
  if (code) parts.push(`kode: ${code}`);
  if (field) parts.push(`field: ${field}`);
  return parts.join(" · ");
}

function toTransaction(raw: Record<string, unknown>): PaywuzTransaction {
  const payment = asRecord(raw.payment) ?? {};
  return {
    id: asString(raw.id) ?? asString(raw.trxId) ?? asString(raw.transaction_id),
    status: asString(raw.status),
    amount: asNumber(raw.amount) ?? asNumber(raw.total),
    payment: {
      url: asString(payment.url),
      qrString: asString(payment.qrString),
      vaNumber: asString(payment.vaNumber),
      expiresAt: asString(payment.expiresAt),
    },
    url: asString(raw.url),
    vaNumber: asString(raw.vaNumber),
    expiresAt: asString(raw.expiresAt),
    raw,
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== ""
    ? value.trim()
    : undefined;
}

function asNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}
