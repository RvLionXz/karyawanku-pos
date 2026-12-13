import { supabase } from '@/lib/supabase/client';
import { getBusinessId } from '@/lib/repositories/businesses';
import type { Product } from '@/types/entities';

export type ProductFilter = {
  search?: string;
  categoryId?: string | null;
  activeOnly?: boolean;
};

export type ProductInput = {
  name: string;
  category_id: string | null;
  price: number;
  stock: number;
  min_stock: number;
  sku?: string | null;
  image_url?: string | null;
  is_active?: boolean;
};

export type ProductUpdate = Partial<Omit<ProductInput, 'stock'>>;

export async function listProducts(filter: ProductFilter = {}): Promise<Product[]> {
  let query = supabase.from('products').select('*').order('name');

  if (filter.search) {
    query = query.ilike('name', `%${filter.search.trim()}%`);
  }

  if (filter.categoryId) {
    query = query.eq('category_id', filter.categoryId);
  }

  if (filter.activeOnly) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as Product[]) ?? [];
}

export async function getProduct(id: string): Promise<Product | null> {
  const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle();

  if (error) throw new Error(error.message);
  return (data as Product | null) ?? null;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const businessId = await getBusinessId();

  const { data, error } = await supabase
    .from('products')
    .insert({
      business_id: businessId,
      name: input.name.trim(),
      category_id: input.category_id,
      price: input.price,
      stock: input.stock,
      min_stock: input.min_stock,
      sku: input.sku?.trim() || null,
      image_url: input.image_url ?? null,
      is_active: input.is_active ?? true,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as Product;
}

export async function updateProduct(id: string, patch: ProductUpdate): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update({ ...patch, name: patch.name?.trim() })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as Product;
}

export async function setProductActive(id: string, isActive: boolean): Promise<Product> {
  return updateProduct(id, { is_active: isActive });
}
