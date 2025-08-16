import { GoogleGenAI, Type } from "@google/genai";

// Extend the Window interface to include our custom property for the API key.
declare global {
  interface Window {
    GEMINI_API_KEY?: string;
  }
}

let ai: GoogleGenAI | null = null;
const apiKey = window.GEMINI_API_KEY;

if (apiKey && apiKey !== '' && apiKey !== 'YOUR_API_KEY_HERE') {
  ai = new GoogleGenAI({ apiKey });
} else {
  console.error("Gemini API Key not found or is a placeholder. AI features will be disabled.");
}

export async function generateCookieStory(prompt: string): Promise<{ name: string; description: string; }> {
    if (!ai) {
      console.error("Gemini AI not initialized. Using fallback story.");
      return { name: "Cosmic Crumb", description: "A cookie that fell from the stars, only to be baked by destiny. (AI is offline)" };
    }
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Based on the following user description, invent a fun, epic name and a short, two-sentence description for a legendary cookie. User description: "${prompt}"`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        name: {
                            type: Type.STRING,
                            description: "The epic name for the cookie."
                        },
                        description: {
                            type: Type.STRING,
                            description: "A short, two-sentence epic description for the cookie."
                        },
                    },
                    required: ["name", "description"]
                },
            },
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText);

    } catch (error) {
        console.error("Error generating cookie story:", error);
        return { name: "Cosmic Crumb", description: "A cookie that fell from the stars, only to be baked by destiny." };
    }
}


export async function generateCookieImage(prompt: string): Promise<string> {
    if (!ai) {
      console.error("Gemini AI not initialized. Using fallback image.");
      return 'https://i.imgur.com/B4Y0b2j.png';
    }
    try {
        const fullPrompt = `A professional, delicious-looking photo of a single, freshly baked cookie. The cookie is "${prompt}". The cookie should be centered on a simple, clean, slightly out-of-focus background. Studio lighting, epic.`;
        
        const response = await ai.models.generateImages({
            model: 'imagen-3.0-generate-002',
            prompt: fullPrompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
                aspectRatio: '1:1',
            },
        });

        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/png;base64,${base64ImageBytes}`;

    } catch (error) {
        console.error("Error generating cookie image:", error);
        return 'https://i.imgur.com/B4Y0b2j.png';
    }
}