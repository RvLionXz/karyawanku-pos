// paywuz-webhook — terima callback Paywuz, verifikasi HMAC, idempotent.
// verify_jwt = false (publik), proteksi lewat signature X-Paywuz-Signature.
// Jangan tandai webhook processed sebelum pemrosesan DB selesai; error tak
// terduga mengembalikan 500 agar Paywuz retry.

import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import {
  errorResponse,
  jsonResponse,
  preflightResponse,
  requireEnv,
} from "../_shared/http.ts";
import {
  classifyPaywuzStatus,
  PaywuzClient,
  sha256Hex,
  verifyWebhookSignature,
  type PaywuzStatus,
} from "../_shared/paywuz.ts";

interface EventRow {
  id: string;
  processed_at: string | null;
}

interface InvoiceRow {
  id: string;
  total_payment: number;
  status: string;
  business_id: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflightResponse();
  if (req.method !== "POST") return errorResponse("Metode tidak didukung.", 405);
  try {
    return await handleWebhook(req);
  } catch (err) {
    console.error("paywuz-webhook:", (err as Error).message);
    return errorResponse("Terjadi kesalahan pada server.", 500);
  }
});

async function handleWebhook(req: Request): Promise<Response> {
  const supabaseUrl = requireEnv("SUPABASE_URL");
  const serviceKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
  const apiKey = requireEnv("PAYWUZ_API_KEY");

  const rawBody = await req.text();
  const signature = req.headers.get("x-paywuz-signature");
  const valid = await verifyWebhookSignature(rawBody, signature, apiKey);
  if (!valid) return errorResponse("Signature webhook tidak valid.", 401);

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const payload = parsePayload(rawBody);
  const event = asString(req.headers.get("x-paywuz-event")) ??
    asString(payload.event) ??
    asString(payload.type);
  const deliveryId = asString(req.headers.get("x-paywuz-delivery")) ??
    (await sha256Hex(rawBody));

  const eventRow = await recordEvent(admin, deliveryId, event, payload);
  if (!eventRow) return errorResponse("Gagal mencatat webhook.", 500);
  if (eventRow.processed_at) return jsonResponse({ received: true });
  const eventId = eventRow.id;

  const data = asRecord(payload.data) ?? payload;
  const orderId = asString(data.orderId) ?? asString(data.order_id) ??
    asString(data.merchant_order_id);
  const trxId = asString(data.trxId) ?? asString(data.id) ??
    asString(data.transaction_id);
  const status = asString(data.status) ?? asString(payload.status);
  const amount = asNumber(data.amount) ?? asNumber(data.total);
  const eventName = (event ?? "").toLowerCase();

  const statusKind = classifyPaywuzStatus(status);
  const isSuccess = eventName === "transaction.settlement" ||
    eventName === "transaction.paid" ||
    statusKind === "paid";

  if (isSuccess) {
    if (!orderId) return await ack(admin, eventId);

    const { data: invoiceData } = await admin
      .from("invoices")
      .select("id, total_payment, status, business_id")
      .eq("provider_order_id", orderId)
      .maybeSingle();
    const invoice = invoiceData as InvoiceRow | null;
    if (!invoice) return await ack(admin, eventId);

    let effectiveAmount = amount;
    let effectiveTrxId = trxId;
    if (effectiveAmount === null) {
      const paywuz = PaywuzClient.fromEnv();
      const fetched = await paywuz.getTransaction(orderId);
      effectiveAmount = fetched.amount ?? null;
      effectiveTrxId = effectiveTrxId ?? fetched.id ?? null;
    }

    if (effectiveAmount === null) {
      await markNeedsReview(admin, invoice, "amount_missing", null);
      return await ack(admin, eventId);
    }

    if (effectiveAmount < invoice.total_payment) {
      await markNeedsReview(
        admin,
        invoice,
        "amount_mismatch",
        effectiveAmount,
      );
      return await ack(admin, eventId);
    }

    const { error: rpcError } = await admin.rpc("apply_payment", {
      p_invoice_id: invoice.id,
      p_provider_trx_id: effectiveTrxId ?? null,
      p_paid_amount: effectiveAmount,
    });
    if (rpcError) {
      console.error("paywuz-webhook apply_payment:", rpcError.message);
      return errorResponse("Gagal memproses pembayaran.", 500);
    }
    return await ack(admin, eventId);
  }

  const failure = resolveFailureStatus(statusKind, eventName);
  if (failure && orderId) {
    await admin
      .from("invoices")
      .update({ status: failure })
      .eq("provider_order_id", orderId)
      .eq("status", "pending");
  }
  return await ack(admin, eventId);
}

async function recordEvent(
  admin: SupabaseClient,
  deliveryId: string,
  event: string | null,
  payload: Record<string, unknown>,
): Promise<EventRow | null> {
  const { data: inserted, error } = await admin
    .from("webhook_events")
    .upsert(
      {
        provider: "paywuz",
        provider_delivery_id: deliveryId,
        event,
        payload,
      },
      { onConflict: "provider_delivery_id", ignoreDuplicates: true },
    )
    .select("id, processed_at");

  if (error) {
    console.error("paywuz-webhook record:", error.message);
    return null;
  }

  const rows = Array.isArray(inserted) ? inserted : [];
  const first = rows[0] as EventRow | undefined;
  if (first) return first;

  const { data: existing } = await admin
    .from("webhook_events")
    .select("id, processed_at")
    .eq("provider_delivery_id", deliveryId)
    .maybeSingle();
  return (existing as EventRow | null) ?? null;
}

async function ack(
  admin: SupabaseClient,
  eventId: string,
): Promise<Response> {
  await admin
    .from("webhook_events")
    .update({ processed_at: new Date().toISOString() })
    .eq("id", eventId);
  return jsonResponse({ received: true });
}

async function markNeedsReview(
  admin: SupabaseClient,
  invoice: InvoiceRow,
  reason: string,
  paidAmount: number | null,
): Promise<void> {
  if (invoice.status !== "pending") return;
  await admin
    .from("invoices")
    .update({ status: "paid_needs_review" })
    .eq("id", invoice.id)
    .eq("status", "pending");
  await admin.from("subscription_events").insert({
    business_id: invoice.business_id,
    type: "paid_needs_review",
    data: {
      invoice_id: invoice.id,
      reason,
      paid_amount: paidAmount,
      expected_amount: invoice.total_payment,
    },
  });
}

function resolveFailureStatus(
  kind: PaywuzStatus,
  eventName: string,
): "cancelled" | "expired" | "failed" | null {
  if (kind === "cancelled") return "cancelled";
  if (kind === "expired") return "expired";
  if (kind === "failed") return "failed";
  if (eventName.includes("cancel")) return "cancelled";
  if (eventName.includes("expire")) return "expired";
  if (eventName.includes("fail") || eventName.includes("denied")) {
    return "failed";
  }
  return null;
}

function parsePayload(rawBody: string): Record<string, unknown> {
  try {
    return asRecord(JSON.parse(rawBody)) ?? {};
  } catch {
    return {};
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== ""
    ? value.trim()
    : null;
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}
