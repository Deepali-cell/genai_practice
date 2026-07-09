import express from "express";
import "dotenv/config.js";
import cors from "cors";
import chatRouter from "./routes/chatRoutes.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use("/api/v1", chatRouter);

app.get("/", (req, res) => {
  res.send("Server is working fine...");
});

app.listen(3000, () => {
  console.log("server is working");
});
