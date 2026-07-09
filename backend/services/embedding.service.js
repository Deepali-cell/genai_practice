import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import { embeddingModel } from "../config/gemini.js";

export async function getEmbedding(text) {
  try {
    const embeddingResponse = await embeddingModel.models.embedContent({
      model: "gemini-embedding-2",
      contents: text,
    });

    return embeddingResponse.embeddings[0].values;
  } catch (error) {
    console.error("❌ Error generating embedding:", error);
    throw error;
  }
}
