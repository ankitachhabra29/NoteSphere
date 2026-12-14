import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
import api from "../lib/axios";
import Navbar from "../components/Navbar";

const getTags = (value) => value.split(",").map((tag) => tag.trim().replace(/^#/, "").toLowerCase()).filter(Boolean).slice(0, 8);

export default function CreatePage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [reminderAt, setReminderAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState("Start writing");
  const noteId = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!title.trim() && !content.trim()) return undefined;
    setAutosaveStatus("Saving…");
    const timer = window.setTimeout(async () => {
      try {
        if (!title.trim() || !content.trim()) return;
        const values = { title: title.trim(), content: content.trim(), tags: getTags(tags), reminderAt: reminderAt || null };
        if (noteId.current) await api.put(`/notes/${noteId.current}`, values);
        else {
          const { data } = await api.post("/notes", values);
          noteId.current = data.details._id;
        }
        setAutosaveStatus("Saved locally");
      } catch {
        setAutosaveStatus("Could not autosave");
      }
    }, 700);
    return () => window.clearTimeout(timer);
  }, [title, content, tags, reminderAt]);

  const submit = async (event) => {
    event.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Add a title and some content");
      return;
    }

    setSaving(true);
    try {
      const values = { title: title.trim(), content: content.trim(), tags: getTags(tags), reminderAt: reminderAt || null };
      if (noteId.current) await api.put(`/notes/${noteId.current}`, values);
      else await api.post("/notes", values);
      toast.success("Note captured");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.status === 429 ? "Too many requests. Try again shortly." : "Could not create note");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="editor-page">
        <form className="editor-wrap" onSubmit={submit}>
          <div className="editor-top">
            <Link to="/" className="ghost-button"><ArrowLeft size={18} /> Back to sphere</Link>
            <span className="editor-label" aria-live="polite">{autosaveStatus}</span>
          </div>
          <div className="editor-card">
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Untitled thought" aria-label="Note title" maxLength={120} />
            <textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="Start writing…" aria-label="Note content" />
            <input className="tag-input" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="Tags: work, ideas, study" aria-label="Note tags" />
            <label className="reminder-field">
              <span>Reminder</span>
              <input type="datetime-local" value={reminderAt} onChange={(event) => setReminderAt(event.target.value)} aria-label="Note reminder" />
            </label>
          </div>
          <div className="editor-actions"><button className="primary-button" disabled={saving}><Save size={18} /> {saving ? "Saving…" : "Save note"}</button></div>
        </form>
      </main>
    </div>
  );
}
