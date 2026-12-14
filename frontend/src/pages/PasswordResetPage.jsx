import { useState } from "react";
import { ArrowLeft, LockKeyhole, Mail, Sparkles } from "lucide-react";
import { Link, useParams } from "react-router";
import api from "../lib/axios";
import BrandMark from "../components/BrandMark";

export default function PasswordResetPage() {
  const { token } = useParams();
  const isReset = Boolean(token);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (isReset && password !== confirmation) {
      setError("Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = isReset
        ? await api.post("/auth/reset-password", { token, password })
        : await api.post("/auth/forgot-password", { email });
      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Password reset is unavailable. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-visual" aria-label="NoteSphere workspace preview">
        <img src="/notesphere-auth.svg" alt="A focused workspace with an organized NoteSphere page" />
        <div className="auth-visual-overlay" />
        <Link to="/" className="auth-brand"><BrandMark /></Link>
        <div className="auth-quote">
          <span className="auth-kicker"><Sparkles size={15} /> Your ideas, in orbit</span>
          <h1>Thoughts deserve a beautiful place to land.</h1>
          <p>Capture, connect, and shape what matters in a workspace built for clarity.</p>
        </div>
      </section>

      <section className="auth-panel">
        <Link to="/login" className="auth-back"><ArrowLeft size={18} /> Back to sign in</Link>
        <div className="auth-card">
          <div className="auth-heading">
            <span className="auth-icon">{isReset ? <LockKeyhole size={21} /> : <Mail size={21} />}</span>
            <p>Account recovery</p>
            <h2>{isReset ? "Choose a new password" : "Forgot your password?"}</h2>
            <span>{isReset ? "Use a new password with at least 8 characters." : "We’ll email you a secure link to reset it."}</span>
          </div>

          {error && <div className="auth-error" role="alert">{error}</div>}
          {message && <div className="auth-success" role="status">{message}</div>}

          {!(isReset && message) && (
            <form onSubmit={handleSubmit}>
              {!isReset ? (
                <label className="field">
                  <span>Email address</span>
                  <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" required />
                </label>
              ) : (
                <>
                  <label className="field">
                    <span>New password</span>
                    <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={8} placeholder="At least 8 characters" required />
                  </label>
                  <label className="field">
                    <span>Confirm new password</span>
                    <input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" minLength={8} placeholder="Re-enter your password" required />
                  </label>
                </>
              )}
              <button className="primary-button auth-submit" type="submit" disabled={submitting}>
                {submitting ? "Please wait…" : isReset ? "Reset password" : "Send reset link"}
              </button>
            </form>
          )}

          <p className="auth-switch"><span>Remembered it?</span><Link to="/login">Sign in</Link></p>
        </div>
      </section>
    </main>
  );
}
