import { supabase } from '@/lib/supabase/client';
import type {
  BillingCycle,
  Entitlements,
  Invoice,
  PlanCode,
} from '@/types/entities';

export type PaymentMethodOption = 'qris' | 'va';

export type InvoiceCustomer = {
  name: string;
  phone: string;
  email: string;
};

export type CreateInvoiceInput = {
  plan_code: PlanCode;
  billing_cycle: BillingCycle;
  method: PaymentMethodOption;
  customer?: InvoiceCustomer;
};

export async function getEntitlements(): Promise<Entitlements | null> {
  const { data, error } = await supabase.rpc('entitlements');
  if (error) return null;
  return (data as Entitlements | null) ?? null;
}

export async function startTrial(businessId: string | null): Promise<void> {
  const { error } = await supabase.rpc('start_trial', { p_business_id: businessId });
  if (error) throw new Error(error.message);
}

export async function listInvoices(): Promise<Invoice[]> {
  const { data, error } = await supabase
    .from('invoices')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) return [];
  return (data as Invoice[]) ?? [];
}

export function subscribeInvoices(
  businessId: string,
  onChange: (invoice: Invoice) => void,
): () => void {
  const channel = supabase
    .channel(`invoices:${businessId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'invoices',
        filter: `business_id=eq.${businessId}`,
      },
      (payload) => onChange(payload.new as Invoice),
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}

export async function createInvoice(input: CreateInvoiceInput): Promise<Invoice> {
  const { data, error } = await supabase.functions.invoke('paywuz-create-invoice', {
    body: input,
  });

  if (error) throw new Error(await readErrorMessage(error));

  const invoice = (data as { invoice?: Invoice } | null)?.invoice;
  if (!invoice) throw new Error('Respons pembayaran tidak valid.');
  return invoice;
}

async function readErrorMessage(error: unknown): Promise<string> {
  const fallback = error instanceof Error ? error.message : 'Gagal membuat pembayaran.';
  const context = (error as { context?: { json?: () => Promise<unknown> } }).context;
  if (!context?.json) return fallback;

  try {
    const body = (await context.json()) as { error?: string; message?: string };
    return body.error ?? body.message ?? fallback;
  } catch {
    return fallback;
  }
}
