
import { GoogleGenAI, Type, Schema, GenerateContentResponse } from "@google/genai";
import { Genre, TitleOption, BuyerPersona, WorldBible, ChapterOutline, ThinkingLevel } from "../types";

const modelName = "gemini-2.5-flash"; // Optimized for speed and structured data
const writerModelName = "gemini-2.5-flash"; // Good for creative writing with thinking config
const imageModelName = "gemini-2.5-flash-image"; // For chapter illustrations

/**
 * HELPER: Get AI Client dynamically
 * Uses process.env.API_KEY exclusively.
 */
const getAiClient = (): GoogleGenAI => {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    throw new Error("API Key is missing. Ensure process.env.API_KEY is configured.");
  }
  
  return new GoogleGenAI({ apiKey });
};

export const validateApiKey = async (key: string): Promise<{ isValid: boolean; error?: string }> => {
  const cleanKey = key.trim().replace(/^["']|["']$/g, '');
  if (!cleanKey) return { isValid: false, error: "Key is empty" };

  try {
    const tempAi = new GoogleGenAI({ apiKey: cleanKey });
    await tempAi.models.generateContent({
        model: "gemini-2.5-flash", 
        contents: "Test connection",
    });
    return { isValid: true };
  } catch (e: any) {
    let errorMessage = "Unknown validation error.";
    if (e.status === 429 || e.message?.includes('429') || e.message?.includes('quota')) {
        errorMessage = "Quota Exceeded (429).";
    } else if (e.message) {
        errorMessage = `Error: ${e.message}`;
    }
    return { isValid: false, error: errorMessage };
  }
};

/**
 * HELPER: Retry Operation with Exponential Backoff
 */
async function retryOperation<T>(operation: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  try {
    return await operation();
  } catch (error: any) {
    if (retries > 0 && (error.status === 429 || error.status === 503 || error.message?.includes('quota') || error.message?.includes('overloaded'))) {
      console.warn(`API Quota/Load limit hit. Retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return retryOperation(operation, retries - 1, delay * 2);
    }
    throw error;
  }
}

// ... (Step 1, Step 2, Step 3, Helper functions remain unchanged)

export const analyzeMarketAndGenerateTitles = async (
  originalTitle: string,
  genre: Genre,
  pageCount: number,
  language: string
): Promise<TitleOption[]> => {
  const ai = getAiClient();
  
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

  try {
    const response = await retryOperation<GenerateContentResponse>(() => ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    }));

    if (response.text) {
      const data = JSON.parse(response.text) as TitleOption[];
      return data.sort((a, b) => a.rank - b.rank);
    }
    throw new Error("No data returned");
  } catch (error) {
    console.error("Error analyzing titles:", error);
    return [
      { title: originalTitle, justification: "Original Title", rank: 1, isOriginal: true },
    ];
  }
};

export const generateBuyerPersonas = async (
  title: string,
  genre: Genre,
  language: string
): Promise<BuyerPersona[]> => {
  const ai = getAiClient();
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

  try {
    const response = await retryOperation<GenerateContentResponse>(() => ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.8, // Slightly higher temp for creative empathy
      },
    }));

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Error generating personas:", error);
    return [];
  }
};

export const generateStructure = async (
  title: string,
  genre: Genre,
  persona: BuyerPersona,
  pageCount: number,
  language: string,
  sourceMaterial?: string 
): Promise<{ bible: WorldBible; outline: ChapterOutline[] }> => {
  const ai = getAiClient();
  const estimatedChapters = Math.max(5, Math.min(25, Math.ceil(pageCount / 12)));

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
      (Note: If source is truncated, infer the rest or focus on this segment)

      TASK PART 1: WORLD BIBLE & SEMANTIC CORE
      - Analyze the Source Material. Extract the *existing* protagonist, antagonist, and rules found in the text.
      - Do NOT invent a new story. Structure the EXISTING one.
      - If the source is non-fiction, Protagonist = Author/Reader, Antagonist = The Problem/Ignorance.

      TASK PART 2: CHAPTER OUTLINE
      - Create an outline of exactly ${estimatedChapters} chapters based on the Source Material flow.
      - Ensure the narrative arc follows the provided text but optimized for a Best-Seller pace.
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
      - Protagonist concept (or Author/Guide voice for non-fiction).
      - Antagonist concept (or The Problem/Challenge for non-fiction).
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

  try {
    const response = await retryOperation<GenerateContentResponse>(() => ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: sourceMaterial ? 0.3 : 0.8,
      },
    }));

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error generating structure:", error);
    throw error;
  }
};

const getGenreSpecificInstructions = (genre: Genre): string => {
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
    - drive the plot forward through action and conflict.
  `;
};

export const generateChapterContentStream = async (
  chapter: ChapterOutline,
  bible: WorldBible,
  genre: Genre,
  title: string,
  language: string,
  thinkingBudget: number, 
  previousChapterSummary?: string,
  sourceMaterial?: string
) => {
  const ai = getAiClient();
  
  const styleInstructions = getGenreSpecificInstructions(genre);
  const isChildren = genre === Genre.CHILDREN;

  const wordCountInstruction = isChildren 
    ? "- Write approximately 300-500 words MAX. Keep it concise for a visual storybook format." 
    : "- Write approximately 2000-2500 words. Go deep into detail.";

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
      - STRICT FIDELITY: Do NOT invent events or facts that contradict the source. Your job is style and structure, not invention of facts.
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

  try {
    const responseStream = await retryOperation<AsyncIterable<GenerateContentResponse>>(() => ai.models.generateContentStream({
      model: writerModelName,
      contents: prompt,
      config: {
        thinkingConfig: {
            thinkingBudget: thinkingBudget
        }
      }
    }) as any);
    return responseStream;
  } catch (error) {
    console.error("Error streaming chapter:", error);
    throw error;
  }
};

/**
 * Step 4b: Generate Chapter Illustration
 * RETURNS: { data: string, prompt: string } to allow future regeneration/editing.
 */
export const generateChapterIllustration = async (
  title: string,
  description: string,
  genre: Genre,
  thinkingLevel: ThinkingLevel
): Promise<{ data: string; prompt: string } | undefined> => {
  const ai = getAiClient();
  
  let artStyle = "cinematic, detailed, atmospheric, full color";
  
  if (genre === Genre.CHILDREN) {
    artStyle = "children's book illustration, vibrant colors, whimsical, cute style, soft lighting, highly detailed but clean";
  }

  if (thinkingLevel === 'MASTERPIECE') {
    artStyle += ", award winning, masterpiece, intricate details, hyper-realistic lighting";
  } else if (thinkingLevel === 'FAST') {
    artStyle += ", digital art, concept art";
  }

  const prompt = `
    Create a high-quality book illustration for a chapter titled "${title}". 
    Genre: ${genre}. 
    Scene description: ${description}.
    Art Style: ${artStyle}. 
    No text in the image.
  `;

  try {
    const response = await retryOperation<GenerateContentResponse>(() => ai.models.generateContent({
      model: imageModelName,
      contents: prompt,
    }));

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return {
              data: part.inlineData.data,
              prompt: prompt
          };
        }
      }
    }
    return undefined;
  } catch (error) {
    console.error("Error generating illustration:", error);
    return undefined;
  }
};

/**
 * Regenerate Illustration from a specific prompt (edited by user)
 */
export const regenerateIllustration = async (prompt: string): Promise<string | undefined> => {
    const ai = getAiClient();
    try {
        const response = await retryOperation<GenerateContentResponse>(() => ai.models.generateContent({
            model: imageModelName,
            contents: prompt,
        }));

        if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData && part.inlineData.data) {
                    return part.inlineData.data;
                }
            }
        }
        return undefined;
    } catch (error) {
        console.error("Error regenerating illustration:", error);
        throw error;
    }
};

export const generateBookCover = async (
  title: string,
  genre: Genre,
  thinkingLevel: ThinkingLevel
): Promise<string | undefined> => {
  const ai = getAiClient();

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

  try {
    const response = await retryOperation<GenerateContentResponse>(() => ai.models.generateContent({
      model: imageModelName,
      contents: prompt,
    }));

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return part.inlineData.data;
        }
      }
    }
    return undefined;
  } catch (error) {
    console.error("Error generating cover:", error);
    return undefined;
  }
};
