import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { getEnvConfig } from '@/lib/env';
import { apiUsageTracker } from '@/utils/apiUsage';
import { logApiError, logApiRequest } from '@/lib/logger';
import { Genre, ThinkingLevel } from '@/types';

export async function POST(request: NextRequest) {
  try {
    logApiRequest('/api/books/generate-illustration', 'POST');
    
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
    const { title, description, genre, thinkingLevel, customPrompt } = body;

    if (!title || !description || !genre) {
      return NextResponse.json(
        { error: 'Missing required fields: title, description, genre' },
        { status: 400 }
      );
    }

    let artStyle = "cinematic, detailed, atmospheric, full color";
    
    if (genre === Genre.CHILDREN) {
      artStyle = "children's book illustration, vibrant colors, whimsical, cute style, soft lighting, highly detailed but clean";
    }

    if (thinkingLevel === 'MASTERPIECE') {
      artStyle += ", award winning, masterpiece, intricate details, hyper-realistic lighting";
    } else if (thinkingLevel === 'FAST') {
      artStyle += ", digital art, concept art";
    }

    const prompt = customPrompt || `
      Create a high-quality book illustration for a chapter titled "${title}". 
      Genre: ${genre}. 
      Scene description: ${description}.
      Art Style: ${artStyle}. 
      No text in the image.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: prompt,
    });

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return NextResponse.json({
            data: part.inlineData.data,
            prompt: prompt
          });
        }
      }
    }

    return NextResponse.json(
      { error: 'No image data returned' },
      { status: 500 }
    );
  } catch (error: any) {
    logApiError('/api/books/generate-illustration', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate illustration' },
      { status: 500 }
    );
  }
}





