import { supabase } from '@/lib/supabase/client';
import type { Business } from '@/types/entities';

export type BusinessUpdate = {
  name?: string;
  address?: string | null;
  phone?: string | null;
  receipt_footer?: string | null;
  enabled_payment_methods?: string[];
};

export async function getBusiness(): Promise<Business | null> {
  const { data, error } = await supabase.from('businesses').select('*').limit(1).maybeSingle();

  if (error) throw new Error(error.message);
  return (data as Business | null) ?? null;
}

export async function getBusinessId(): Promise<string> {
  const { data, error } = await supabase.rpc('current_business_id');

  if (error) throw new Error(error.message);
  if (!data) throw new Error('Bisnis tidak ditemukan.');
  return data as string;
}

export async function updateBusiness(patch: BusinessUpdate): Promise<Business> {
  const business = await getBusiness();

  if (!business) throw new Error('Bisnis tidak ditemukan.');

  const { data, error } = await supabase
    .from('businesses')
    .update(patch)
    .eq('id', business.id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as Business;
}
