import { useEffect, useMemo, useState } from "react";
import { ArrowDownLeft, Command, FilePlus2, Search, X } from "lucide-react";
import { useNavigate } from "react-router";
import api from "../lib/axios";
import { useAuth } from "../context/useAuth";

export default function QuickActions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKeyDown = (event) => {
      const modifier = event.ctrlKey || event.metaKey;
      if (modifier && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
      if (modifier && event.shiftKey && event.key.toLowerCase() === "n") {
        event.preventDefault();
        navigate("/create");
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate]);

  useEffect(() => {
    if (!open || !user) return undefined;
    let cancelled = false;
    setLoading(true);
    Promise.all([api.get("/notes"), api.get("/memories")])
      .then(([notes, memories]) => {
        if (!cancelled) setItems([
          ...notes.data.map((item) => ({ ...item, resultType: "note", href: `/note/${item._id}` })),
          ...memories.data.map((item) => ({ ...item, resultType: "memory", href: "/memories" })),
        ]);
      })
      .catch(() => { if (!cancelled) setItems([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [open, user]);

  const results = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return items.slice(0, 7);
    return items.filter((item) => `${item.title} ${item.content || item.body || ""} ${(item.tags || []).join(" ")}`.toLowerCase().includes(search)).slice(0, 9);
  }, [items, query]);

  if (!open || !user) return null;

  const go = (href) => {
    setOpen(false);
    setQuery("");
    navigate(href);
  };

  return (
    <div className="quick-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section className="quick-dialog" role="dialog" aria-modal="true" aria-label="Quick search">
        <div className="quick-search-input">
          <Search size={20} />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search notes, memories, and tags…" />
          <button type="button" className="quick-close" onClick={() => setOpen(false)} aria-label="Close search"><X size={18} /></button>
        </div>
        <div className="quick-results">
          <div className="quick-section-label">{query ? "Search results" : "Recent in your sphere"}</div>
          {loading && <p className="quick-empty">Searching your workspace…</p>}
          {!loading && results.map((item) => (
            <button type="button" className="quick-result" key={`${item.resultType}-${item._id}`} onClick={() => go(item.href)}>
              <span className="quick-result-icon">{item.resultType === "note" ? <FilePlus2 size={17} /> : <Command size={17} />}</span>
              <span className="quick-result-copy"><strong>{item.title}</strong><small>{(item.content || item.body || "").slice(0, 88)}</small></span>
              <span className="quick-result-type">{item.resultType}</span>
            </button>
          ))}
          {!loading && results.length === 0 && <p className="quick-empty">No matching notes or memories.</p>}
        </div>
        <footer className="quick-footer"><span><kbd>Ctrl</kbd><kbd>K</kbd> search</span><span><kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>N</kbd> new note</span><span><ArrowDownLeft size={14} /> open</span></footer>
      </section>
    </div>
  );
}
