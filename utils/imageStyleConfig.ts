/**
 * IMAGE STYLE CONFIGURATION
 * 
 * This file defines the base style characteristics that ALL images in the project must have.
 * These characteristics are automatically applied to every image generation request.
 */

export interface ImageStyleCharacteristics {
  baseStyle: string;
  colorPalette: string;
  lighting: string;
  composition: string;
  mood: string;
  technical: string;
}

/**
 * Base style characteristics for ALL images in the project
 */
export const BASE_IMAGE_STYLE: ImageStyleCharacteristics = {
  baseStyle: "Silhouette style, atmospheric mood, ethereal lighting, soft focus, editorial composition",
  colorPalette: "Teal and purple color palette, pastel tones, soft gradients",
  lighting: "Ethereal lighting, soft focus, dreamy atmosphere, high-key lighting when appropriate",
  composition: "Editorial composition, clean backgrounds, elegant framing",
  mood: "Atmospheric, spiritual, warm, welcoming, high-end, elegant",
  technical: "Photorealistic, high quality, 4k, cinematic lighting"
};

/**
 * Type-specific style enhancements
 */
export const TYPE_SPECIFIC_STYLES: Record<string, string> = {
  HERO: "Wide angle, atmospheric, ethereal, soft focus, pastel tones, cinematic wide shot",
  CARD: "Focused subject, beautiful composition, clean background, editorial style, elegant framing",
  FB_EVENT: "Silhouette style, atmospheric mood, teal and purple color palette, ethereal lighting, soft focus, editorial composition",
  FB_POST: "Silhouette style, atmospheric mood, teal and purple color palette, ethereal lighting, soft focus, editorial composition",
  IG_REEL: "Silhouette style, atmospheric mood, teal and purple color palette, ethereal lighting, soft focus, editorial composition, vertical format optimized",
  STORY: "Silhouette style, atmospheric mood, teal and purple color palette, ethereal lighting, soft focus, editorial composition, vertical format optimized",
  FLYER: "Silhouette style, atmospheric mood, teal and purple color palette, ethereal lighting, soft focus, editorial composition, print-ready quality",
  EMAIL: "Silhouette style, atmospheric mood, teal and purple color palette, ethereal lighting, soft focus, editorial composition, email-optimized"
};

/**
 * Builds a complete style prompt by combining base style with type-specific enhancements
 */
export function buildImageStylePrompt(type: string, userDescription: string): string {
  const baseStyle = BASE_IMAGE_STYLE.baseStyle;
  const colorPalette = BASE_IMAGE_STYLE.colorPalette;
  const lighting = BASE_IMAGE_STYLE.lighting;
  const composition = BASE_IMAGE_STYLE.composition;
  const mood = BASE_IMAGE_STYLE.mood;
  const technical = BASE_IMAGE_STYLE.technical;
  
  const typeSpecific = TYPE_SPECIFIC_STYLES[type] || "";
  
  // Combine all style elements
  const styleElements = [
    technical,
    baseStyle,
    colorPalette,
    lighting,
    composition,
    mood,
    typeSpecific
  ].filter(Boolean).join(". ");
  
  // Return: User description + Style elements
  return `${userDescription}. Style: ${styleElements}.`;
}

/**
 * Applies base style characteristics to any image prompt
 * This ensures consistency across all images
 */
export function applyBaseStyleToPrompt(userPrompt: string, type: string = "CARD"): string {
  // Check if the prompt already contains style keywords (to avoid duplication)
  const hasStyleKeywords = 
    /silhouette|atmospheric|teal|purple|ethereal|soft focus|editorial/i.test(userPrompt);
  
  if (hasStyleKeywords) {
    // If style keywords are present, just ensure base characteristics are mentioned
    return buildImageStylePrompt(type, userPrompt);
  }
  
  // Otherwise, apply full base style
  return buildImageStylePrompt(type, userPrompt);
}

/**
 * Gets the base style string for API calls
 */
export function getBaseStyleString(type: string = "CARD"): string {
  const baseStyle = BASE_IMAGE_STYLE.baseStyle;
  const colorPalette = BASE_IMAGE_STYLE.colorPalette;
  const lighting = BASE_IMAGE_STYLE.lighting;
  const composition = BASE_IMAGE_STYLE.composition;
  const mood = BASE_IMAGE_STYLE.mood;
  const technical = BASE_IMAGE_STYLE.technical;
  
  const typeSpecific = TYPE_SPECIFIC_STYLES[type] || "";
  
  return [
    technical,
    baseStyle,
    colorPalette,
    lighting,
    composition,
    mood,
    typeSpecific
  ].filter(Boolean).join(". ");
}






