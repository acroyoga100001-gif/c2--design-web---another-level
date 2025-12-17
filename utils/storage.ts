import { supabase } from '@/lib/supabase';

export interface UploadImageOptions {
  folder?: string;
  fileName?: string;
  contentType?: string;
  optimize?: boolean; // 🆕 Opción para optimizar antes de subir
  useType?: 'hero' | 'card' | 'thumbnail' | 'book-cover'; // 🆕 Tipo de uso
  quality?: number; // 🆕 Calidad personalizada
}

/**
 * Upload an image file to Supabase Storage
 */
export async function uploadImage(
  file: File | Blob,
  options: UploadImageOptions = {}
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const { folder = 'images', fileName, contentType = 'image/jpeg' } = options;
  
  // Generate filename if not provided
  const finalFileName = fileName || `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
  const filePath = `${folder}/${finalFileName}`;

  // Convert File/Blob to ArrayBuffer
  const arrayBuffer = await file.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);

  const { data, error } = await supabase.storage
    .from('images')
    .upload(filePath, uint8Array, {
      contentType,
      upsert: true,
    });

  if (error) {
    throw new Error(`Failed to upload image: ${error.message}`);
  }

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('images')
    .getPublicUrl(filePath);

  return urlData.publicUrl;
}

/**
 * Upload a base64 image to Supabase Storage (con optimización opcional)
 */
export async function uploadBase64Image(
  base64: string,
  options: UploadImageOptions = {}
): Promise<string> {
  const { optimize = true } = options;
  
  // 🆕 OPTIMIZAR antes de convertir a Blob (si está habilitado)
  let optimizedBase64 = base64;
  
  if (optimize) {
    try {
      // Llamar a API de optimización en el servidor
      const response = await fetch('/api/images/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          quality: options.quality || 90,
          useType: options.useType,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        optimizedBase64 = data.optimizedImage;
      } else {
        console.warn('Image optimization failed, using original');
      }
    } catch (error) {
      console.warn('Image optimization error, using original:', error);
    }
  }

  // Detectar MIME type del base64 optimizado
  let mimeType = 'image/webp'; // Por defecto WebP si se optimizó
  if (!optimize) {
    if (base64.startsWith('data:image/png')) mimeType = 'image/png';
    else if (base64.startsWith('data:image/jpeg') || base64.startsWith('data:image/jpg')) mimeType = 'image/jpeg';
    else if (base64.startsWith('data:image/webp')) mimeType = 'image/webp';
  }

  // Convertir base64 optimizado a Blob
  const base64Data = optimizedBase64.includes(',') 
    ? optimizedBase64.split(',')[1] 
    : optimizedBase64;
  
  const byteCharacters = atob(base64Data);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mimeType });

  return uploadImage(blob, { 
    ...options, 
    contentType: mimeType,
    optimize: false, // Ya optimizado, no optimizar de nuevo
  });
}

/**
 * Delete an image from Supabase Storage
 */
export async function deleteImage(filePath: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const { error } = await supabase.storage
    .from('images')
    .remove([filePath]);

  if (error) {
    throw new Error(`Failed to delete image: ${error.message}`);
  }
}



