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

    const { currentText, context } = await request.json();
    
    if (!currentText) {
      return NextResponse.json(
        { error: 'currentText is required' },
        { status: 400 }
      );
    }

    // Check cache
    const cacheKey = `suggestions:${currentText}:${context || ''}`;
    const cached = aiCache.get('suggestions', cacheKey);
    if (cached) {
      return NextResponse.json({
        suggestions: cached,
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
    
    const prompt = `You are a professional copywriter for "Another Level", a high-end wellness and events brand.
Your tone is elegant, spiritual, grounded, and welcoming.

Current text: "${currentText}"
${context ? `Context: ${context}` : ''}

Generate 3 alternative versions of this text, each with a different style:
1. More concise and impactful
2. More descriptive and engaging
3. More emotional and inspiring

Return ONLY a JSON array with 3 strings, no explanations. Format: ["suggestion1", "suggestion2", "suggestion3"]`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let suggestions: string[] = [];
    try {
      const text = response.text || '[]';
      suggestions = JSON.parse(text);
      
      // Ensure we have exactly 3 suggestions
      if (!Array.isArray(suggestions) || suggestions.length !== 3) {
        // Fallback: create variations manually
        suggestions = [
          currentText.substring(0, Math.min(currentText.length, 100)) + '...',
          currentText,
          currentText + ' Experience transformation.',
        ];
      }
    } catch (e) {
      // Fallback if JSON parsing fails
      const text = response.text || '';
      const lines = text.split('\n').filter(l => l.trim()).slice(0, 3);
      suggestions = lines.length >= 3 ? lines : [
        currentText.substring(0, Math.min(currentText.length, 100)) + '...',
        currentText,
        currentText + ' Experience transformation.',
      ];
    }

    // Cache the suggestions
    aiCache.set(suggestions, CACHE_TTL.SUGGESTIONS, 'suggestions', cacheKey);
    
    // Record usage
    apiUsageTracker.recordUsage(clientIP);

    return NextResponse.json({
      suggestions,
      cached: false,
    }, {
      headers: {
        'X-RateLimit-Remaining': rateLimit.remaining.toString(),
        'X-RateLimit-Reset': rateLimit.resetAt.toString(),
      }
    });
  } catch (error: any) {
    console.error('Suggestions error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate suggestions' },
      { status: 500 }
    );
  }
}
