import Note from "../models/note.js";

export async function getAllNotes(req , res) {
  try {
    const notes = await Note.find({ user: req.user._id, deletedAt: null }).sort({createdAt: -1});
    res.status(200).json(notes);
  } catch (error) {
    console.error("error", error);
    res.status(500).json({ message: "internal issue" });
  }
}

export async function createNote(req, res) {
  try {
    const { title, content, tags, pinned, archived, reminderAt } = req.body;
    const newNote = new Note({
      title,
      content,
      tags,
      pinned,
      archived,
      reminderAt: reminderAt ? new Date(reminderAt) : null,
      user: req.user._id,
    });
    const saveNoted = await newNote.save();
    res
      .status(201)
      .json({ message: "Note crerated successfully ", details: saveNoted });
  } catch (error) {
    console.error("error", error);
    res.status(500).json({ message: "internal issue" });
  }
}

export async function updateNote(req, res) {
  try {
    const updates = {};
    for (const field of ["title", "content", "tags", "pinned", "archived", "reminderNotified"]) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) {
        updates[field] = req.body[field];
      }
    }
    if (Object.prototype.hasOwnProperty.call(req.body || {}, "reminderAt")) {
      updates.reminderAt = req.body.reminderAt ? new Date(req.body.reminderAt) : null;
      updates.reminderNotified = false;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No note fields to update" });
    }

    const updatenote = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!updatenote) return res.status(404).json({ message: "note not found" });
    res.status(200).json({ message: "note updated ", details: updatenote });
  } catch (error) {
    console.error("error", error);
    res.status(500).json({ message: "internal issue" });
  }
}

export async function deleteNote(req, res) {
  try {
    const deletenote = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id, deletedAt: null },
      { $set: { deletedAt: new Date(), archived: false } },
      { new: true }
    );
    if (!deletenote) return res.status(404).json({ message: "note not found" });
    res.status(200).json({ message: "note moved to trash", details: deletenote });
  } catch (error) {
    console.error("error", error);
    res.status(500).json({ message: "internal issue" });
  }
}

export async function getTrash(req, res) {
  try {
    const notes = await Note.find({ user: req.user._id, deletedAt: { $ne: null } }).sort({ deletedAt: -1 });
    res.status(200).json(notes);
  } catch (error) {
    console.error("error", error);
    res.status(500).json({ message: "internal issue" });
  }
}

export async function restoreNote(req, res) {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id, deletedAt: { $ne: null } },
      { $set: { deletedAt: null } },
      { new: true }
    );
    if (!note) return res.status(404).json({ message: "note not found in trash" });
    res.status(200).json({ message: "note restored", details: note });
  } catch (error) {
    console.error("error", error);
    res.status(500).json({ message: "internal issue" });
  }
}

export async function permanentlyDeleteNote(req, res) {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id, deletedAt: { $ne: null } });
    if (!note) return res.status(404).json({ message: "note not found in trash" });
    res.status(200).json({ message: "note permanently deleted" });
  } catch (error) {
    console.error("error", error);
    res.status(500).json({ message: "internal issue" });
  }
}

export async function getNoteById (req,res) {
    try {
        const getnotebyid = await Note.findOne({ _id: req.params.id, user: req.user._id, deletedAt: null });
        if(!getnotebyid) return res.status(404).json({message: "note not found"});
        res.status(200).json({message:"note found" , details: getnotebyid});
        
    } catch (error) {
        console.error("error", error);
    res.status(500).json({ message: "internal issue" });
    }
}