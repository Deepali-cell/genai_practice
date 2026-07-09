import OpenAI from "openai";
import { Pinecone } from "@pinecone-database/pinecone";
import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import NodeCache from "node-cache";
import { getEmbedding } from "./embedding.service.js";
import { index } from "../config/pincone.js";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// ---------------- Tools (Vector DB Similarity Search) ----------------

async function searchCompanyDocs({ query }) {
  try {
    const queryVector = await getEmbedding(query);

    // 2. Pinecone se top 3 matching text chunks nikale
    const searchResults = await index.query({
      vector: queryVector,
      topK: 3,
      includeMetadata: true,
    });

    if (!searchResults.matches || searchResults.matches.length === 0) {
      return "No relevant context found in the uploaded documents.";
    }

    // 3. Saare chunks ka text combine karke LLM ko bhej diya
    const context = searchResults.matches
      .map((match) => match.metadata.text)
      .join("\n\n---\n\n");

    return context;
  } catch (error) {
    console.error("Error inside searchCompanyDocs tool:", error);
    return "Error fetching data from vector database.";
  }
}

// ---------------- LLM Agent Call ----------------

export async function generateRAGAnswer(query) {
  const messages = [
    {
      role: "system",
      content: `
You are an expert internal company AI assistant. 
Your only source of truth is the company documentation.

You have access to one tool:
1. search_company_docs(query) - Use this tool to look up internal files, guidelines, or knowledge base matching the user's question.

Rules:
- Always call search_company_docs first to get the correct context.
- Base your answers strictly on the context returned by the tool.
- If the tool doesn't return relevant info, answer politely that the information is not available in the documents. Do NOT make up facts.
`,
    },
  ];

  messages.push({ role: "user", content: query });

  let maxTries = 5;
  let count = 0;

  while (count <= maxTries) {
    count++;

    // Groq API Call
    const response = await client.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      temperature: 0,
      messages,
      tools: [
        {
          type: "function",
          function: {
            name: "search_company_docs",
            description:
              "Search internal company documentation, PDFs, and policies.",
            parameters: {
              type: "object",
              properties: {
                query: {
                  type: "string",
                  description:
                    "The core keyword or question to search in the vector DB",
                },
              },
              required: ["query"],
            },
          },
        },
      ],
      tool_choice: "auto",
    });

    const assistantMessage = response.choices[0].message;
    messages.push(assistantMessage);

    // Agar model ko lagta hai ki uske paas sufficient data aa gaya hai aur koi tool nahi chalana:
    if (
      !assistantMessage.tool_calls ||
      assistantMessage.tool_calls.length === 0
    ) {
      return assistantMessage.content;
    }

    // Tool calls execute karein
    for (const toolCall of assistantMessage.tool_calls) {
      const functionName = toolCall.function.name;
      const args = JSON.parse(toolCall.function.arguments);
      let toolResult = "";

      if (functionName === "search_company_docs") {
        toolResult = await searchCompanyDocs(args);
      } else {
        toolResult = "Unknown tool.";
      }

      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: toolResult,
      });
    }
  }

  return "I'm sorry, I encountered an issue pulling the document data. Please try again.";
}
