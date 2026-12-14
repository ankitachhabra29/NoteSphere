import { useState } from "react";
import { ArrowLeft, ArrowUp, BrainCircuit, FileText, Sparkles } from "lucide-react";
import { Link } from "react-router";
import toast from "react-hot-toast";
import api from "../lib/axios";
import Navbar from "../components/Navbar";

const prompts = ["What did I write about binary search?", "Summarize my recent study notes", "Which ideas have I tagged for later?"];

export default function AskNotesPage() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [loading, setLoading] = useState(false);

  const ask = async (event) => {
    event?.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post("/ai/ask", { question: question.trim() });
      setAnswer(data);
    } catch (error) {
      const message = error.response?.data?.message || "Could not search your notes";
      setAnswer({ answer: message, sources: [] });
      if (error.response?.status !== 503) toast.error(message);
    } finally { setLoading(false); }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="feature-page ask-page">
        <div className="feature-page-top"><Link className="ghost-button" to="/"><ArrowLeft size={17} /> Workspace</Link><span className="ai-availability"><span /> Private workspace search</span></div>
        <header className="feature-heading"><span className="eyebrow"><BrainCircuit size={14} /> Ask your workspace</span><h1>Your notes, in conversation.</h1><p>Ask a question and NoteSphere AI will look through your saved notes and memories for relevant context.</p></header>

        {!answer && <div className="ask-suggestions">{prompts.map((prompt) => <button key={prompt} onClick={() => { setQuestion(prompt); }} type="button"><Sparkles size={15} />{prompt}</button>)}</div>}

        {answer && (
          <section className="answer-card" aria-live="polite">
            <div className="answer-mark"><BrainCircuit size={18} /></div>
            <div className="answer-body"><span className="answer-label">NoteSphere answer</span><p>{answer.answer}</p>{answer.sources?.length > 0 && <div className="answer-sources"><span>Sources</span>{answer.sources.map((source) => <Link key={source.id} to={`/note/${source.id}`}><FileText size={14} />{source.title}</Link>)}</div>}</div>
          </section>
        )}

        <form className="ask-composer" onSubmit={ask}>
          <textarea value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask something from your notes…" aria-label="Question about your notes" rows={2} />
          <div className="ask-composer-bottom"><span>Your notes stay private to your account.</span><button className="primary-button" disabled={loading || !question.trim()}>{loading ? "Searching…" : "Ask NoteSphere"}<ArrowUp size={16} /></button></div>
        </form>
      </main>
    </div>
  );
}
