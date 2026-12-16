// paywuz-create-invoice — membuat invoice langganan + transaksi Paywuz.
// Butuh JWT pengguna. Harga & nominal dihitung server-side dari tabel plans.
// ponytail: rate-limit cukup andalkan "satu invoice pending per bisnis" + limit Paywuz.

import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import {
  bearerToken,
  errorResponse,
  jsonResponse,
  preflightResponse,
  requireEnv,
} from "../_shared/http.ts";
import {
  PaywuzClient,
  type PaywuzCustomer,
  type PaywuzTransaction,
} from "../_shared/paywuz.ts";

const PLAN_CODES = new Set(["free", "pro", "bisnis"]);
const BILLING_CYCLES = new Set(["monthly", "yearly"]);
const METHODS = new Set(["qris", "va"]);

type BillingCycle = "monthly" | "yearly";
type Method = "qris" | "va";
type InvoiceKind = "new" | "renewal" | "upgrade";

interface RequestBody {
  plan_code?: unknown;
  billing_cycle?: unknown;
  method?: unknown;
  customer?: unknown;
}

interface BusinessRow {
  id: string;
  name: string;
  phone: string | null;
}

interface PlanRow {
  code: string;
  name: string;
  price_monthly: number;
  price_yearly: number;
  is_active: boolean;
}

interface SubscriptionRow {
  id: string;
  plan_code: string;
  billing_cycle: BillingCycle;
  status: string;
  current_period_end: string | null;
}

interface InvoiceRow {
  id: string;
  business_id: string;
  subscription_id: string | null;
  number: string;
  plan_code: string;
  billing_cycle: BillingCycle;
  kind: InvoiceKind;
  amount: number;
  fee_amount: number;
  fee_payer: "merchant" | "customer";
  total_payment: number;
  net_amount: number;
  status: string;
  provider: string;
  provider_order_id: string | null;
  provider_trx_id: string | null;
  payment_url: string | null;
  qr_string: string | null;
  va_number: string | null;
  period_end_before: string | null;
  proration_invoice_id: string | null;
  expires_at: string | null;
  paid_at: string | null;
  created_at: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflightResponse();
  if (req.method !== "POST") return errorResponse("Metode tidak didukung.", 405);
  try {
    return await handleCreateInvoice(req);
  } catch (err) {
    console.error("paywuz-create-invoice:", (err as Error).message);
    return errorResponse("Terjadi kesalahan pada server.", 500);
  }
});

