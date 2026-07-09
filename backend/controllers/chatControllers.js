import { generate, myCache } from "../services/ai.service.js";
import { generateRAGAnswer } from "../services/document.search.service.js";
import { loadDocument } from "../services/document.service.js";

export async function generateAiResponse(req, res) {
  try {
    const { query, threadId } = req.body;
    const result = await generate(query, threadId);

    return res.json({
      success: true,
      message:
        "Query received successfully . Now server will process your request. Please wait ",
      result,
    });
  } catch (error) {
    console.log("some backend error...");
    return res.json({
      success: false,
      message: "Some backend error while processing your query",
    });
  }
}

export async function getAllChats(req, res) {
  try {
    const threadIds = myCache.keys();

    const chats = threadIds.map((threadId) => {
      const messages = myCache.get(threadId);

      const firstUserMessage = messages.find((msg) => msg.role === "user");

      return {
        threadId,
        title: firstUserMessage?.content || "New Chat",
      };
    });

    return res.json({
      success: true,
      chats,
    });
  } catch (error) {
    console.log("some backend error...");
    return res.json({
      success: false,
      message: "Some backend error while processing your query",
    });
  }
}

export async function getChatById(req, res) {
  try {
    const { threadId } = req.params;

    const messages = myCache.get(threadId) || [];
    console.log(messages);

    if (!messages) {
      return res.json({
        success: false,
        message: "Chat not found",
      });
    }

    return res.json({
      success: true,
      messages,
    });
  } catch (error) {
    console.log("some backend error...");
    return res.json({
      success: false,
      message: "Some backend error while processing your query",
    });
  }
}

export async function documentSearch(req, res) {
  try {
    const { query } = req.body;
    const result = await generateRAGAnswer(query);

    return res.json({
      success: true,
      message:
        "Query received successfully . Now server will process your request. Please wait ",
      result,
    });
  } catch (error) {
    console.log("some backend error...");
    return res.json({
      success: false,
      message: "Some backend error while processing your query",
    });
  }
}

export async function uploadDocument(req, res) {
  try {
    const filePath = req.file.path;

    await loadDocument(filePath);

    res.json({
      success: true,
      message: "Document loaded successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Error loading document",
    });
  }
}
