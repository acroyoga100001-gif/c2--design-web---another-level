import { Genre, TitleOption, BuyerPersona, WorldBible, ChapterOutline, ThinkingLevel } from '@/types';

const API_BASE = '/api/books';

export const analyzeMarketAndGenerateTitles = async (
  originalTitle: string,
  genre: Genre,
  pageCount: number,
  language: string
): Promise<TitleOption[]> => {
  const response = await fetch(`${API_BASE}/analyze-titles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ originalTitle, genre, pageCount, language }),
  });

  if (!response.ok) {
    throw new Error(`Failed to analyze titles: ${response.statusText}`);
  }

  return response.json();
};

export const generateBuyerPersonas = async (
  title: string,
  genre: Genre,
  language: string
): Promise<BuyerPersona[]> => {
  const response = await fetch(`${API_BASE}/generate-personas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, genre, language }),
  });

  if (!response.ok) {
    throw new Error(`Failed to generate personas: ${response.statusText}`);
  }

  return response.json();
};

export const generateStructure = async (
  title: string,
  genre: Genre,
  persona: BuyerPersona,
  pageCount: number,
  language: string,
  sourceMaterial?: string
): Promise<{ bible: WorldBible; outline: ChapterOutline[] }> => {
  const response = await fetch(`${API_BASE}/generate-structure`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, genre, persona, pageCount, language, sourceMaterial }),
  });

  if (!response.ok) {
    throw new Error(`Failed to generate structure: ${response.statusText}`);
  }

  return response.json();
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
): Promise<ReadableStream<Uint8Array>> => {
  const response = await fetch(`${API_BASE}/generate-chapter`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chapter,
      bible,
      genre,
      title,
      language,
      thinkingBudget,
      previousChapterSummary,
      sourceMaterial,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to generate chapter: ${response.statusText}`);
  }

  if (!response.body) {
    throw new Error('No response body');
  }

  return response.body;
};

export const generateChapterIllustration = async (
  title: string,
  description: string,
  genre: Genre,
  thinkingLevel: ThinkingLevel,
  customPrompt?: string
): Promise<{ data: string; prompt: string } | undefined> => {
  const response = await fetch(`${API_BASE}/generate-illustration`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description, genre, thinkingLevel, customPrompt }),
  });

  if (!response.ok) {
    throw new Error(`Failed to generate illustration: ${response.statusText}`);
  }

  const result = await response.json();
  return result.data ? result : undefined;
};

export const regenerateIllustration = async (prompt: string): Promise<string | undefined> => {
  const response = await fetch(`${API_BASE}/generate-illustration`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customPrompt: prompt }),
  });

  if (!response.ok) {
    throw new Error(`Failed to regenerate illustration: ${response.statusText}`);
  }

  const result = await response.json();
  return result.data;
};

export const generateBookCover = async (
  title: string,
  genre: Genre,
  thinkingLevel: ThinkingLevel
): Promise<string | undefined> => {
  const response = await fetch(`${API_BASE}/generate-cover`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, genre, thinkingLevel }),
  });

  if (!response.ok) {
    throw new Error(`Failed to generate cover: ${response.statusText}`);
  }

  const result = await response.json();
  return result.data;
};