async function handleCreateInvoice(req: Request): Promise<Response> {
  const supabaseUrl = requireEnv("SUPABASE_URL");
  const anonKey = requireEnv("SUPABASE_ANON_KEY");
  const serviceKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");

  const token = bearerToken(req);
  if (!token) return errorResponse("Token sesi tidak ditemukan.", 401);

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await authClient.auth.getUser(
    token,
  );
  if (userError || !userData.user) {
    return errorResponse("Sesi tidak valid. Silakan masuk kembali.", 401);
  }
  const user = userData.user;

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: businessData } = await admin
    .from("businesses")
    .select("id, name, phone")
    .eq("owner_id", user.id)
    .maybeSingle();
  const business = businessData as BusinessRow | null;
  if (!business) {
    return errorResponse("Bisnis tidak ditemukan untuk akun ini.", 404);
  }

  const body = await readJson(req);
  if (!body) return errorResponse("Body permintaan tidak valid.", 400);

  const planCode = typeof body.plan_code === "string" ? body.plan_code : "";
  const cycle = typeof body.billing_cycle === "string"
    ? body.billing_cycle
    : "";
  const method = typeof body.method === "string" ? body.method : "";

  if (!PLAN_CODES.has(planCode)) return errorResponse("Paket tidak dikenal.", 400);
  if (planCode === "free") {
    return errorResponse("Paket Gratis tidak dijual.", 400);
  }
  if (!BILLING_CYCLES.has(cycle)) {
    return errorResponse("Siklus tagihan harus monthly atau yearly.", 400);
  }
  if (!METHODS.has(method)) {
    return errorResponse("Metode pembayaran harus qris atau va.", 400);
  }
  const billingCycle = cycle as BillingCycle;
  const paymentMethod = method as Method;

  const { data: planData } = await admin
    .from("plans")
    .select("code, name, price_monthly, price_yearly, is_active")
    .eq("code", planCode)
    .maybeSingle();
  const plan = planData as PlanRow | null;
  if (!plan || !plan.is_active) {
    return errorResponse("Paket tidak tersedia.", 404);
  }

  const newPrice = billingCycle === "yearly"
    ? plan.price_yearly
    : plan.price_monthly;
  if (newPrice <= 0) return errorResponse("Harga paket tidak valid.", 400);

  const { error: expireError } = await admin
    .from("invoices")
    .update({ status: "expired" })
    .eq("business_id", business.id)
    .eq("status", "pending")
    .not("expires_at", "is", null)
    .lt("expires_at", new Date().toISOString());
  if (expireError) {
    return errorResponse("Gagal memeriksa invoice kedaluwarsa.", 500);
  }

  const { data: pendingData } = await admin
    .from("invoices")
    .select("id")
    .eq("business_id", business.id)
    .eq("status", "pending")
    .maybeSingle();
  if (pendingData) {
    return errorResponse(
      "Masih ada invoice yang menunggu pembayaran. Selesaikan atau batalkan dulu.",
      409,
    );
  }

  const { data: subscriptionData } = await admin
    .from("subscriptions")
    .select("id, plan_code, billing_cycle, status, current_period_end")
    .eq("business_id", business.id)
    .maybeSingle();
  const subscription = subscriptionData as SubscriptionRow | null;
  if (!subscription) {
    return errorResponse("Langganan tidak ditemukan untuk bisnis ini.", 404);
  }

  const customer = resolveCustomer(body.customer, business, user.email ?? null);
  if (
    paymentMethod === "qris" &&
    (!customer.name || !customer.phone || !customer.email)
  ) {
    return errorResponse(
      "Data pelanggan (nama, telepon, email) wajib lengkap untuk pembayaran QRIS.",
      400,
    );
  }

  const { amount, kind } = await computeAmount({
    admin,
    subscription,
    billingCycle,
    newPrice,
  });
  if (amount <= 0) {
    return errorResponse("Tidak ada tagihan untuk perubahan paket ini.", 400);
  }

  const feeAmount = paymentMethod === "qris"
    ? Math.round(amount * 0.007) + 290
    : 3400;
  const feePayer: "merchant" | "customer" = paymentMethod === "qris"
    ? "merchant"
    : "customer";
  const totalPayment = feePayer === "merchant"
    ? amount
    : amount + feeAmount;
  const netAmount = feePayer === "merchant" ? amount - feeAmount : amount;
  const expiresAt = new Date(
    Date.now() + (paymentMethod === "qris" ? 60 : 720) * 60_000,
  ).toISOString();
  const periodEndBefore = normalizePeriodEnd(subscription.current_period_end);

  const { data: numberData, error: numberError } = await admin.rpc(
    "next_invoice_number",
  );
  if (numberError || typeof numberData !== "string") {
    return errorResponse("Gagal membuat nomor invoice.", 500);
  }
  const number = numberData;

  const { data: invoiceData, error: insertError } = await admin
    .from("invoices")
    .insert({
      business_id: business.id,
      subscription_id: subscription.id,
      number,
      plan_code: planCode,
      billing_cycle: billingCycle,
      amount,
      fee_amount: feeAmount,
      fee_payer: feePayer,
      total_payment: totalPayment,
      net_amount: netAmount,
      kind,
      status: "pending",
      provider: "paywuz",
      provider_order_id: number,
      period_end_before: periodEndBefore,
      proration_invoice_id: null,
      expires_at: expiresAt,
    })
    .select("*")
    .single();
  if (insertError || !invoiceData) {
    if (insertError?.code === "23505") {
      return errorResponse(
        "Masih ada invoice yang menunggu pembayaran.",
        409,
      );
    }
    return errorResponse("Gagal membuat invoice.", 500);
  }
  const invoice = invoiceData as InvoiceRow;

  const paywuz = PaywuzClient.fromEnv();
  let transaction!: PaywuzTransaction;
  try {
    transaction = await paywuz.createTransaction({
      method: paymentMethod,
      orderId: invoice.number,
      amount,
      customer,
      feePaidBy: feePayer,
      metadata: {
        business_id: business.id,
        invoice_id: invoice.id,
        plan_code: planCode,
        billing_cycle: billingCycle,
      },
    });
  } catch (err) {
    await admin.from("invoices").update({ status: "failed" }).eq(
      "id",
      invoice.id,
    );
    return errorResponse(
      (err as Error).message || "Gagal membuat transaksi pembayaran.",
      502,
    );
  }

  const paymentUrl = transaction.payment.url ?? transaction.url ?? null;
  const qrString = transaction.payment.qrString ?? null;
  const vaNumber = transaction.payment.vaNumber ?? transaction.vaNumber ?? null;
  const providerExpiresAt = transaction.payment.expiresAt ??
    transaction.expiresAt ??
    null;

  const patch: Record<string, unknown> = {
    provider_trx_id: transaction.id ?? null,
    payment_url: paymentUrl,
    qr_string: qrString,
    va_number: vaNumber,
  };
  let finalExpiresAt = invoice.expires_at;
  if (providerExpiresAt && Number.isFinite(Date.parse(providerExpiresAt))) {
    finalExpiresAt = new Date(providerExpiresAt).toISOString();
    patch.expires_at = finalExpiresAt;
  }
  await admin.from("invoices").update(patch).eq("id", invoice.id);

  return jsonResponse({
    invoice: {
      ...invoice,
      provider_trx_id: transaction.id ?? invoice.provider_trx_id,
      payment_url: paymentUrl,
      qr_string: qrString,
      va_number: vaNumber,
      expires_at: finalExpiresAt,
    },
  });
}

