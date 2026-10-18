import { NextRequest, NextResponse } from 'next/server';
import { optimizeImageToWebPBase64, getOptimizationStats } from '@/utils/imageOptimizer';
import { validateRequest, imageOptimizeSchema } from '@/lib/validation';
import { logApiError } from '@/lib/logger';

/**
 * Endpoint para optimizar imágenes existentes
 * Útil para optimizar imágenes ya almacenadas o antes de subirlas
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validation = validateRequest(imageOptimizeSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const { imageBase64, quality = 90, useType } = validation.data;

    // Optimizar imagen
    const optimizedBase64 = await optimizeImageToWebPBase64(imageBase64, {
      quality,
      format: 'webp',
      ...(useType && { 
        ...(useType === 'hero' && { maxWidth: 1920, maxHeight: 1080 }),
        ...(useType === 'card' && { maxWidth: 800, maxHeight: 600 }),
        ...(useType === 'thumbnail' && { maxWidth: 400, maxHeight: 300 }),
        ...(useType === 'book-cover' && { maxWidth: 1200, maxHeight: 1600 }),
      }),
    });

    // Obtener estadísticas de optimización
    const stats = await getOptimizationStats(imageBase64, {
      quality,
      format: 'webp',
    });

    return NextResponse.json({
      optimizedImage: optimizedBase64,
      stats: {
        originalSize: stats.originalSize,
        optimizedSize: stats.optimizedSize,
        savings: stats.savings,
        savingsPercent: stats.savingsPercent,
        format: 'webp',
      },
    });
  } catch (error: any) {
    logApiError('/api/images/optimize', error);
    return NextResponse.json(
      { error: 'Failed to optimize image' },
      { status: 500 }
    );
  }
}






