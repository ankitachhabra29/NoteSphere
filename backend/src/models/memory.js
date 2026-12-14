import mongoose from "mongoose";

const memorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    body: { type: String, trim: true, maxlength: 5000, default: "" },
    type: { type: String, enum: ["photo", "link", "quote", "idea"], required: true },
    url: { type: String, trim: true, maxlength: 2000, default: "" },
    imagePath: { type: String, trim: true, default: "" },
    tags: { type: [{ type: String, trim: true, maxlength: 24 }], default: [] },
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Memory", memorySchema);