async function readJson(req: Request): Promise<RequestBody | null> {
  try {
    const parsed = await req.json();
    return parsed !== null && typeof parsed === "object"
      ? (parsed as RequestBody)
      : null;
  } catch {
    return null;
  }
}

function resolveCustomer(
  raw: unknown,
  business: BusinessRow,
  userEmail: string | null,
): PaywuzCustomer {
  const source = raw !== null && typeof raw === "object"
    ? (raw as Record<string, unknown>)
    : {};
  return {
    name: pickString(source.name) ?? business.name,
    phone: pickString(source.phone) ?? business.phone ?? "",
    email: pickString(source.email) ?? userEmail ?? "",
  };
}

function pickString(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== ""
    ? value.trim()
    : null;
}

function normalizePeriodEnd(value: string | null): string | null {
  if (!value || value === "infinity") return null;
  return value;
}

async function computeAmount(params: {
  admin: SupabaseClient;
  subscription: SubscriptionRow;
  billingCycle: BillingCycle;
  newPrice: number;
}): Promise<{ amount: number; kind: InvoiceKind }> {
  const { admin, subscription, billingCycle, newPrice } = params;
  const periodEndBefore = normalizePeriodEnd(subscription.current_period_end);
  const isPaid = subscription.plan_code !== "free";
  const baseKind: InvoiceKind = isPaid &&
      (subscription.status === "active" || subscription.status === "grace")
    ? "renewal"
    : "new";

  if (
    isPaid &&
    subscription.billing_cycle === billingCycle &&
    subscription.status === "active" &&
    periodEndBefore !== null
  ) {
    const endMs = Date.parse(periodEndBefore);
    if (Number.isFinite(endMs) && endMs > Date.now()) {
      const { data: oldPlanData } = await admin
        .from("plans")
        .select("price_monthly, price_yearly")
        .eq("code", subscription.plan_code)
        .maybeSingle();
      const oldPlan = oldPlanData as
        | { price_monthly: number; price_yearly: number }
        | null;
      const oldPrice = oldPlan
        ? (billingCycle === "yearly"
          ? oldPlan.price_yearly
          : oldPlan.price_monthly)
        : 0;

      if (newPrice > oldPrice) {
        const periodDays = billingCycle === "yearly" ? 365 : 30;
        const remainingDays = Math.ceil((endMs - Date.now()) / 86_400_000);
        const amount = Math.max(
          0,
          Math.ceil(((newPrice - oldPrice) * remainingDays) / periodDays),
        );
        return { amount, kind: "upgrade" };
      }
    }
  }

  return { amount: newPrice, kind: baseKind };
}
