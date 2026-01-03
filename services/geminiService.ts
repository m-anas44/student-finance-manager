
import { GoogleGenAI } from "@google/genai";
import { Transaction, Budget } from "../types";

// Always use the required initialization format with process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialAdvice = async (transactions: Transaction[], budgets: Budget[]) => {
  const prompt = `
    As a professional financial advisor specializing in university student life, 
    analyze the following financial data and provide 3-4 actionable tips to save money 
    or manage budgets better. 
    
    Data:
    Recent Transactions: ${JSON.stringify(transactions.slice(0, 10))}
    Current Budgets: ${JSON.stringify(budgets)}
    
    Tone: Encouraging, practical, and student-focused. 
    Keep it concise. Use Markdown for formatting.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    // Access response.text property directly.
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble analyzing your finances right now. Please try again later!";
  }
};

export const chatWithAdvisor = async (history: { role: 'user' | 'model', text: string }[], userMessage: string) => {
  try {
    // Structure contents as an array of Content objects and move system prompt to config.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...history.map(h => ({
          role: h.role === 'model' ? 'model' : 'user',
          parts: [{ text: h.text }]
        })),
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction: "You are StudentStash Advisor, a friendly expert on student personal finance. You help with budgeting for books, food, rent, and social life on a limited budget.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Chat Error:", error);
    return "Something went wrong in our conversation.";
  }
};
