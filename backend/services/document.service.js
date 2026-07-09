import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { getDocumentChunks } from "./chunks.service.js";
import { getEmbedding } from "./embedding.service.js";
import { index } from "../config/pincone.js";

export async function loadDocument(filePath) {
  const chunks = await getDocumentChunks(filePath);

  // Safety check: ensure we actually parsed chunks from the PDF
  if (!chunks || chunks.length === 0) {
    console.error(
      "❌ No chunks generated from the document. Is the PDF empty or unreadable?",
    );
    return;
  }

  // Build the list of records
  const records = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];

    try {
      const vector = await getEmbedding(chunk.pageContent);

      records.push({
        id: `chunk-${i}`,
        values: vector,
        metadata: {
          text: chunk.pageContent,
          source: chunk.metadata.source || filePath,
        },
      });
    } catch (embeddingError) {
      console.error(`❌ Failed to embed chunk ${i}:`, embeddingError.message);
    }
  }

  // Safety check: ensure we have elements to upload before calling Pinecone
  if (records.length === 0) {
    console.error(
      "❌ No records were successfully embedded. Skipping Pinecone upsert.",
    );
    return;
  }

  // Explicit object structure required by newer Pinecone SDKs
  try {
    await index.upsert({
      records: records,
    });
    console.log("✅ All embeddings stored successfully in Pinecone");
  } catch (pineconeError) {
    console.error("❌ Pinecone Upsert Error:", pineconeError);
  }
}
