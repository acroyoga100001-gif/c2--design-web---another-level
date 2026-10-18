import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { apiUsageTracker } from '@/utils/apiUsage';
import { aiCache, CACHE_TTL } from '@/utils/aiCache';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = apiUsageTracker.getClientIP(request);
    const rateLimit = apiUsageTracker.checkRateLimit(clientIP);
    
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
          }
        }
      );
    }

    const { text, from = 'es', to = 'en' } = await request.json();
    
    if (!text) {
      return NextResponse.json(
        { error: 'text is required' },
        { status: 400 }
      );
    }

    // Check cache
    const cacheKey = `translate:${from}:${to}:${text}`;
    const cached = aiCache.get('translate', cacheKey);
    if (cached) {
      return NextResponse.json({
        translatedText: cached,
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
    
    const languageNames: Record<string, string> = {
      'es': 'Spanish',
      'en': 'English',
      'fr': 'French',
      'de': 'German',
      'it': 'Italian',
      'pt': 'Portuguese',
    };

    const fromLang = languageNames[from] || from;
    const toLang = languageNames[to] || to;
    
    const prompt = `Translate the following text from ${fromLang} to ${toLang}. 
Preserve the tone, style, and meaning. If the text is for a wellness/spiritual events brand called "Another Level", maintain that brand voice (elegant, warm, professional, spiritually grounded).

Original text (${fromLang}):
"${text}"

Return ONLY the translated text in ${toLang}, without any explanations, quotes, or additional text.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let translatedText = '';
    try {
      translatedText = response.text || text;
      // Clean up the response (remove quotes if present)
      translatedText = translatedText.trim().replace(/^["']|["']$/g, '');
    } catch (e) {
      // Fallback to original text if translation fails
      translatedText = text;
    }

    // Cache the translation
    aiCache.set(translatedText, CACHE_TTL.TEXT, 'translate', cacheKey);
    
    // Record usage
    apiUsageTracker.recordUsage(clientIP);

    return NextResponse.json({
      translatedText,
      cached: false,
    }, {
      headers: {
        'X-RateLimit-Remaining': rateLimit.remaining.toString(),
        'X-RateLimit-Reset': rateLimit.resetAt.toString(),
      }
    });
  } catch (error: any) {
    console.error('Translation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to translate text' },
      { status: 500 }
    );
  }
}






