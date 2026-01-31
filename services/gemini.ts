import { GoogleGenAI, Type } from "@google/genai";
import { PoemRequest, PoemResponse } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generatePoem = async (request: PoemRequest): Promise<PoemResponse> => {
  const model = "gemini-3-pro-preview";

  const rhymeInstruction = request.rhyme 
    ? `4. الالتزام بقافية موحدة تنتهي بحرف "${request.rhyme}".` 
    : '';

  const prompt = `
    أنت شاعر عربي فحل، متمكن من اللغة والبلاغة والعروض.
    المطلوب: كتابة شعر عمودي عربي فصيح.
    
    الموضوع: ${request.topic}
    الأسلوب: ${request.style}
    الهيكل المطلوب: ${request.structure}
    
    شروط صارمة:
    1. الالتزام التام بالوزن الشعري (البحور الخليلية).
    2. الالتزام بالقيمة البلاغية العالية (صور بيانية، طباق، جناس، عمق في المعنى).
    3. أن تكون اللغة جزلة وقوية ومؤثرة.
    ${rhymeInstruction}
    
    أخرج النتيجة بتنسيق JSON حصراً.
  `;

  // Determine temperature based on creativity level
  let temperature = 0.8;
  if (request.creativity === 'conservative') temperature = 0.5;
  if (request.creativity === 'imaginative') temperature = 1.1;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        temperature: temperature,
        topK: 40,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Title of the poem" },
            meter: { type: Type.STRING, description: "The poetic meter used (e.g., Al-Bahr Al-Kamil)" },
            verses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  firstHemistich: { type: Type.STRING, description: "First half of the verse (Sadr)" },
                  secondHemistich: { type: Type.STRING, description: "Second half of the verse (Ajuz)" },
                }
              }
            },
            explanation: { type: Type.STRING, description: "A brief rhetorical analysis explaining the depth and imagery used." }
          },
          required: ["title", "meter", "verses", "explanation"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const parsed = JSON.parse(text);

    // Enrich response with ID and Date on the client side (or service layer)
    return {
      ...parsed,
      id: crypto.randomUUID(),
      date: new Date().toISOString()
    } as PoemResponse;

  } catch (error) {
    console.error("Error generating poem:", error);
    throw error;
  }
};