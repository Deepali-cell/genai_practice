import { GoogleGenAI } from "@google/genai";
import "dotenv/config.js";

// embedding model
export const embeddingModel = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
});
