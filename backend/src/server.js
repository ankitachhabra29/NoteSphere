import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDB } from "./config/db.js";
import notesRoutes from "./routes/noteRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import memoryRoutes from "./routes/memoryRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import ratelimiter from "./middleware/rateLimiter.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
const backendDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

if (process.env.NODE_ENV !== "production") {
  app.use(cors({ origin: [/^http:\/\/(localhost|127\.0\.0\.1):517\d+$/] }));
}

app.use(express.json({ limit: "1mb" }));
app.use(ratelimiter);
app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});
app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/memories", memoryRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/ai", aiRoutes);
app.use("/uploads", express.static(path.join(backendDirectory, "uploads")));

if (process.env.NODE_ENV === "production") {
  const frontendDirectory = path.resolve(backendDirectory, "../frontend/dist");
  app.use(express.static(frontendDirectory));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(frontendDirectory, "index.html"));
  });
}

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`NoteSphere API listening on port ${PORT}`);
  });
});
