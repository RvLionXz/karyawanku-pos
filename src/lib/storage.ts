import { Platform } from 'react-native';
import { supabase } from '@/lib/supabase/client';

const BUCKET = 'products';

export type UploadImage = {
  uri: string;
  mimeType?: string | null;
  file?: unknown;
};

function extensionOf(image: UploadImage): string {
  if (image.mimeType?.includes('png')) return 'png';
  if (image.mimeType?.includes('webp')) return 'webp';
  if (image.mimeType?.includes('jpeg') || image.mimeType?.includes('jpg')) return 'jpg';

  const match = image.uri.split('?')[0].match(/\.([a-zA-Z0-9]+)$/);
  return match?.[1]?.toLowerCase() ?? 'jpg';
}

async function toBody(image: UploadImage): Promise<Blob | FormData> {
  if (Platform.OS === 'web') {
    if (image.file) return image.file as Blob;
    return (await fetch(image.uri)).blob();
  }

  const extension = extensionOf(image);
  const form = new FormData();
  form.append('file', {
    uri: image.uri,
    name: `photo.${extension}`,
    type: image.mimeType ?? `image/${extension === 'jpg' ? 'jpeg' : extension}`,
  } as unknown as Blob);
  return form;
}

export async function uploadProductImage(businessId: string, image: UploadImage): Promise<string> {
  const extension = extensionOf(image);
  const path = `${businessId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
  const contentType = image.mimeType ?? `image/${extension === 'jpg' ? 'jpeg' : extension}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, await toBody(image), { contentType, upsert: false });

  if (error) throw new Error(error.message);
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function deleteProductImage(url: string): Promise<void> {
  const marker = `/object/public/${BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return;

  const { error } = await supabase.storage.from(BUCKET).remove([url.slice(index + marker.length)]);
  if (error) throw new Error(error.message);
}
