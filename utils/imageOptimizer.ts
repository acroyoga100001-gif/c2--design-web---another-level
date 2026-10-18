import sharp from 'sharp';

export interface OptimizeImageOptions {
  quality?: number; // 1-100, default 90 para alta calidad
  maxWidth?: number; // Ancho máximo, opcional
  maxHeight?: number; // Alto máximo, opcional
  format?: 'webp' | 'avif' | 'jpeg' | 'png'; // Formato de salida
  preserveMetadata?: boolean; // Mantener metadatos EXIF
}

/**
 * Convierte una imagen (PNG, JPEG, etc.) a WebP manteniendo alta calidad
 * @param input - Buffer, base64 string, o ruta de archivo
 * @param options - Opciones de optimización
 * @returns Buffer optimizado en formato WebP
 */
export async function optimizeImageToWebP(
  input: Buffer | string,
  options: OptimizeImageOptions = {}
): Promise<Buffer> {
  const {
    quality = 90, // Alta calidad por defecto (90%)
    maxWidth,
    maxHeight,
    format = 'webp',
    preserveMetadata = false,
  } = options;

  // Convertir input a Buffer si es string (base64)
  let imageBuffer: Buffer;
  if (typeof input === 'string') {
    // Si es base64 con prefijo data URL, removerlo
    const base64Data = input.includes(',') 
      ? input.split(',')[1] 
      : input;
    imageBuffer = Buffer.from(base64Data, 'base64');
  } else {
    imageBuffer = input;
  }

  // Crear pipeline de Sharp
  let pipeline = sharp(imageBuffer);

  // Aplicar redimensionamiento si es necesario (mantiene aspect ratio)
  if (maxWidth || maxHeight) {
    pipeline = pipeline.resize(maxWidth, maxHeight, {
      fit: 'inside', // Mantiene aspect ratio
      withoutEnlargement: true, // No agranda si es más pequeño
    });
  }

  // Convertir a formato deseado con alta calidad
  switch (format) {
    case 'webp':
      pipeline = pipeline.webp({
        quality, // 90 = alta calidad, 100 = máxima (archivos más grandes)
        effort: 6, // 0-6, 6 = mejor compresión pero más lento
        lossless: false, // false = compresión con pérdida pero mejor tamaño
        nearLossless: true, // true = casi sin pérdida visual
      });
      break;

    case 'avif':
      pipeline = pipeline.avif({
        quality,
        effort: 4,
        lossless: false,
      });
      break;

    case 'jpeg':
      pipeline = pipeline.jpeg({
        quality,
        mozjpeg: true, // Usa mozjpeg para mejor compresión
        progressive: true, // JPEG progresivo
      });
      break;

    case 'png':
      pipeline = pipeline.png({
        quality,
        compressionLevel: 9, // Máxima compresión
        adaptiveFiltering: true,
      });
      break;
  }

  // Mantener o remover metadatos según opción
  if (!preserveMetadata) {
    pipeline = pipeline.withMetadata(); // Mantiene dimensiones pero limpia EXIF
  }

  return await pipeline.toBuffer();
}

/**
 * Optimiza imagen y devuelve como base64
 */
export async function optimizeImageToWebPBase64(
  input: Buffer | string,
  options: OptimizeImageOptions = {}
): Promise<string> {
  const buffer = await optimizeImageToWebP(input, options);
  return `data:image/webp;base64,${buffer.toString('base64')}`;
}

/**
 * Compara tamaños de archivo antes y después de optimización
 */
export async function getOptimizationStats(
  original: Buffer | string,
  options: OptimizeImageOptions = {}
): Promise<{
  originalSize: number;
  optimizedSize: number;
  savings: number;
  savingsPercent: number;
}> {
  const originalBuffer = typeof original === 'string'
    ? Buffer.from(original.includes(',') ? original.split(',')[1] : original, 'base64')
    : original;

  const optimizedBuffer = await optimizeImageToWebP(original, options);

  const originalSize = originalBuffer.length;
  const optimizedSize = optimizedBuffer.length;
  const savings = originalSize - optimizedSize;
  const savingsPercent = ((savings / originalSize) * 100);

  return {
    originalSize,
    optimizedSize,
    savings,
    savingsPercent: Math.round(savingsPercent * 100) / 100,
  };
}

/**
 * Optimiza imagen según el tipo de uso (hero, card, thumbnail)
 */
export async function optimizeImageForUse(
  input: Buffer | string,
  useType: 'hero' | 'card' | 'thumbnail' | 'book-cover'
): Promise<Buffer> {
  const configs = {
    hero: {
      quality: 90,
      maxWidth: 1920,
      maxHeight: 1080,
      format: 'webp' as const,
    },
    card: {
      quality: 88,
      maxWidth: 800,
      maxHeight: 600,
      format: 'webp' as const,
    },
    thumbnail: {
      quality: 85,
      maxWidth: 400,
      maxHeight: 300,
      format: 'webp' as const,
    },
    'book-cover': {
      quality: 92,
      maxWidth: 1200,
      maxHeight: 1600,
      format: 'webp' as const,
    },
  };

  return optimizeImageToWebP(input, configs[useType]);
}






