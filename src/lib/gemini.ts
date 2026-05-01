import { GoogleGenAI, Type } from "@google/genai";
import { Lead } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function getLeadInsights(lead: Lead) {
  if (!process.env.GEMINI_API_KEY) {
    return {
      summary: "API Key not configured for AI insights.",
      score: lead.score || 50,
      suggestions: ["Configure Gemini API Key in secrets."]
    };
  }

  const prompt = `Analyze this lead for an abroad education consultancy:
  Name: ${lead.name}
  Target Destination: ${lead.destination}
  Course: ${lead.course}
  Visa Type: ${lead.visaType}
  Lead Source: ${lead.leadSource}
  Qualification: ${lead.qualification}
  English Test Score: ${lead.englishTestScore}
  NEET Score: ${lead.neetScore}
  City: ${lead.city}
  Budget: ${lead.budget}
  Current Status: ${lead.status}
  Notes: ${lead.notes}
  Last Contact: ${lead.lastFollowUpDate}
  Next Planned Contact: ${lead.nextFollowUpDate}

  Provide a concise summary of their profile, an conversion probability score (0-100), and 3 actionable suggestions for the counselor.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            score: { type: Type.NUMBER },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["summary", "score", "suggestions"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result;
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return {
      summary: "Error generating insights.",
      score: 50,
      suggestions: ["Check connection or retry."]
    };
  }
}
