import express from "express";
import {
  documentSearch,
  generateAiResponse,
  getAllChats,
  getChatById,
  uploadDocument,
} from "../controllers/chatControllers.js";
import { upload } from "../middleware/uploads.js";

const chatRouter = express.Router();

chatRouter.post("/chat", generateAiResponse);
chatRouter.get("/allchats", getAllChats);
chatRouter.get("/chat/:threadId", getChatById);
chatRouter.post("/document/search", documentSearch);
chatRouter.post("/upload", upload.single("pdf"), uploadDocument);

export default chatRouter;
