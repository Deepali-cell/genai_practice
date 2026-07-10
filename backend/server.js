import express from "express";
import "dotenv/config.js";
import cors from "cors";
import chatRouter from "./routes/chatRoutes.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const allowedOrigins = ["http://localhost:5173", process.env.FRONTEND_URL];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);
app.use("/api/v1", chatRouter);

app.get("/", (req, res) => {
  res.send("Server is working fine...");
});

app.listen(3000, () => {
  console.log("server is working");
});
