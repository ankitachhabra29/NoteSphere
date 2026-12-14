import { useEffect, useState } from "react";
import { ArrowLeft, Check, ListChecks, Save, Sparkles, Trash2, WandSparkles } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import api from "../lib/axios";
import Navbar from "../components/Navbar";

export default function NoteDetailPage() {
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tags, setTags] = useState("");
  const [reminderAt, setReminderAt] = useState("");
  const [autosaveStatus, setAutosaveStatus] = useState("Loading…");
  const [assistantResult, setAssistantResult] = useState("");
  const [assistantBusy, setAssistantBusy] = useState("");
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    api.get(`/notes/${id}`)
      .then(({ data }) => {
        setNote(data.details);
        setTags((data.details.tags || []).join(", "));
        if (data.details.reminderAt) {
          const localReminder = new Date(data.details.reminderAt);
          localReminder.setMinutes(localReminder.getMinutes() - localReminder.getTimezoneOffset());
          setReminderAt(localReminder.toISOString().slice(0, 16));
        } else {
          setReminderAt("");
        }
        setAutosaveStatus("Saved");
      })
      .catch(() => toast.error("Could not open this note"))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!note || loading) return undefined;
    setAutosaveStatus("Saving…");
    const timer = window.setTimeout(async () => {
      try {
        const normalizedTags = tags.split(",").map((tag) => tag.trim().replace(/^#/, "").toLowerCase()).filter(Boolean).slice(0, 8);
        await api.put(`/notes/${id}`, {
          title: note.title,
          content: note.content,
          tags: normalizedTags,
          reminderAt: reminderAt || null,
        });
        setAutosaveStatus("Saved");
      } catch {
        setAutosaveStatus("Could not autosave");
      }
    }, 700);
    return () => window.clearTimeout(timer);
  }, [note, tags, reminderAt, id, loading]);

  const deleteNote = async () => {
    if (!window.confirm("Move this note to Recently Deleted?")) return;
    try {
      await api.delete(`/notes/${id}`);
      toast.success("Note moved to Recently Deleted");
      navigate("/");
    } catch {
      toast.error("Could not delete note");
    }
  };

  const saveNote = async (event) => {
    event.preventDefault();
    if (!note.title.trim() || !note.content.trim()) {
      toast.error("Add a title and some content");
      return;
    }

    setSaving(true);
    try {
      await api.put(`/notes/${id}`, {
        title: note.title.trim(),
        content: note.content.trim(),
        tags: tags.split(",").map((tag) => tag.trim().replace(/^#/, "").toLowerCase()).filter(Boolean).slice(0, 8),
        reminderAt: reminderAt || null,
      });
      toast.success("Changes saved");
      navigate("/");
    } catch {
      toast.error("Could not save changes");
    } finally {
      setSaving(false);
    }
  };

  const runAssistant = async (action) => {
    setAssistantBusy(action);
    setAssistantResult("");
    try {
      const { data } = await api.post("/ai/assist", { action, noteId: id });
      setAssistantResult(data.result);
    } catch (error) {
      toast.error(error.response?.data?.message || "AI assistant is unavailable");
    } finally {
      setAssistantBusy("");
    }
  };

  if (loading) return <div className="app-loader"><span /></div>;

  return (
    <div className="app-shell">
      <Navbar />
      <main className="editor-page">
        <form className="editor-wrap" onSubmit={saveNote}>
          <div className="editor-top">
            <Link to="/" className="ghost-button"><ArrowLeft size={18} /> Back to sphere</Link>
            <span className="editor-label" aria-live="polite">{autosaveStatus}</span>
            <button type="button" className="ghost-button editor-delete" onClick={deleteNote}><Trash2 size={18} /> Delete</button>
          </div>
          <div className="editor-card">
            <input value={note?.title || ""} onChange={(event) => setNote({ ...note, title: event.target.value })} placeholder="Untitled thought" aria-label="Note title" maxLength={120} />
            <textarea value={note?.content || ""} onChange={(event) => setNote({ ...note, content: event.target.value })} placeholder="Start writing…" aria-label="Note content" />
            <input className="tag-input" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="Tags: work, ideas, study" aria-label="Note tags" />
            <label className="reminder-field">
              <span>Reminder</span>
              <input type="datetime-local" value={reminderAt} onChange={(event) => setReminderAt(event.target.value)} aria-label="Note reminder" />
            </label>
          </div>
          <section className="note-ai-panel">
            <div className="note-ai-heading"><span><Sparkles size={17} /> Note Assistant</span><small>AI tools</small></div>
            <div className="note-ai-actions">
              <button type="button" className="ghost-button" disabled={Boolean(assistantBusy)} onClick={() => runAssistant("summarize")}><Sparkles size={16} /> {assistantBusy === "summarize" ? "Summarizing…" : "Summarize"}</button>
              <button type="button" className="ghost-button" disabled={Boolean(assistantBusy)} onClick={() => runAssistant("rewrite")}><WandSparkles size={16} /> {assistantBusy === "rewrite" ? "Rewriting…" : "Rewrite"}</button>
              <button type="button" className="ghost-button" disabled={Boolean(assistantBusy)} onClick={() => runAssistant("actions")}><ListChecks size={16} /> {assistantBusy === "actions" ? "Extracting…" : "Action items"}</button>
            </div>
            {assistantResult && <div className="assistant-result"><p>{assistantResult}</p><button type="button" className="primary-button" onClick={() => { setNote((current) => ({ ...current, content: assistantResult })); setAssistantResult(""); }}><Check size={16} /> Apply to note</button></div>}
          </section>
          <div className="editor-actions"><button className="primary-button" disabled={saving}><Save size={18} /> {saving ? "Saving…" : "Save changes"}</button></div>
        </form>
      </main>
    </div>
  );
}