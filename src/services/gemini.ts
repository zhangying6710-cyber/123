import { GoogleGenAI, Modality, Type } from "@google/genai";
import { CharacterInfo } from "../types";

const apiKey = process.env.GEMINI_API_KEY || '';

export const generateCharacterData = async (category: string): Promise<CharacterInfo[]> => {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `为"${category}"类别生成5个适合儿童学习的常用汉字。返回JSON数组。`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            character: { type: Type.STRING },
            pinyin: { type: Type.STRING },
            meaning: { type: Type.STRING },
            example: { type: Type.STRING },
            category: { type: Type.STRING },
          },
          required: ["character", "pinyin", "meaning", "example", "category"],
        },
      },
    },
  });

  return JSON.parse(response.text || "[]");
};

export const generateIllustration = async (character: string, meaning: string): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `A simple, cute, colorful cartoon illustration for children representing the Chinese character "${character}" which means "${meaning}". White background, high quality, sticker style.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } catch (error) {
    console.error("Image generation failed:", error);
  }
  return null;
};

export const generateSpeech = async (text: string): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `读这个字：${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return `data:audio/mpeg;base64,${base64Audio}`;
    }
  } catch (error) {
    console.error("Speech generation failed:", error);
  }
  return null;
};
