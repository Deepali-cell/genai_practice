import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

export async function getDocumentChunks(
  filePath,
  chunkSize = 1000,
  chunkOverlap = 100,
) {
  try {
    const loader = new PDFLoader(filePath, { splitPages: false });
    const docs = await loader.load();

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: chunkSize,
      chunkOverlap: chunkOverlap,
    });

    const chunks = await splitter.splitDocuments(docs);

    return chunks;
  } catch (error) {
    console.error("❌ Error loading or splitting document:", error);
    throw error;
  }
}
