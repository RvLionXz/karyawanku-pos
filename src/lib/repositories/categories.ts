import { supabase } from '@/lib/supabase/client';
import { getBusinessId } from '@/lib/repositories/businesses';
import type { Category } from '@/types/entities';

export async function listCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order')
    .order('name');

  if (error) throw new Error(error.message);
  return (data as Category[]) ?? [];
}

export async function createCategory(name: string): Promise<Category> {
  const businessId = await getBusinessId();

  const { data, error } = await supabase
    .from('categories')
    .insert({ business_id: businessId, name: name.trim() })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as Category;
}

export async function updateCategory(id: string, name: string): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update({ name: name.trim() })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as Category;
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('id', id);

  if (error) throw new Error(error.message);
}
