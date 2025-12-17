import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { getSiteContext } from '@/utils/siteContent';
import { apiUsageTracker } from '@/utils/apiUsage';
import { aiCache, CACHE_TTL } from '@/utils/aiCache';
import { validateRequest, chatRequestSchema } from '@/lib/validation';
import { logApiError, logApiRequest } from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    logApiRequest('/api/chat', 'POST');
    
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
    const validation = validateRequest(chatRequestSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const { messages, context } = validation.data;
    
    // Check cache (include context in cache key)
    const cacheKey = JSON.stringify({ messages, context });
    const cached = await aiCache.get('chat', cacheKey);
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
    const systemPrompt = getSiteContext();
    
    // Construct conversation history for context (limit to last 6 messages)
    const historyText = messages.slice(-6)
      .map((m: any) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
      .join('\n');
    
    const userMessage = messages[messages.length - 1];
    
    // Add page context if provided
    const contextSection = context ? `\n\nCURRENT PAGE CONTEXT:\n${context}` : '';
    
    const finalPrompt = `${systemPrompt}${contextSection}\n\nCONVERSATION HISTORY:\n${historyText}\nUser: ${userMessage.text}\nAssistant:`;

    // Limit output tokens to 500 for efficiency
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: finalPrompt
    });

    const responseText = response.text || "I apologize, I'm having trouble connecting to the source right now.";
    
    // Cache the response
    await aiCache.set(responseText, CACHE_TTL.CHAT, 'chat', cacheKey);
    
    // Record usage
    await apiUsageTracker.recordUsage(clientIP);

    return NextResponse.json({
      text: responseText,
      cached: false,
    }, {
      headers: {
        'X-RateLimit-Remaining': rateLimit.remaining.toString(),
        'X-RateLimit-Reset': rateLimit.resetAt.toString(),
      }
    });
  } catch (error: any) {
    logApiError('/api/chat', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


