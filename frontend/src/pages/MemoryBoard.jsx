import { useEffect, useState } from "react";
import { ArrowLeft, ImagePlus, Link2, Pin, Plus, Quote, Sparkles, Trash2, Upload, X } from "lucide-react";
import { Link } from "react-router";
import toast from "react-hot-toast";
import api from "../lib/axios";
import Navbar from "../components/Navbar";

const types = ["photo", "link", "quote", "idea"];
const icons = { photo: ImagePlus, link: Link2, quote: Quote, idea: Sparkles };

export default function MemoryBoard() {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", type: "idea", url: "", imagePath: "", tags: "" });

  const load = () => api.get("/memories").then(({ data }) => setMemories(data)).catch(() => toast.error("Could not load your Memory Board")).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const updateForm = (event) => setForm((value) => ({ ...value, [event.target.name]: event.target.value }));

  const uploadPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const payload = new FormData();
    payload.append("photo", file);
    try {
      const { data } = await api.post("/memories/upload", payload);
      setForm((value) => ({ ...value, imagePath: data.imagePath, type: "photo" }));
      toast.success("Photo added");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not upload photo");
    }
  };

  const save = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) return toast.error("Add a title for this memory");
    setSaving(true);
    try {
      const tags = form.tags.split(",").map((tag) => tag.trim().replace(/^#/, "").toLowerCase()).filter(Boolean).slice(0, 8);
      const { data } = await api.post("/memories", { ...form, title: form.title.trim(), tags });
      setMemories((items) => [data, ...items]);
      setForm({ title: "", body: "", type: "idea", url: "", imagePath: "", tags: "" });
      setShowForm(false);
      toast.success("Saved to your Memory Board");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save this memory");
    } finally {
      setSaving(false);
    }
  };

  const togglePin = async (memory) => {
    try {
      const { data } = await api.patch(`/memories/${memory._id}`, { pinned: !memory.pinned });
      setMemories((items) => items.map((item) => item._id === data._id ? data : item));
    } catch { toast.error("Could not update memory"); }
  };

  const remove = async (memory) => {
    try {
      await api.delete(`/memories/${memory._id}`);
      setMemories((items) => items.filter((item) => item._id !== memory._id));
      toast.success("Memory removed");
    } catch { toast.error("Could not remove memory"); }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="feature-page">
        <div className="feature-page-top"><Link className="ghost-button" to="/"><ArrowLeft size={17} /> Workspace</Link><button className="primary-button" onClick={() => setShowForm((open) => !open)}><Plus size={18} /> Add memory</button></div>
        <header className="feature-heading"><span className="eyebrow">Personal collection</span><h1>Memory Board</h1><p>Keep the images, links, words, and little sparks you want to find again.</p></header>

        {showForm && (
          <form className="memory-form" onSubmit={save}>
            <div className="memory-form-head"><h2>Save a memory</h2><button className="icon-button" type="button" onClick={() => setShowForm(false)} aria-label="Close"><X size={18} /></button></div>
            <div className="memory-type-picker" role="group" aria-label="Memory type">
              {types.map((type) => { const Icon = icons[type]; return <button type="button" key={type} className={form.type === type ? "active" : ""} onClick={() => setForm((value) => ({ ...value, type }))}><Icon size={16} />{type}</button>; })}
            </div>
            <div className="memory-form-fields">
              <label>Title<input name="title" value={form.title} onChange={updateForm} placeholder="A small thing worth keeping" maxLength={140} required /></label>
              {(form.type === "photo" || form.type === "idea") && <label>{form.type === "photo" ? "Caption" : "Thought"}<textarea name="body" value={form.body} onChange={updateForm} placeholder="Add context or a few words…" /></label>}
              {form.type === "link" && <label>Link URL<input name="url" type="url" value={form.url} onChange={updateForm} placeholder="https://…" required /></label>}
              {form.type === "quote" && <label>Quote<textarea name="body" value={form.body} onChange={updateForm} placeholder="Words to remember…" required /></label>}
              {form.type === "quote" && <label>Source<input name="url" value={form.url} onChange={updateForm} placeholder="Author or source" /></label>}
              {form.type === "photo" && <div className="photo-upload"><label className="upload-button"><Upload size={17} /> Choose photo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadPhoto} /></label>{form.imagePath && <a href={form.imagePath} target="_blank" rel="noreferrer" aria-label="Open selected photo in a new tab"><img src={form.imagePath} alt="Selected memory preview" /></a>}</div>}
              <label>Tags<input name="tags" value={form.tags} onChange={updateForm} placeholder="ideas, inspiration" /></label>
            </div>
            <div className="memory-form-actions"><button type="button" className="ghost-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? "Saving…" : "Save memory"}</button></div>
          </form>
        )}

        {loading ? <div className="feature-empty">Loading your collection…</div> : memories.length ? (
          <div className="memory-grid">
            {memories.map((memory) => {
              const Icon = icons[memory.type] || Sparkles;
              return <article className={`memory-card memory-${memory.type}`} key={memory._id}>
                {memory.imagePath && <a className="memory-image-link" href={memory.imagePath} target="_blank" rel="noreferrer" aria-label={`Open ${memory.title} photo in a new tab`}><img className="memory-image" src={memory.imagePath} alt={memory.title} loading="lazy" /></a>}
                <div className="memory-card-body">
                  <div className="memory-card-type"><Icon size={15} />{memory.type}{memory.pinned && <span className="memory-pinned"><Pin size={12} fill="currentColor" /> Pinned</span>}</div>
                  <h2>{memory.title}</h2>
                  {memory.body && <p className={memory.type === "quote" ? "memory-quote" : ""}>{memory.body}</p>}
                  {memory.url && <a className="memory-link" href={memory.type === "quote" ? undefined : memory.url} target={memory.type === "quote" ? undefined : "_blank"} rel="noreferrer">{memory.type === "quote" ? memory.url : memory.url}</a>}
                  {memory.tags?.length > 0 && <div className="note-tags">{memory.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div>}
                  <div className="memory-card-actions"><button type="button" onClick={() => togglePin(memory)} aria-label={memory.pinned ? "Unpin memory" : "Pin memory"}><Pin size={16} /></button><button type="button" onClick={() => remove(memory)} aria-label="Delete memory"><Trash2 size={16} /></button></div>
                </div>
              </article>;
            })}
          </div>
        ) : <div className="feature-empty"><div className="empty-icon"><Sparkles size={24} /></div><h2>Your board is waiting</h2><p>Save a photo, useful link, quote, or idea to start your collection.</p><button className="primary-button" onClick={() => setShowForm(true)}><Plus size={17} /> Add your first memory</button></div>}
      </main>
    </div>
  );
}
