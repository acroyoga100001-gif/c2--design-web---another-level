import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { createBook, checkSubscriptionStatus } from '@/utils/books';
import { apiUsageTracker } from '@/utils/apiUsage';
import { validateRequest, bookCreateSchema } from '@/lib/validation';
import { logApiError, logApiRequest } from '@/lib/logger';
import { trackAIUsage } from '@/utils/aiUsageTracking';

export async function POST(request: NextRequest) {
  try {
    logApiRequest('/api/books/create', 'POST');
    
    const body = await request.json();
    
    // Validate input
    const validation = validateRequest(bookCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const { userEmail, title, description, genre, style } = validation.data;

    // Verificar suscripción activa
    const hasActiveSubscription = await checkSubscriptionStatus(userEmail);
    if (!hasActiveSubscription) {
      return NextResponse.json(
        { error: 'Active subscription required to create books' },
        { status: 403 }
      );
    }

    // Rate limiting
    const clientIP = apiUsageTracker.getClientIP(request);
    const rateLimit = apiUsageTracker.checkRateLimit(clientIP);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }

    // Generar contenido del libro con IA
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'AI service not configured' },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `Create a book outline and first chapter for:
Title: ${title}
Description: ${description || 'No description provided'}
Genre: ${genre || 'General fiction'}
Style: ${style || 'Engaging and accessible'}

Generate:
1. A detailed book outline (5-7 chapters)
2. Complete first chapter (2000-3000 words)
3. Character descriptions if applicable
4. Setting descriptions

Return as JSON:
{
  "outline": [
    {
      "chapter": 1,
      "title": "...",
      "summary": "..."
    }
  ],
  "chapters": [
    {
      "number": 1,
      "title": "...",
      "content": "..."
    }
  ],
  "characters": [
    {
      "name": "...",
      "description": "..."
    }
  ],
  "settings": [
    {
      "name": "...",
      "description": "..."
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: prompt,
    });

    let bookContent;
    try {
      const responseText = response.text || '{}';
      bookContent = JSON.parse(responseText);
      
      // Validar estructura básica
      if (!bookContent.outline || !bookContent.chapters) {
        throw new Error('Invalid book content structure');
      }
    } catch (e) {
      // Fallback: crear estructura básica
      bookContent = {
        outline: [
          {
            chapter: 1,
            title: title,
            summary: description || 'Chapter 1',
          },
        ],
        chapters: [
          {
            number: 1,
            title: title,
            content: response.text || 'Content generation failed. Please try again.',
          },
        ],
        characters: [],
        settings: [],
      };
    }

    // Crear libro en DB
    const book = await createBook({
      userEmail,
      title,
      description,
      content: bookContent,
      aiGenerated: true,
    });

    // Track AI usage
    try {
      await trackAIUsage({
        userEmail,
        bookId: book.id,
        usageType: 'book_creation',
        tokensUsed: 0, // TODO: calcular tokens usados
        cost: 0, // TODO: calcular costo
      });
    } catch (trackError) {
      // No fallar si el tracking falla
      logApiError('/api/books/create', trackError, { step: 'track_usage' });
    }

    // Record usage
    apiUsageTracker.recordUsage(clientIP);

    return NextResponse.json({ book });
  } catch (error: any) {
    logApiError('/api/books/create', error);
    return NextResponse.json(
      { error: 'Failed to create book' },
      { status: 500 }
    );
  }
}






