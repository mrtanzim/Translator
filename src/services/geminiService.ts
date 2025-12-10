import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants/index";
import { TranslationResult } from "../types/index";

// Safely access process.env for web environment compatibility
const getApiKey = () => {
  try {
    // @ts-ignore
    if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
      // @ts-ignore
      return process.env.API_KEY;
    }
  } catch (e) {
    console.warn("Could not access process.env");
  }
  return "";
};

const apiKey = getApiKey();
// Initialize with a fallback to prevent crash, but calls will fail if key is missing
const ai = new GoogleGenAI({ apiKey: apiKey || "MISSING_KEY" });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    detected_language: { type: Type.STRING },
    detected_language_name: { type: Type.STRING },
    target_language: { type: Type.STRING },
    target_language_name: { type: Type.STRING },
    confidence: { type: Type.STRING },
    tone_detected: { type: Type.STRING },
    text_type: { type: Type.STRING },
    translations: {
      type: Type.OBJECT,
      properties: {
        primary: { type: Type.STRING },
        alternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
        formal_version: { type: Type.STRING },
        casual_version: { type: Type.STRING }
      },
      required: ["primary", "alternatives"]
    },
    synonyms: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          usage: { type: Type.STRING },
          context: { type: Type.STRING }
        }
      }
    },
    antonyms: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          usage: { type: Type.STRING }
        }
      }
    },
    improvements: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          suggestion: { type: Type.STRING },
          reason: { type: Type.STRING },
          better_than_original: { type: Type.STRING }
        }
      }
    },
    grammar_check: {
      type: Type.OBJECT,
      properties: {
        has_errors: { type: Type.BOOLEAN },
        errors: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              original: { type: Type.STRING },
              corrected: { type: Type.STRING },
              explanation: { type: Type.STRING }
            }
          }
        }
      }
    },
    definitions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          part_of_speech: { type: Type.STRING },
          meanings: { type: Type.ARRAY, items: { type: Type.STRING } },
          etymology: { type: Type.STRING }
        }
      }
    },
    pronunciation: {
      type: Type.OBJECT,
      properties: {
        ipa: { type: Type.STRING },
        phonetic: { type: Type.STRING },
        audio_guide: { type: Type.STRING }
      }
    },
    example_sentences: { type: Type.ARRAY, items: { type: Type.STRING } },
    cultural_notes: { type: Type.STRING },
    related_words: { type: Type.ARRAY, items: { type: Type.STRING } },
    difficulty_level: { type: Type.STRING },
    usage_frequency: { type: Type.STRING }
  },
  required: ["detected_language", "translations"]
};

export const translateText = async (
  text: string,
  targetLang: string,
  base64Image?: string
): Promise<TranslationResult> => {
  if (!apiKey || apiKey === "MISSING_KEY") {
    throw new Error("API Key is missing. Please check your configuration.");
  }

  try {
    const model = "gemini-2.5-flash";
    const parts: any[] = [];

    if (base64Image) {
      // Clean base64 string if it contains metadata header
      const cleanBase64 = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;
      
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: cleanBase64
        }
      });
      parts.push({
        text: `Analyze this image. If it contains text, OCR and translate to ${targetLang}. If not, describe it in ${targetLang}. Return strictly JSON.`
      });
    } else {
      parts.push({
        text: `Translate this to ${targetLang}: "${text}"`
      });
    }

    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.3,
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("Empty response from AI");

    return JSON.parse(resultText) as TranslationResult;
  } catch (error: any) {
    console.error("Translation Error:", error);
    if (error.message?.includes("fetch")) {
      throw new Error("Network error. Please check your internet connection.");
    }
    throw new Error(error.message || "Translation failed");
  }
};