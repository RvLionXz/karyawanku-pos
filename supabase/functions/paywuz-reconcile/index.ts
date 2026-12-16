// paywuz-reconcile — jaring pengaman webhook + penutup invoice kedaluwarsa.
// Dipanggil terjadwal; proteksi header x-cron-secret == env CRON_SECRET.
// Tidak menahan lock DB selama HTTP: update dilakukan per invoice.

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
  type PaywuzTransaction,
} from "../_shared/paywuz.ts";

interface PendingInvoice {
  id: string;
  business_id: string;
  provider_order_id: string | null;
  expires_at: string | null;
  created_at: string;
  total_payment: number;
}

type FailureStatus = "cancelled" | "expired" | "failed";
type SettleOutcome = "paid" | "needs_review";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflightResponse();
  if (req.method !== "POST" && req.method !== "GET") {
    return errorResponse("Metode tidak didukung.", 405);
  }
  try {
    return await handleReconcile(req);
  } catch (err) {
    console.error("paywuz-reconcile:", (err as Error).message);
    return errorResponse("Terjadi kesalahan pada server.", 500);
  }
});

async function handleReconcile(req: Request): Promise<Response> {
  const cronSecret = Deno.env.get("CRON_SECRET");
  if (!cronSecret || req.headers.get("x-cron-secret") !== cronSecret) {
    return errorResponse("Tidak berwenang.", 401);
  }

  const supabaseUrl = requireEnv("SUPABASE_URL");
  const serviceKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const paywuz = PaywuzClient.fromEnv();

  const { data: pendingData, error } = await admin
    .from("invoices")
    .select(
      "id, business_id, provider_order_id, expires_at, created_at, total_payment",
    )
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(50);
  if (error) return errorResponse("Gagal mengambil invoice pending.", 500);

  const now = Date.now();
  const staleCutoff = now - 2 * 60 * 1000;
  const due = (pendingData ?? [])
    .map((row: unknown) => row as PendingInvoice)
    .filter((invoice: PendingInvoice) => {
      if (invoice.provider_order_id === null) return false;
      const expiresMs = invoice.expires_at
        ? Date.parse(invoice.expires_at)
        : Number.NaN;
      const createdMs = Date.parse(invoice.created_at);
      const expired = Number.isFinite(expiresMs) && expiresMs < now;
      const stale = Number.isFinite(createdMs) && createdMs < staleCutoff;
      return expired || stale;
    });

  const summary = {
    checked: due.length,
    paid: 0,
    needs_review: 0,
    expired: 0,
    cancelled: 0,
    failed: 0,
    pending: 0,
    errors: 0,
  };

  for (const invoice of due) {
    const orderId = invoice.provider_order_id as string;
    try {
      const first = await paywuz.getTransaction(orderId);
      const firstKind = classifyPaywuzStatus(first.status);

      if (firstKind === "paid") {
        const outcome = await settlePaid(admin, paywuz, invoice, first);
        summary[outcome] += 1;
        continue;
      }
      if (isFailure(firstKind)) {
        await markStatus(admin, invoice.id, firstKind);
        summary[firstKind] += 1;
        continue;
      }

      const expiresMs = invoice.expires_at
        ? Date.parse(invoice.expires_at)
        : Number.NaN;
      const isExpired = Number.isFinite(expiresMs) && expiresMs < Date.now();
      if (!isExpired) {
        summary.pending += 1;
        continue;
      }

      const second = await paywuz.getTransaction(orderId);
      const secondKind = classifyPaywuzStatus(second.status);
      if (secondKind === "paid") {
        const outcome = await settlePaid(admin, paywuz, invoice, second);
        summary[outcome] += 1;
      } else if (isFailure(secondKind)) {
        await markStatus(admin, invoice.id, secondKind);
        summary[secondKind] += 1;
      } else {
        await markStatus(admin, invoice.id, "expired");
        summary.expired += 1;
      }
    } catch (err) {
      console.error(
        "paywuz-reconcile invoice:",
        invoice.id,
        (err as Error).message,
      );
      summary.errors += 1;
    }
  }

  return jsonResponse({ ok: true, ...summary });
}

function isFailure(
  kind: ReturnType<typeof classifyPaywuzStatus>,
): kind is FailureStatus {
  return kind === "cancelled" || kind === "expired" || kind === "failed";
}

async function settlePaid(
  admin: SupabaseClient,
  paywuz: PaywuzClient,
  invoice: PendingInvoice,
  trx: PaywuzTransaction,
): Promise<SettleOutcome> {
  const orderId = invoice.provider_order_id as string;
  let amount = trx.amount ?? null;
  let providerTrxId = trx.id;

  if (amount === null) {
    const retry = await paywuz.getTransaction(orderId);
    amount = retry.amount ?? null;
    providerTrxId = retry.id ?? providerTrxId;
  }

  if (amount === null) {
    await markNeedsReview(admin, invoice, "amount_missing");
    return "needs_review";
  }

  const { error } = await admin.rpc("apply_payment", {
    p_invoice_id: invoice.id,
    p_provider_trx_id: providerTrxId ?? null,
    p_paid_amount: amount,
  });
  if (error) {
    if (error.message.includes("Nominal pembayaran kurang")) {
      await markNeedsReview(admin, invoice, "amount_mismatch");
      return "needs_review";
    }
    throw new Error(error.message);
  }
  return "paid";
}

async function markNeedsReview(
  admin: SupabaseClient,
  invoice: PendingInvoice,
  reason: string,
): Promise<void> {
  const { error } = await admin
    .from("invoices")
    .update({ status: "paid_needs_review" })
    .eq("id", invoice.id)
    .eq("status", "pending");
  if (error) throw new Error(error.message);

  console.error("paywuz-reconcile paid_needs_review:", invoice.id, reason);

  const { error: eventError } = await admin.from("subscription_events").insert({
    business_id: invoice.business_id,
    type: "paid_needs_review",
    data: {
      invoice_id: invoice.id,
      provider_order_id: invoice.provider_order_id,
      reason,
    },
  });
  if (eventError) {
    console.error("paywuz-reconcile event:", eventError.message);
  }
}

async function markStatus(
  admin: SupabaseClient,
  invoiceId: string,
  status: FailureStatus,
): Promise<void> {
  const { error } = await admin
    .from("invoices")
    .update({ status })
    .eq("id", invoiceId)
    .eq("status", "pending");
  if (error) throw new Error(error.message);
}
