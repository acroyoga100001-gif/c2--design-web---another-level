/**
 * Language Detection Utility
 * Detects if a text is in Spanish
 */

export function detectLanguage(text: string): 'es' | 'en' | 'unknown' {
  if (!text || text.trim().length === 0) {
    return 'unknown';
  }

  // Common Spanish words and patterns
  const spanishIndicators = [
    /\b(el|la|los|las|un|una|unos|unas)\b/gi,
    /\b(es|son|está|están|fue|fueron)\b/gi,
    /\b(con|por|para|de|del|al|en)\b/gi,
    /\b(que|qué|cómo|cuándo|dónde|quién)\b/gi,
    /\b(y|o|pero|si|no|sí)\b/gi,
    /\b(también|más|muy|mucho|mucha|muchos|muchas)\b/gi,
    /\b(este|esta|estos|estas|ese|esa|esos|esas)\b/gi,
    /\b(nosotros|nosotras|ellos|ellas|vosotros|vosotras)\b/gi,
    /\b(tú|usted|ustedes|él|ella)\b/gi,
    /[áéíóúñüÁÉÍÓÚÑÜ]/g, // Spanish accented characters
  ];

  // Common English words
  const englishIndicators = [
    /\b(the|a|an)\b/gi,
    /\b(is|are|was|were|be|been|being)\b/gi,
    /\b(with|by|for|of|to|in|on|at)\b/gi,
    /\b(what|how|when|where|who|which|why)\b/gi,
    /\b(and|or|but|if|not|yes|no)\b/gi,
    /\b(also|more|very|much|many|most)\b/gi,
    /\b(this|that|these|those)\b/gi,
    /\b(we|they|you|he|she|it)\b/gi,
  ];

  let spanishScore = 0;
  let englishScore = 0;

  // Count Spanish indicators
  spanishIndicators.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) {
      spanishScore += matches.length;
    }
  });

  // Count English indicators
  englishIndicators.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) {
      englishScore += matches.length;
    }
  });

  // Check for Spanish accented characters (strong indicator)
  const hasSpanishChars = /[áéíóúñüÁÉÍÓÚÑÜ]/.test(text);

  // If text has Spanish characters, boost Spanish score
  if (hasSpanishChars) {
    spanishScore += 5;
  }

  // Determine language based on scores
  if (spanishScore > englishScore && spanishScore > 2) {
    return 'es';
  } else if (englishScore > spanishScore && englishScore > 2) {
    return 'en';
  }

  // Default to unknown if scores are too close or too low
  return 'unknown';
}

/**
 * Checks if a text is likely in Spanish
 */
export function isSpanish(text: string): boolean {
  return detectLanguage(text) === 'es';
}

/**
 * Gets the English equivalent ID for a Spanish ID
 * Convention: 
 * - If ID ends with '_es', replace with '_en'
 * - If ID doesn't have language suffix, create '_en' version
 * - This ensures Spanish and English versions are stored separately
 */
export function getEnglishId(spanishId: string): string {
  // If ID ends with '_es', replace with '_en'
  if (spanishId.endsWith('_es')) {
    return spanishId.replace(/_es$/, '_en');
  }

  // If ID doesn't have a language suffix, create an English version
  // This allows both languages to coexist
  return `${spanishId}_en`;
}

/**
 * Gets the Spanish equivalent ID for an English ID
 */
export function getSpanishId(englishId: string): string {
  if (englishId.endsWith('_en')) {
    return englishId.replace(/_en$/, '_es');
  }

  // If ID doesn't have a language suffix, create a Spanish version
  return `${englishId}_es`;
}

