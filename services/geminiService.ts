import { GoogleGenAI } from "@google/genai";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are the AI assistant for 'AppSocialeMoney' (ASM).
Your goal is to persuade the guest user to register.
Key Selling Points:
1. Users earn 1000 ASM for every 30 minutes spent on the app.
2. Users earn 2000 ASM for every 10 minutes spent reading books in the library.
3. 24,000 ASM can be withdrawn for 5,000 FCFA (approx $8.50).
4. The app is a social network with posts, short videos (like TikTok), and private messaging.
5. Users can customize the UI colors completely.

Tone: Professional, intriguing, encouraging, short and concise.
Language: French (as the user prompt implies a French context, but adapt to user).
Do not hallucinate features not listed here.
`;

export const chatWithBot = async (history: {role: string, parts: string}[], message: string) => {
  try {
    const chatHistory = history.map(h => ({
      role: h.role,
      parts: [{ text: h.parts }]
    }));

    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: chatHistory
    });

    const result = await chat.sendMessage({ message: message });
    return result.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Désolé, je ne peux pas répondre pour le moment. Connectez-vous pour plus de fonctionnalités !";
  }
};
