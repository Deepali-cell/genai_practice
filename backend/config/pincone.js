import { Pinecone } from "@pinecone-database/pinecone";
import "dotenv/config.js";

// vector db
export const pc = new Pinecone({
  apiKey: process.env.PINCONE_API_KEY,
});

export const index = pc.index("rag-project");
