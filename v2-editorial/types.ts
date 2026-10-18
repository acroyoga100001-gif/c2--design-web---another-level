
export enum Genre {
  FANTASY = "Fantasy",
  SCI_FI = "Science Fiction",
  THRILLER = "Thriller",
  ROMANCE = "Romance",
  MYSTERY = "Mystery / Crime",
  HORROR = "Horror",
  HISTORICAL = "Historical Fiction",
  SELF_HELP = "Personal Development",
  BUSINESS = "Business",
  BIOGRAPHY = "Biography",
  SCIENCE = "Science",
  CHILDREN = "Children's Literature",
}

export type ThinkingLevel = 'FAST' | 'DEEP' | 'MASTERPIECE';

export interface TitleOption {
  title: string;
  justification: string;
  rank: number; // 1-11 (11 is usually user's original)
  isOriginal?: boolean;
}

export interface BuyerPersona {
  id: string;
  type: 'enthusiast' | 'crisis'; // New field for classification
  name: string; // Archetype name
  description: string;
  motivation: string;
}

export interface StylePreferences {
  fontFamily: 'serif' | 'sans' | 'mono';
  fontSize: number; // Base size in px (e.g., 16, 18, 20)
  alignment: 'justify' | 'left';
}

export interface ChapterOutline {
  chapterNumber: number;
  title: string;
  description: string;
  hook: string;
  keyMoment: string;
  content?: string; // Filled during generation
  illustration?: string; // Base64 image data
  imagePrompt?: string; // The prompt used to generate the illustration
  isGenerated?: boolean;
}

export interface WorldBible {
  rules: string[];
  protagonist: string;
  antagonist: string;
  conflict: string;
}

export interface BookProject {
  id: string;
  originalTitle: string;
  authorName: string; // New
  authorBio: string; // New
  dedication?: string; // New field
  selectedTitle: TitleOption | null;
  genre: Genre;
  language: string; // Target language for the book
  pageCount: number;
  persona: BuyerPersona | null;
  bible: WorldBible | null;
  outline: ChapterOutline[];
  currentStep: number; // 1: Idea, 2: Persona, 3: Structure, 4: Generation, 5: Complete
  thinkingLevel: ThinkingLevel; // New field for Cognitive Depth preference
  coverImage?: string; // Base64 cover image
  coverPrompt?: string; 
  sourceMaterial?: string; // OPTIONAL: User provided raw text, notes, thesis, etc.
  stylePreferences: StylePreferences; // Typography settings
}