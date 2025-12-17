import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { apiUsageTracker } from '@/utils/apiUsage';
import { aiCache, CACHE_TTL } from '@/utils/aiCache';
import { optimizeImageToWebPBase64 } from '@/utils/imageOptimizer';
import { logApiError } from '@/lib/logger';
import { validateRequest, imageGenerateSchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = apiUsageTracker.getClientIP(request);
    const rateLimit = await apiUsageTracker.checkRateLimit(clientIP);
    
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded. Please try again later.',
          resetAt: rateLimit.resetAt 
        },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': rateLimit.resetAt.toString(),
            'Retry-After': Math.ceil((rateLimit.resetAt - Date.now()) / 1000).toString(),
          }
        }
      );
    }

    const body = await request.json();
    
    // Validate input
    const validation = validateRequest(imageGenerateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }
    
    const { type, description, referenceImage } = validation.data;
    
    // Check cache (use description as key)
    const cacheKey = `${type}:${description}:${referenceImage ? 'ref' : 'no-ref'}`;
    const cached = aiCache.get('image', cacheKey);
    if (cached) {
      return NextResponse.json({
        ...cached,
        cached: true,
      });
    }
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key not configured' },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Import base style configuration
    const { getBaseStyleString } = await import('@/utils/imageStyleConfig');
    
    // Apply base style characteristics automatically to all images
    const stylePrompt = getBaseStyleString(type);
    
    const parts: any[] = [];
    
    if (referenceImage) {
      let mimeType = 'image/jpeg';
      let base64Data = referenceImage;
      
      if (referenceImage.includes(',')) {
        const [prefix, data] = referenceImage.split(',');
        base64Data = data;
        const match = prefix.match(/:(.*?);/);
        if (match) mimeType = match[1];
      }
      
      parts.push({
        inlineData: { mimeType, data: base64Data }
      });
      parts.push({
        text: `Generate an image based on this reference. Description: ${description}. Style: ${stylePrompt}. Maintain the composition of the reference image while applying the site's signature style characteristics (Silhouette, Atmospheric, Teal/Purple palette, Ethereal lighting).`
      });
    } else {
      parts.push({
        text: `Generate an image. Description: ${description}. Style: ${stylePrompt}. Ensure all images follow the site's signature style: Silhouette style, Atmospheric mood, Teal and purple color palette, Ethereal lighting, Soft focus, Editorial composition.`
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [{ role: 'user', parts }]
    });

    const contentParts = response.candidates?.[0]?.content?.parts;
    let base64Image = null;
    let failureReason = "No candidates returned";
    
    if (contentParts) {
      failureReason = "No image part found. Text output: ";
      for (const part of contentParts) {
        if (part.inlineData && part.inlineData.data) {
          base64Image = part.inlineData.data;
          break;
        }
        if (part.text) {
          failureReason += part.text;
        }
      }
    }

    if (!base64Image) {
      return NextResponse.json(
        { error: `Gemini API Error: ${failureReason}` },
        { status: 500 }
      );
    }

    // 🆕 OPTIMIZAR IMAGEN: PNG → WebP con alta calidad
    let optimizedImageUrl: string;
    let originalSize: number;
    let optimizedSize: number;

    try {
      // Determinar tipo de uso según el tipo de imagen
      const useType = type === 'HERO' ? 'hero' : type === 'CARD' ? 'card' : 'thumbnail';
      
      // Optimizar imagen
      optimizedImageUrl = await optimizeImageToWebPBase64(
        base64Image,
        {
          quality: 90, // Alta calidad (90%)
          format: 'webp',
          // Aplicar dimensiones máximas según tipo
          ...(useType === 'hero' && { maxWidth: 1920, maxHeight: 1080 }),
          ...(useType === 'card' && { maxWidth: 800, maxHeight: 600 }),
        }
      );

      // Calcular estadísticas de optimización (opcional, para logging)
      const originalBuffer = Buffer.from(base64Image, 'base64');
      const optimizedBuffer = Buffer.from(
        optimizedImageUrl.includes(',') 
          ? optimizedImageUrl.split(',')[1] 
          : optimizedImageUrl,
        'base64'
      );
      originalSize = originalBuffer.length;
      optimizedSize = optimizedBuffer.length;

    } catch (optimizeError: any) {
      // Si falla la optimización, usar imagen original
      logApiError('/api/images/generate', optimizeError, { type, step: 'optimization' });
      optimizedImageUrl = `data:image/png;base64,${base64Image}`;
      originalSize = 0;
      optimizedSize = 0;
    }

    const result = {
      url: optimizedImageUrl, // 🆕 URL optimizada en WebP
      prompt: description,
      timestamp: Date.now(),
      // 🆕 Metadatos de optimización (opcional)
      optimization: originalSize > 0 ? {
        originalSize,
        optimizedSize,
        savings: originalSize - optimizedSize,
        savingsPercent: Math.round(((originalSize - optimizedSize) / originalSize) * 100 * 100) / 100,
        format: 'webp',
      } : undefined,
    };

    // Cache the result (24 hours for images)
    aiCache.set(result, CACHE_TTL.IMAGE, 'image', cacheKey);
    
    // Record usage
    await apiUsageTracker.recordUsage(clientIP);

    return NextResponse.json({
      ...result,
      cached: false,
    }, {
      headers: {
        'X-RateLimit-Remaining': rateLimit.remaining.toString(),
        'X-RateLimit-Reset': rateLimit.resetAt.toString(),
        // 🆕 Headers informativos sobre optimización
        ...(originalSize > 0 && {
          'X-Image-Original-Size': originalSize.toString(),
          'X-Image-Optimized-Size': optimizedSize.toString(),
          'X-Image-Savings-Percent': result.optimization?.savingsPercent?.toString() || '0',
        }),
      }
    });
  } catch (error: any) {
    logApiError('/api/images/generate', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


