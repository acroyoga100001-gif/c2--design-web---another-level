import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import { getEnvConfig } from '@/lib/env';
import { apiUsageTracker } from '@/utils/apiUsage';
import { aiCache } from '@/utils/aiCache';
import { logApiError, logApiRequest } from '@/lib/logger';
import { Genre, BuyerPersona } from '@/types';

export async function POST(request: NextRequest) {
  try {
    logApiRequest('/api/books/generate-personas', 'POST');
    
    const { geminiApiKey } = getEnvConfig();
    const ai = new GoogleGenAI({ apiKey: geminiApiKey });
    
    // Rate limiting
    const clientIP = apiUsageTracker.getClientIP(request);
    const rateLimit = await apiUsageTracker.checkRateLimit(clientIP);
    
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.', resetAt: rateLimit.resetAt },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { title, genre, language } = body;

    if (!title || !genre || !language) {
      return NextResponse.json(
        { error: 'Missing required fields: title, genre, language' },
        { status: 400 }
      );
    }

    // Check cache
    const cacheKey = JSON.stringify({ title, genre, language });
    const cached = await aiCache.get('books', `personas:${cacheKey}`);
    if (cached) {
      return NextResponse.json(cached);
    }

    const prompt = `
      Based on the book title "${title}" and genre "${genre}", identify 8 distinct reader archetypes (Buyer Personas).
      Respond in ${language}.
      
      Group 1: Identify 5 "Enthusiast" Archetypes. These are readers who love the genre for pleasure, escape, or curiosity. (Type: 'enthusiast')
      Group 2: Identify 3 "Crisis" Archetypes. These are readers facing a difficult life situation, trauma, or urgent problem related to the book's theme, looking for a solution, catharsis, or hope. (Type: 'crisis')

      Give each archetype a creative name (e.g., "The Escapist", "The Grieving Parent", "The Burnt-out Executive") in ${language}.
    `;

    const responseSchema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['enthusiast', 'crisis'] },
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          motivation: { type: Type.STRING },
        },
        required: ["id", "type", "name", "description", "motivation"],
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.8,
      },
    });

    const data = JSON.parse(response.text || "[]") as BuyerPersona[];
    
    // Cache result
    await aiCache.set('books', `personas:${cacheKey}`, data, 3600);
    
    return NextResponse.json(data);
  } catch (error: any) {
    logApiError('/api/books/generate-personas', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate personas' },
      { status: 500 }
    );
  }
}





