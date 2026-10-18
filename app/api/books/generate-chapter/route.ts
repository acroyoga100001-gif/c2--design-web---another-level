import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { getEnvConfig } from '@/lib/env';
import { apiUsageTracker } from '@/utils/apiUsage';
import { logApiError, logApiRequest } from '@/lib/logger';
import { Genre, ChapterOutline, WorldBible, ThinkingLevel } from '@/types';

export async function POST(request: NextRequest) {
  try {
    logApiRequest('/api/books/generate-chapter', 'POST');
    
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
    const { chapter, bible, genre, title, language, thinkingBudget, previousChapterSummary, sourceMaterial } = body;

    if (!chapter || !bible || !genre || !title || !language) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const isChildren = genre === Genre.CHILDREN;
    const wordCountInstruction = isChildren 
      ? "- Write approximately 300-500 words MAX. Keep it concise for a visual storybook format." 
      : "- Write approximately 2000-2500 words. Go deep into detail.";

    const styleInstructions = getGenreSpecificInstructions(genre);

    let prompt = "";
    if (sourceMaterial && sourceMaterial.trim().length > 50) {
      prompt = `
        ACT AS AN ELITE GHOSTWRITER AND ADAPTER.
        You are rewriting and adapting a specific section of raw source material into a polished book chapter.

        METADATA:
        - Title: ${title}
        - Genre: ${genre}
        - Language: ${language}
        - Chapter: ${chapter.chapterNumber} - "${chapter.title}"

        CONTEXT:
        - World/Conflict: ${bible.conflict}
        - Protagonist: ${bible.protagonist}

        SOURCE MATERIAL (CANON):
        """
        ${sourceMaterial.substring(0, 100000)}
        """
        
        TASK:
        - Locate the information in the Source Material that corresponds to the description: "${chapter.description}".
        - REWRITE that information into a professional, high-quality chapter.
        - STRICT FIDELITY: Do NOT invent events or facts that contradict the source.
        - STYLE: Apply the following style guidelines to the source data:
        ${styleInstructions}

        ${wordCountInstruction}
        - Format with Markdown.
      `;
    } else {
      prompt = `
        You are a world-class best-selling author in the ${genre} genre.
        Book Title: ${title}
        Language: ${language}
        
        Context (World Bible):
        - Protagonist/Guide: ${bible.protagonist}
        - Antagonist/Challenge: ${bible.antagonist}
        - Central Theme/Conflict: ${bible.conflict}
        
        Task: Write the full content for Chapter ${chapter.chapterNumber}: "${chapter.title}".
        Write the content in ${language}.
        
        Chapter Plan:
        - Description: ${chapter.description}
        - Opening Hook: ${chapter.hook}
        - Key Moment/Takeaway: ${chapter.keyMoment}
        
        ${previousChapterSummary ? `Previous Context: ${previousChapterSummary}` : ""}

        CRITICAL WRITING GUIDELINES:
        ${styleInstructions}

        ${wordCountInstruction}
        - Format with Markdown (use H2 for subheaders if needed).
      `;
    }

    // Create a streaming response
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const responseStream = await ai.models.generateContentStream({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
              thinkingConfig: {
                thinkingBudget: thinkingBudget || 1000000
              }
            }
          });

          for await (const chunk of responseStream) {
            if (chunk.text) {
              controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ text: chunk.text })}\n\n`));
            }
          }
          controller.close();
        } catch (error: any) {
          logApiError('/api/books/generate-chapter', error);
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    logApiError('/api/books/generate-chapter', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate chapter' },
      { status: 500 }
    );
  }
}

function getGenreSpecificInstructions(genre: Genre): string {
  const nonFictionGenres = [
    Genre.SCIENCE,
    Genre.BUSINESS,
    Genre.SELF_HELP,
    Genre.BIOGRAPHY,
    Genre.HISTORICAL
  ];

  if (genre === Genre.CHILDREN) {
    return `
      - Style: Whimsical, engaging, and age-appropriate (Children's Picture Book Style).
      - TONE: Warm, encouraging, and full of wonder.
      - FORMATTING: Use SHORT paragraphs (1-3 sentences maximum). Leave visual breathing room.
      - LANGUAGE: Use simple vocabulary, short sentences, and vivid sensory details (colors, sounds, textures). Use onomatopoeia.
      - THEMES: Focus on friendship, curiosity, or emotional growth.
      - MORAL: Weave a gentle lesson into the story without being preachy.
      - Avoid complex subplots; keep the narrative linear.
    `;
  }

  if (nonFictionGenres.includes(genre)) {
    return `
      - Style: "Narrative Non-Fiction" (similar to Malcolm Gladwell, Yuval Noah Harari, or James Clear).
      - STRUCTURE: Start with a compelling human story or anecdote (Emotion), then transition to the core concept (Rigor), support it with evidence, and end with a practical takeaway.
      - AUTHORITY & RIGOR: You MUST include specific references to support your claims. Mention real studies, historical dates, specific researcher names, or concrete business case studies.
      - FORMAT: Integrate citations naturally into the text (e.g., "As noted in the 2019 study by...") or use footnotes.
      - Avoid dry academic tone; keep it page-turning but intellectually satisfying.
    `;
  }

  return `
    - Style: Immersive Fiction.
    - "Show, don't tell."
    - Focus on sensory details, character internal monologue, and dialogue.
    - Maintain high tension and emotional resonance throughout the scene.
    - Drive the plot forward through action and conflict.
  `;
}





