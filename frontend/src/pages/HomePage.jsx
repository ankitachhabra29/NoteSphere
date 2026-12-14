import { useEffect, useMemo, useState } from "react";
import { Archive, Bell, BrainCircuit, Command, Image, Plus, Search } from "lucide-react";
import { Link } from "react-router";
import api from "../lib/axios";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import RatelimitedUI from "../components/RatelimitedUI";
import NoteCard from "../components/NoteCard";
import { useAuth } from "../context/useAuth";

export default function HomePage() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [isRateLimited, setRateLimited] = useState(false);
  const [view, setView] = useState("active");
  const [selectedTag, setSelectedTag] = useState("");

  useEffect(() => {
    setLoading(true);
    api.get(view === "trash" ? "/notes/trash" : "/notes")
      .then(({ data }) => setNotes(data))
      .catch((error) => {
        if (error.response?.status === 429) setRateLimited(true);
        else toast.error("Failed to load your notes");
      })
      .finally(() => setLoading(false));
  }, [view]);

  useEffect(() => {
    const checkReminders = async () => {
      const due = notes.filter((note) => note.reminderAt && !note.reminderNotified && !note.deletedAt && new Date(note.reminderAt) <= new Date());
      for (const note of due) {
        toast(`Reminder: ${note.title}`, { icon: "🔔" });
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification(note.title, { body: note.content });
        }
        try {
          await api.put(`/notes/${note._id}`, { reminderNotified: true });
          setNotes((current) => current.map((item) => item._id === note._id ? { ...item, reminderNotified: true } : item));
        } catch {
          // Reminder can retry on the next check.
        }
      }
    };
    checkReminders();
    const interval = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(interval);
  }, [notes]);

  const enableReminders = async () => {
    if (!("Notification" in window)) {
      toast.error("Browser notifications are not supported");
      return;
    }
    const permission = await Notification.requestPermission();
    toast.success(permission === "granted" ? "Reminder notifications enabled" : "Reminder notifications were not enabled");
  };

  const tags = useMemo(() => [...new Set(notes.flatMap((note) => note.tags || []))].sort(), [notes]);
  const filteredNotes = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return notes.filter((note) => {
      if (view === "trash") return true;
      if (note.deletedAt) return false;
      if ((note.archived === true) !== (view === "archive")) return false;
      if (selectedTag && !note.tags?.includes(selectedTag)) return false;
      return !normalized || `${note.title} ${note.content} ${(note.tags || []).join(" ")}`.toLowerCase().includes(normalized);
    });
  }, [notes, query, selectedTag, view]);

  return (
    <div className="app-shell">
      <Navbar />
      <main className="dashboard">
        <section className="dashboard-heading">
          <div>
            <span className="eyebrow">Personal workspace</span>
            <h1>Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, {user?.name?.split(" ")[0] || "creator"}.</h1>
            <p>Your thoughts have a place to become clear, connected, and ready for the next idea.</p>
          </div>
        </section>

        <nav className="workspace-links" aria-label="Workspace tools">
          <Link to="/memories"><span className="workspace-link-icon"><Image size={17} /></span><span><strong>Memory Board</strong><small>Photos, links & ideas</small></span></Link>
          <Link to="/activity"><span className="workspace-link-icon"><Archive size={17} /></span><span><strong>Activity</strong><small>Notes & study time</small></span></Link>
          <Link to="/ask"><span className="workspace-link-icon"><BrainCircuit size={17} /></span><span><strong>Ask your notes</strong><small>Find answers with AI</small></span></Link>
          <button type="button" className="workspace-shortcut" onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }))}><kbd>Ctrl</kbd><kbd>K</kbd><Command size={14} /></button>
        </nav>

        {isRateLimited ? <RatelimitedUI /> : (
          <>
            <div className="dashboard-toolbar">
              <div className="view-tabs" role="tablist" aria-label="Note views">
                <button type="button" role="tab" aria-selected={view === "active"} className={view === "active" ? "active" : ""} onClick={() => setView("active")}>Active</button>
                <button type="button" role="tab" aria-selected={view === "archive"} className={view === "archive" ? "active" : ""} onClick={() => setView("archive")}>Archive</button>
                <button type="button" role="tab" aria-selected={view === "trash"} className={view === "trash" ? "active" : ""} onClick={() => setView("trash")}>Recently Deleted</button>
              </div>
              <label className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title, text or tag" aria-label="Search notes" /></label>
              <button type="button" className="reminder-enable" onClick={enableReminders}><Bell size={15} /> Reminders</button>
              <span className="note-count">{filteredNotes.length} {filteredNotes.length === 1 ? "note" : "notes"}</span>
            </div>
            {tags.length > 0 && (
              <div className="tag-filter" aria-label="Filter by tag">
                <button type="button" className={!selectedTag ? "active" : ""} onClick={() => setSelectedTag("")}>All tags</button>
                {tags.map((tag) => <button type="button" key={tag} className={selectedTag === tag ? "active" : ""} onClick={() => setSelectedTag(tag)}>#{tag}</button>)}
              </div>
            )}

            {loading ? <div className="empty-state"><span className="empty-icon">Loading</span></div> : (
              <div className="note-grid">
                {filteredNotes.length === 0 ? (
                  <div className="empty-state">
                    <div>
                      <span className="empty-icon"><Plus size={27} /></span>
                      <h2>{query || selectedTag ? "No matching thoughts" : view === "trash" ? "Recently Deleted is empty" : view === "archive" ? "Your archive is empty" : "Your sphere is open"}</h2>
                      <p>{query || selectedTag ? "Try a different title, phrase or tag." : view === "trash" ? "Notes you move to the trash will appear here until you restore or permanently delete them." : view === "archive" ? "Archived notes will stay safely tucked away here." : "Create your first note and give an idea room to grow."}</p>
                      {!query && !selectedTag && view === "active" && <Link to="/create" className="primary-button">Create your first note</Link>}
                    </div>
                  </div>
                ) : filteredNotes.map((note) => <NoteCard key={note._id} note={note} setNotes={setNotes} />)}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
