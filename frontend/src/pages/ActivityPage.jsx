import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Clock3, Pause, Play, RotateCcw } from "lucide-react";
import { Link } from "react-router";
import toast from "react-hot-toast";
import api from "../lib/axios";
import Navbar from "../components/Navbar";

const dateKey = (date) => date.toISOString().slice(0, 10);

export default function ActivityPage() {
  const [activity, setActivity] = useState({ days: {} });
  const [session, setSession] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const year = new Date().getFullYear();

  const refresh = useCallback(() => Promise.all([
    api.get(`/activity?year=${year}`),
    api.get("/activity/study/active"),
  ]).then(([summary, active]) => {
    setActivity(summary.data);
    setSession(active.data.session);
  }).catch(() => toast.error("Could not load activity")).finally(() => setLoading(false)), [year]);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if (!session) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [session]);

  const cells = useMemo(() => {
    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year + 1, 0, 1));
    const values = [];
    for (let day = new Date(start); day < end; day.setUTCDate(day.getUTCDate() + 1)) {
      const key = dateKey(day);
      const value = activity.days?.[key] || { notes: 0, minutes: 0 };
      values.push({ date: key, ...value, level: Math.min(4, Math.ceil((value.notes + value.minutes / 30) / 2)) });
    }
    return values;
  }, [activity.days, year]);

  const startStudy = async () => {
    try { const { data } = await api.post("/activity/study/start"); setSession(data.session); }
    catch (error) { toast.error(error.response?.data?.message || "Could not start timer"); }
  };

  const stopStudy = async () => {
    try { await api.post("/activity/study/stop"); setSession(null); await refresh(); toast.success("Study session saved"); }
    catch (error) { toast.error(error.response?.data?.message || "Could not save study session"); }
  };

  const elapsed = session ? Math.max(0, Math.floor((now - new Date(session.startedAt).getTime()) / 1000)) : 0;
  const hours = String(Math.floor(elapsed / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((elapsed % 3600) / 60)).padStart(2, "0");
  const seconds = String(elapsed % 60).padStart(2, "0");
  const totalNotes = cells.reduce((sum, day) => sum + day.notes, 0);
  const totalMinutes = cells.reduce((sum, day) => sum + day.minutes, 0);

  return (
    <div className="app-shell">
      <Navbar />
      <main className="feature-page activity-page">
        <div className="feature-page-top"><Link className="ghost-button" to="/"><ArrowLeft size={17} /> Workspace</Link><span className="feature-year">{year} activity</span></div>
        <header className="feature-heading"><span className="eyebrow">A little progress, every day</span><h1>Activity</h1><p>Your note-making and focused study sessions, gathered in one view.</p></header>

        <section className="activity-summary">
          <article><span>Notes created</span><strong>{totalNotes}</strong><small>this year</small></article>
          <article><span>Study time</span><strong>{Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m</strong><small>tracked this year</small></article>
          <article className="study-timer-card"><div><span>Focus timer</span><strong>{hours}:{minutes}:{seconds}</strong></div>{session ? <button className="primary-button timer-stop" onClick={stopStudy}><Pause size={17} /> Finish session</button> : <button className="primary-button" onClick={startStudy}><Play size={17} /> Start studying</button>}</article>
        </section>

        <section className="heatmap-panel">
          <div className="heatmap-head"><div><span className="eyebrow">Consistency, not perfection</span><h2>Your year at a glance</h2></div><div className="heatmap-legend"><span>Less</span>{[0,1,2,3,4].map((level) => <i key={level} className={`heat-cell level-${level}`} />)}<span>More</span></div></div>
          {loading ? <div className="heatmap-loading">Loading activity…</div> : <div className="heatmap-scroll"><div className="heatmap-grid">{cells.map((day) => <button key={day.date} type="button" title={`${day.date}: ${day.notes} notes, ${day.minutes} study minutes`} aria-label={`${day.date}: ${day.notes} notes, ${day.minutes} study minutes`} className={`heat-cell level-${day.level}`} />)}</div></div>}
          <div className="heatmap-foot"><span><Clock3 size={15} /> Study time is recorded when you finish a focus session.</span><button type="button" className="text-button" onClick={refresh}><RotateCcw size={14} /> Refresh</button></div>
        </section>
      </main>
    </div>
  );
}
