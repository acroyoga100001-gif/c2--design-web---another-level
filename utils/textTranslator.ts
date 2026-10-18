/**
 * Text Translation Utility
 * Translates text from Spanish to English using the API
 */

export async function translateText(text: string, from: 'es' | 'en' = 'es', to: 'es' | 'en' = 'en'): Promise<string> {
  try {
    const response = await fetch('/api/text/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, from, to })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to translate text');
    }

    const data = await response.json();
    return data.translatedText || text;
  } catch (error) {
    console.error("Translation Error:", error);
    // Return original text if translation fails
    return text;
  }
}






