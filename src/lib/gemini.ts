import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface VerificationResult {
  status: "REAL" | "FAKE" | "NOT_FOUND";
  confidence: number;
  explanation: string;
  sources: { title: string; url: string }[];
  corrections?: string;
  mismatchedClaims?: { claim: string; reality: string }[];
}

export async function verifyNews(input: {
  headline?: string;
  content?: string;
  url?: string;
  image?: string; // base64
}): Promise<VerificationResult> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    You are a professional fact-checker like Reuters or BBC.
    Verify the following news input for accuracy.
    
    Inputs:
    Headline: ${input.headline || "N/A"}
    Content: ${input.content || "N/A"}
    URL: ${input.url || "N/A"}
    
    Instructions:
    1. STRICTLY use Google Search to find verified sources.
    2. Do NOT guess. If no reliable information exists, return "NOT_FOUND".
    3. Determine if the news is REAL, FAKE, or NOT_FOUND.
    4. Provide a confidence percentage (0-100).
    5. List at least 2-3 verified sources with titles and URLs if found.
    6. If the news is FAKE:
       - Explain the truth and provide links to correct news.
       - Provide a "mismatchedClaims" array highlighting specific points where the input contradicts reality.
    7. AUTO-TRANSLATE: If the input is in Telugu, Hindi, Tamil, or any other language, translate it to English first for verification, then provide the response in English.
    
    Output Format (JSON):
    {
      "status": "REAL" | "FAKE" | "NOT_FOUND",
      "confidence": number,
      "explanation": "Brief reasoning",
      "sources": [{"title": "Source name", "url": "URL"}],
      "corrections": "The actual truth if news was fake",
      "mismatchedClaims": [{"claim": "What news said", "reality": "What actually happened"}]
    }
  `;

  const contents: any = [{ text: prompt }];
  if (input.image) {
    contents.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: input.image,
      },
    });
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts: contents.map((c: any) => (typeof c === "string" ? { text: c } : c)) },
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, enum: ["REAL", "FAKE", "NOT_FOUND"] },
            confidence: { type: Type.NUMBER },
            explanation: { type: Type.STRING },
            sources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  url: { type: Type.STRING },
                },
              },
            },
            corrections: { type: Type.STRING },
            mismatchedClaims: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  claim: { type: Type.STRING },
                  reality: { type: Type.STRING },
                },
              },
            },
          },
          required: ["status", "confidence", "explanation", "sources"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    return result;
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      status: "NOT_FOUND",
      confidence: 0,
      explanation: "Failed to connect to verification services.",
      sources: [],
    };
  }
}
