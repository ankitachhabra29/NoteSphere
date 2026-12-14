import crypto from "node:crypto";
import express from "express";
import fs from "node:fs";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Memory from "../models/memory.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
const uploadDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");
fs.mkdirSync(uploadDirectory, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, uploadDirectory),
    filename: (_req, file, callback) => {
      const extension = file.mimetype === "image/png" ? ".png" : file.mimetype === "image/webp" ? ".webp" : ".jpg";
      callback(null, `${crypto.randomUUID()}${extension}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    callback(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype));
  },
});

router.use(requireAuth);

router.get("/", async (req, res) => {
  const memories = await Memory.find({ user: req.user._id }).sort({ pinned: -1, updatedAt: -1 });
  res.json(memories);
});

router.post("/upload", (req, res, next) => {
  upload.single("photo")(req, res, (error) => {
    if (error) return res.status(400).json({ message: error.code === "LIMIT_FILE_SIZE" ? "Photo must be 8 MB or smaller" : "Could not upload photo" });
    next();
  });
}, (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Choose a JPG, PNG, or WebP photo" });
  res.status(201).json({ imagePath: `/uploads/${req.file.filename}` });
});

router.post("/", async (req, res) => {
  try {
    const memory = await Memory.create({ ...req.body, user: req.user._id });
    res.status(201).json(memory);
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not save memory" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const updates = {};
    for (const field of ["title", "body", "type", "url", "imagePath", "tags", "pinned"]) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    const memory = await Memory.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, updates, { new: true, runValidators: true });
    if (!memory) return res.status(404).json({ message: "Memory not found" });
    res.json(memory);
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not update memory" });
  }
});

router.delete("/:id", async (req, res) => {
  const memory = await Memory.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!memory) return res.status(404).json({ message: "Memory not found" });
  res.json({ deleted: true });
});

export default router;
