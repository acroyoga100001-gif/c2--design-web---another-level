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

    const { currentText, instruction, contextMode } = await request.json();
    
    if (!currentText) {
      return NextResponse.json(
        { error: 'currentText is required' },
        { status: 400 }
      );
    }

    // Check cache
    const cacheKey = `rewrite:${currentText}:${instruction || ''}:${contextMode || false}`;
    const cached = aiCache.get('rewrite', cacheKey);
    if (cached) {
      return NextResponse.json({
        text: cached,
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
    
    let prompt: string;
    
    if (contextMode && instruction) {
      // Context mode: use currentText as context, instruction as the command
      prompt = `You are a professional copywriter for "Another Level", a high-end wellness and events brand in Oslo, Norway.
Your tone is elegant, spiritual, grounded, warm, and welcoming.

Context Information:
${currentText}

Instruction: ${instruction}

Generate the text based on the instruction, using the context information provided. Return ONLY the generated text, without explanations or quotes.`;
    } else if (instruction) {
      // Instruction mode: rewrite with specific instruction
      prompt = `You are a professional copywriter for "Another Level", a high-end wellness and events brand.
Your tone is elegant, spiritual, grounded, warm, and welcoming.

Current text:
"${currentText}"

Instruction: ${instruction}

Rewrite the text according to the instruction. Return ONLY the rewritten text, without explanations or quotes.`;
    } else {
      // Default: improve the text
      prompt = `You are a professional copywriter for "Another Level", a high-end wellness and events brand.
Your tone is elegant, spiritual, grounded, warm, and welcoming.

Rewrite and improve this text while maintaining its core meaning:
"${currentText}"

Return ONLY the improved text, without explanations or quotes.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let rewrittenText = '';
    try {
      rewrittenText = response.text || currentText;
      // Clean up the response (remove quotes if present)
      rewrittenText = rewrittenText.trim().replace(/^["']|["']$/g, '');
    } catch (e) {
      // Fallback to original text if rewrite fails
      rewrittenText = currentText;
    }

    // Cache the rewritten text
    aiCache.set(rewrittenText, CACHE_TTL.TEXT, 'rewrite', cacheKey);
    
    // Record usage
    apiUsageTracker.recordUsage(clientIP);

    return NextResponse.json({
      text: rewrittenText,
      cached: false,
    }, {
      headers: {
        'X-RateLimit-Remaining': rateLimit.remaining.toString(),
        'X-RateLimit-Reset': rateLimit.resetAt.toString(),
      }
    });
  } catch (error: any) {
    console.error('Text rewrite error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to rewrite text' },
      { status: 500 }
    );
  }
}
