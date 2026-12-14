import express, { Router } from "express";
import { getAllNotes, createNote, deleteNote, updateNote, getNoteById, getTrash, restoreNote, permanentlyDeleteNote } from "../controllers/notesController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get('/trash', requireAuth, getTrash);
router.get('/', requireAuth, getAllNotes);
router.get('/:id', requireAuth, getNoteById);
router.post("/", requireAuth, createNote);
router.put("/:id", requireAuth, updateNote);
router.delete("/:id", requireAuth, deleteNote);
router.post("/:id/restore", requireAuth, restoreNote);
router.delete("/:id/permanent", requireAuth, permanentlyDeleteNote);

// app.get('/api/notes' , (req,res)=> {
//     // send the notes
//     res.status(200).send("you get 20 notes"); 
// });

// app.post("api/notes"  , (req, res)=>{
//     res.status(201).json({message: "note created successfully..."});
// })

// app.put("api/notes/:id"  , (req, res)=>{
//     res.status(200).json({message: "ntoe updated successfully..."});
// })

// app.delete("api/notes/:id"  , (req, res)=>{
//     res.status(200).json({message: "note deleted successfully..."});
// })


export default router ; 