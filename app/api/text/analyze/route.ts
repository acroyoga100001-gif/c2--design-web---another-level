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

    const { text } = await request.json();
    
    if (!text) {
      return NextResponse.json(
        { error: 'text is required' },
        { status: 400 }
      );
    }

    // Check cache
    const cacheKey = `analyze:${text}`;
    const cached = aiCache.get('analyze', cacheKey);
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
    
    const prompt = `Analyze this text for "Another Level" brand (wellness and events):
"${text}"

Provide a JSON analysis with:
1. sentiment: "positive" | "neutral" | "negative"
2. engagement: number 0-100 (how engaging)
3. clarity: number 0-100 (how clear)
4. brandAlignment: number 0-100 (how well it aligns with elegant, spiritual, grounded brand)
5. suggestions: array of 2-3 specific improvement suggestions

Return ONLY valid JSON, no explanations. Format:
{
  "sentiment": "positive",
  "engagement": 75,
  "clarity": 80,
  "brandAlignment": 85,
  "suggestions": ["suggestion1", "suggestion2"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let analysis: any = null;
    try {
      const responseText = response.text || '{}';
      analysis = JSON.parse(responseText);
      
      // Validate structure
      if (!analysis.sentiment || !analysis.engagement || !analysis.clarity) {
        throw new Error('Invalid analysis structure');
      }
    } catch (e) {
      // Fallback analysis
      analysis = {
        sentiment: 'neutral',
        engagement: 50,
        clarity: 70,
        brandAlignment: 60,
        suggestions: [
          'Consider making the text more concise',
          'Add more emotional connection',
        ],
      };
    }

    // Cache the analysis
    aiCache.set(analysis, CACHE_TTL.TEXT, 'analyze', cacheKey);
    
    // Record usage
    apiUsageTracker.recordUsage(clientIP);

    return NextResponse.json({
      ...analysis,
      cached: false,
    }, {
      headers: {
        'X-RateLimit-Remaining': rateLimit.remaining.toString(),
        'X-RateLimit-Reset': rateLimit.resetAt.toString(),
      }
    });
  } catch (error: any) {
    console.error('Text analysis error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to analyze text' },
      { status: 500 }
    );
  }
}
