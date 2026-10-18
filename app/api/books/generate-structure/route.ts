import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import { getEnvConfig } from '@/lib/env';
import { apiUsageTracker } from '@/utils/apiUsage';
import { aiCache } from '@/utils/aiCache';
import { logApiError, logApiRequest } from '@/lib/logger';
import { Genre, BuyerPersona, WorldBible, ChapterOutline } from '@/types';

export async function POST(request: NextRequest) {
  try {
    logApiRequest('/api/books/generate-structure', 'POST');
    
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
    const { title, genre, persona, pageCount, language, sourceMaterial } = body;

    if (!title || !genre || !persona || !pageCount || !language) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const estimatedChapters = Math.max(5, Math.min(25, Math.ceil(pageCount / 12)));

    // Check cache
    const cacheKey = JSON.stringify({ title, genre, persona: persona.id, pageCount, language, hasSource: !!sourceMaterial });
    const cached = await aiCache.get('books', `structure:${cacheKey}`);
    if (cached) {
      return NextResponse.json(cached);
    }

    let prompt = "";
    if (sourceMaterial && sourceMaterial.trim().length > 50) {
      prompt = `
        ACT AS AN ELITE BOOK EDITOR AND STRUCTURAL ARCHITECT.
        You are adapting a specific Source Material into a best-selling book structure.
        
        BOOK METADATA:
        - Title: "${title}"
        - Genre: "${genre}"
        - Target Audience: ${persona.name} (${persona.type}). Motivation: ${persona.motivation}.
        - Target Length: Approx ${pageCount} pages (${estimatedChapters} chapters).
        - Language: ${language}.

        SOURCE MATERIAL (CANON):
        """
        ${sourceMaterial.substring(0, 50000)} 
        """

        TASK PART 1: WORLD BIBLE & SEMANTIC CORE
        - Analyze the Source Material. Extract the *existing* protagonist, antagonist, and rules found in the text.
        - Do NOT invent a new story. Structure the EXISTING one.

        TASK PART 2: CHAPTER OUTLINE
        - Create an outline of exactly ${estimatedChapters} chapters based on the Source Material flow.
      `;
    } else {
      prompt = `
        Create a "World Bible" and Chapter Outline for a book titled "${title}" in genre "${genre}".
        Target Audience Archetype: ${persona.name} (Type: ${persona.type}). 
        Motivation: ${persona.motivation}.
        Length: Approx ${pageCount} pages (${estimatedChapters} chapters).
        Language: ${language}.

        Part 1: World Bible (Output in ${language})
        - 3-5 Fundamental Rules of the world/setting.
        - Protagonist concept.
        - Antagonist concept.
        - Central Conflict.

        Part 2: Chapter Outline (Output in ${language})
        - Generate exactly ${estimatedChapters} chapters.
        - For each chapter: Title, Narrative Description, Opening Hook, Key Moment/Twist/Takeaway.
      `;
    }

    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        bible: {
          type: Type.OBJECT,
          properties: {
            rules: { type: Type.ARRAY, items: { type: Type.STRING } },
            protagonist: { type: Type.STRING },
            antagonist: { type: Type.STRING },
            conflict: { type: Type.STRING },
          },
          required: ["rules", "protagonist", "antagonist", "conflict"],
        },
        outline: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              chapterNumber: { type: Type.INTEGER },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              hook: { type: Type.STRING },
              keyMoment: { type: Type.STRING },
            },
            required: ["chapterNumber", "title", "description", "hook", "keyMoment"],
          },
        },
      },
      required: ["bible", "outline"],
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: sourceMaterial ? 0.3 : 0.8,
      },
    });

    const data = JSON.parse(response.text || "{}") as { bible: WorldBible; outline: ChapterOutline[] };
    
    // Cache result
    await aiCache.set('books', `structure:${cacheKey}`, data, 3600);
    
    return NextResponse.json(data);
  } catch (error: any) {
    logApiError('/api/books/generate-structure', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate structure' },
      { status: 500 }
    );
  }
}





