import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { getEnvConfig } from '@/lib/env';
import { apiUsageTracker } from '@/utils/apiUsage';
import { logApiError, logApiRequest } from '@/lib/logger';
import { Genre, ThinkingLevel } from '@/types';

export async function POST(request: NextRequest) {
  try {
    logApiRequest('/api/books/generate-cover', 'POST');
    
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
    const { title, genre, thinkingLevel } = body;

    if (!title || !genre) {
      return NextResponse.json(
        { error: 'Missing required fields: title, genre' },
        { status: 400 }
      );
    }

    let artStyle = "vertical book cover design, cinematic lighting, high contrast, typography integrated art (no text generation), stunning visual impact";

    if (genre === Genre.CHILDREN) {
      artStyle = "children's book cover, vibrant, magical, cute characters, inviting, warm lighting, storybook style";
    }

    if (thinkingLevel === 'MASTERPIECE') {
      artStyle += ", award winning design, intricate details, 8k resolution, masterpiece";
    }

    const prompt = `
      Create a stunning book cover image for a book titled "${title}".
      Genre: ${genre}.
      Style: ${artStyle}.
      Composition: Vertical layout, poster style.
      Visuals: Captivating, relevant to the genre, professional publishing quality.
      Do not include text if possible, just the art.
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
    logApiError('/api/books/generate-cover', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate cover' },
      { status: 500 }
    );
  }
}





