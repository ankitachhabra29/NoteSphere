import express from "express";
import Note from "../models/note.js";
import StudySession from "../models/studySession.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const year = Number(req.query.year) || new Date().getFullYear();
  const from = new Date(Date.UTC(year, 0, 1));
  const to = new Date(Date.UTC(year + 1, 0, 1));
  const [noteDays, sessions] = await Promise.all([
    Note.aggregate([
      { $match: { user: req.user._id, createdAt: { $gte: from, $lt: to } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } }, count: { $sum: 1 } } },
    ]),
    StudySession.find({ user: req.user._id, startedAt: { $gte: from, $lt: to }, endedAt: { $ne: null } }).select("startedAt durationSeconds"),
  ]);

  const days = new Map(noteDays.map((day) => [day._id, { notes: day.count, minutes: 0 }]));
  for (const session of sessions) {
    const key = session.startedAt.toISOString().slice(0, 10);
    const day = days.get(key) || { notes: 0, minutes: 0 };
    day.minutes += Math.round(session.durationSeconds / 60);
    days.set(key, day);
  }
  res.json({ year, days: Object.fromEntries(days) });
});

router.get("/study/active", async (req, res) => {
  const session = await StudySession.findOne({ user: req.user._id, endedAt: null }).sort({ startedAt: -1 });
  res.json({ session });
});

router.post("/study/start", async (req, res) => {
  const existing = await StudySession.findOne({ user: req.user._id, endedAt: null });
  if (existing) return res.status(409).json({ message: "A study timer is already running", session: existing });
  const session = await StudySession.create({ user: req.user._id, startedAt: new Date() });
  res.status(201).json({ session });
});

router.post("/study/stop", async (req, res) => {
  const session = await StudySession.findOne({ user: req.user._id, endedAt: null }).sort({ startedAt: -1 });
  if (!session) return res.status(404).json({ message: "No active study timer" });
  session.endedAt = new Date();
  session.durationSeconds = Math.max(0, Math.floor((session.endedAt - session.startedAt) / 1000));
  await session.save();
  res.json({ session });
});

export default router;
