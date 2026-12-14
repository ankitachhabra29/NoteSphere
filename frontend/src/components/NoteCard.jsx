import { Link } from "react-router";
import { ArchiveRestore, ArrowUpRight, Bell, Pin, RotateCcw, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { formatDate } from "../lib/utils";

export default function NoteCard({ note, setNotes }) {
  const Card = note.deletedAt ? "div" : Link;
  const cardProps = note.deletedAt ? { className: "note-card deleted-card" } : { to: `/note/${note._id}`, className: `note-card ${note.pinned ? "pinned" : ""}` };
  const handleDelete = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!window.confirm("Move this note to Recently Deleted?")) return;

    try {
      await api.delete(`/notes/${note._id}`);
      setNotes((current) => current.filter((item) => item._id !== note._id));
      toast.success("Note moved to Recently Deleted");
    } catch {
      toast.error("Could not delete note");
    }
  };

  const restoreNote = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      await api.post(`/notes/${note._id}/restore`);
      setNotes((current) => current.filter((item) => item._id !== note._id));
      toast.success("Note restored");
    } catch {
      toast.error("Could not restore note");
    }
  };

  const permanentlyDelete = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!window.confirm("Permanently delete this note? This cannot be undone.")) return;
    try {
      await api.delete(`/notes/${note._id}/permanent`);
      setNotes((current) => current.filter((item) => item._id !== note._id));
      toast.success("Note permanently deleted");
    } catch {
      toast.error("Could not permanently delete note");
    }
  };

  const updateState = async (event, updates) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      const { data } = await api.put(`/notes/${note._id}`, updates);
      setNotes((current) => current.map((item) => item._id === note._id ? data.details : item));
      toast.success(updates.pinned !== undefined ? (data.details.pinned ? "Note pinned" : "Note unpinned") : (data.details.archived ? "Note archived" : "Note restored"));
    } catch {
      toast.error("Could not update note");
    }
  };

  return (
    <Card {...cardProps}>
      {note.pinned && <span className="pin-marker" title="Pinned"><Pin size={13} fill="currentColor" /> Pinned</span>}
      <h2>{note.title}</h2>
      <p>{note.content}</p>
      {note.tags?.length > 0 && (
        <div className="note-tags">
          {note.tags.slice(0, 3).map((tag) => <span key={tag}>#{tag}</span>)}
        </div>
      )}
      {note.reminderAt && !note.deletedAt && (
        <div className="reminder-badge"><Bell size={12} /> {new Date(note.reminderAt) > new Date() ? "Reminder " : "Due "} {new Date(note.reminderAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</div>
      )}
      {note.deletedAt && (
        <div className="deleted-date">Deleted {new Date(note.deletedAt).toLocaleDateString([], { dateStyle: "medium" })}</div>
      )}
      <div className="note-card-footer">
        <span className="note-date">Edited {formatDate(new Date(note.lastEditedAt || note.updatedAt || note.createdAt))}</span>
        <div className="note-card-actions">
          {note.deletedAt ? (
            <>
              <button className="card-action" type="button" onClick={restoreNote} aria-label={`Restore ${note.title}`}><RotateCcw size={16} /></button>
              <button className="card-action danger" type="button" onClick={permanentlyDelete} aria-label={`Permanently delete ${note.title}`}><Trash2 size={16} /></button>
            </>
          ) : (
            <>
              <button className={`card-action ${note.pinned ? "active" : ""}`} type="button" onClick={(event) => updateState(event, { pinned: !note.pinned })} aria-label={`${note.pinned ? "Unpin" : "Pin"} ${note.title}`}><Pin size={16} /></button>
              <button className="card-action" type="button" onClick={(event) => updateState(event, { archived: !note.archived })} aria-label={`${note.archived ? "Restore" : "Archive"} ${note.title}`}><ArchiveRestore size={16} /></button>
              <button className="card-action danger" type="button" onClick={handleDelete} aria-label={`Move ${note.title} to Recently Deleted`}><Trash2 size={16} /></button>
              <span className="card-action" aria-hidden="true"><ArrowUpRight size={16} /></span>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
