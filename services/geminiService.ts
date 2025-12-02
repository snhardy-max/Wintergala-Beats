import { GoogleGenAI, Type } from "@google/genai";
import { GeminiSongAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeSongRequest = async (rawInput: string): Promise<GeminiSongAnalysis> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze this song request: "${rawInput}". 
      1. Correct the artist and title to their official standard format.
      2. Determine if it is a real, existing song.
      3. Determine if it is generally considered a Winter, Christmas, or Holiday themed song.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            artist: { type: Type.STRING, description: "The corrected artist name" },
            title: { type: Type.STRING, description: "The corrected song title" },
            isWinterTheme: { type: Type.BOOLEAN, description: "True if related to winter/christmas" },
            isRealSong: { type: Type.BOOLEAN, description: "True if the AI recognizes this as a valid song" }
          },
          required: ["artist", "title", "isWinterTheme", "isRealSong"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from AI");
    }

    return JSON.parse(text) as GeminiSongAnalysis;

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    // Fallback if AI fails: assume input is just title, unknown artist
    return {
      artist: "Onbekend",
      title: rawInput,
      isWinterTheme: false,
      isRealSong: true // Optimistic fallback
    };
  }
};