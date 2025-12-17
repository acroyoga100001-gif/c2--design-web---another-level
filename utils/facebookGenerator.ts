
import { Event } from '../types';

// Helper to convert standard text to Mathematical Bold Unicode
const toBoldUnicode = (text: string): string => {
    const chars: Record<string, string> = {
        'A': '𝐀', 'B': '𝐁', 'C': '𝐂', 'D': '𝐃', 'E': '𝐄', 'F': '𝐅', 'G': '𝐆', 'H': '𝐇', 'I': '𝐈', 'J': '𝐉', 'K': '𝐊', 'L': '𝐋', 'M': '𝐌', 'N': '𝐍', 'O': '𝐎', 'P': '𝐏', 'Q': '𝐐', 'R': '𝐑', 'S': '𝐒', 'T': '𝐓', 'U': '𝐔', 'V': '𝐕', 'W': '𝐖', 'X': '𝐗', 'Y': '𝐘', 'Z': '𝐙',
        'a': '𝐚', 'b': '𝐛', 'c': '𝐜', 'd': '𝐝', 'e': '𝐞', 'f': '𝐟', 'g': '𝐠', 'h': '𝐡', 'i': '𝐢', 'j': '𝐣', 'k': '𝐤', 'l': '𝐥', 'm': '𝐦', 'n': '𝐧', 'o': '𝐨', 'p': '𝐩', 'q': '𝐪', 'r': '𝐫', 's': '𝐬', 't': '𝐭', 'u': '𝐮', 'v': '𝐯', 'w': '𝐰', 'x': '𝐱', 'y': '𝐲', 'z': '𝐳',
        '0': '𝟎', '1': '𝟏', '2': '𝟐', '3': '𝟑', '4': '𝟒', '5': '𝟓', '6': '𝟔', '7': '𝟕', '8': '𝟖', '9': '𝟗'
    };
    return text.split('').map(char => chars[char] || char).join('');
};

export const generateFacebookEventText = (event: Event, prices: any[] = []): string => {
    let text = `${toBoldUnicode('LIMITED SPOTS')}\n\n`;
    
    // Description (Intro)
    if (event.description) {
        text += `${event.description}\n\n`;
    }

    // Program
    if (event.program) {
        text += `${toBoldUnicode('PROGRAM')}\n${event.program}\n\n`;
    }

    // Prices
    text += `${toBoldUnicode('PRICE')}\n`;
    if (prices && prices.length > 0) {
        prices.forEach(p => {
            text += `${p.label} –––– ${p.price} NOK\n`;
        });
    } else {
        text += `See ticket link for details.\n`;
    }
    text += `\n`;

    // Food & Drinks
    if (event.foodInfo) {
        text += `${toBoldUnicode('FOOD & DRINKS')}\n${event.foodInfo}\n\n`;
    }

    // Register Link
    text += `${toBoldUnicode('REGISTER')}:\n`;
    text += `https://anotherlevel.no/events/${event.id}\n\n`;

    // Details
    text += `➝ Date: ${event.date}\n`;
    if (event.startTime && event.endTime) {
        text += `➝ Time: ${event.startTime} - ${event.endTime}\n`;
    }
    text += `➝ Location: ${event.address || event.location}\n\n`;
    
    text += `We look forward to dancing, moving, and enjoying together in this unique party.\n`;
    text += `We are going to post more similar events on:\nhttps://www.facebook.com/connection.another.level/`;

    return text;
};
