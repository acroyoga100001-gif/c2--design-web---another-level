export async function rewriteTextWithAI(currentText: string, instruction?: string, contextMode: boolean = false): Promise<string> {
    try {
        const response = await fetch('/api/text/rewrite', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentText, instruction, contextMode })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to generate text');
        }

        const data = await response.json();
        return data.text;
    } catch (error) {
        console.error("AI Text Generation Error:", error);
        throw error;
    }
}