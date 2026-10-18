import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import { getEnvConfig } from '@/lib/env';
import { apiUsageTracker } from '@/utils/apiUsage';
import { aiCache } from '@/utils/aiCache';
import { logApiError, logApiRequest } from '@/lib/logger';
import { Genre, TitleOption } from '@/types';

export async function POST(request: NextRequest) {
  try {
    logApiRequest('/api/books/analyze-titles', 'POST');
    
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
    const { originalTitle, genre, pageCount, language } = body;

    if (!originalTitle || !genre || !pageCount || !language) {
      return NextResponse.json(
        { error: 'Missing required fields: originalTitle, genre, pageCount, language' },
        { status: 400 }
      );
    }

    // Check cache
    const cacheKey = JSON.stringify({ originalTitle, genre, pageCount, language });
    const cached = await aiCache.get('books', `titles:${cacheKey}`);
    if (cached) {
      return NextResponse.json(cached);
    }

    const prompt = `
      Act as a professional publishing market analyst. 
      Analyze the current best-sellers in the genre "${genre}" (simulating data from Amazon KDP, Google Trends, and Goodreads).
      
      The user proposes the title: "${originalTitle}" for a ${pageCount}-page book.
      The target language for the book is: "${language}".
      
      Task:
      1. Generate 10 optimized, high-selling title alternatives in ${language} based on market psychology, keyword trends, and hook strength.
      2. Analyze the user's original title and rank it amongst the 10 generated ones (total 11 items).
      3. Provide a justification for each in ${language}.
      
      Return a JSON array of objects.
    `;

    const responseSchema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          justification: { type: Type.STRING },
          rank: { type: Type.INTEGER, description: "Rank from 1 to 11, where 1 is best potential" },
          isOriginal: { type: Type.BOOLEAN },
        },
        required: ["title", "justification", "rank"],
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text) as TitleOption[];
      const sorted = data.sort((a, b) => a.rank - b.rank);
      
      // Cache result
      await aiCache.set('books', `titles:${cacheKey}`, sorted, 3600); // 1 hour cache
      
      return NextResponse.json(sorted);
    }

    throw new Error("No data returned from API");
  } catch (error: any) {
    logApiError('/api/books/analyze-titles', error);
    return NextResponse.json(
      { error: error.message || 'Failed to analyze titles' },
      { status: 500 }
    );
  }
}





