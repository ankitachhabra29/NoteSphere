import { useState } from "react";
import { ArrowLeft, Check, Eye, EyeOff, LockKeyhole, Sparkles } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router";
import { GoogleLogin } from "@react-oauth/google";
import api from "../lib/axios";
import BrandMark from "../components/BrandMark";
import { useAuth } from "../context/useAuth";

export default function AuthPage({ mode }) {
  const signup = mode === "signup";
  const navigate = useNavigate();
  const { user, completeAuth } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  if (user) return <Navigate to="/" replace />;

  const update = (event) => {
    setError("");
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const endpoint = signup ? "/auth/signup" : "/auth/login";
      const payload = signup ? form : { email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);
      completeAuth(data.token, data.user);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "We couldn't sign you in. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async ({ credential }) => {
    if (!credential) {
      setError("Google sign-in did not return a credential. Please try again.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/google", { credential });
      completeAuth(data.token, data.user);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Google sign-in failed. Please try again.");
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
        <Link to="/" className="auth-back"><ArrowLeft size={18} /> Back to NoteSphere</Link>
        <form className="auth-card" onSubmit={handleSubmit} noValidate>
          <div className="auth-heading">
            <span className="auth-icon"><LockKeyhole size={21} /></span>
            <p>{signup ? "Create your account" : "Welcome back"}</p>
            <h2>{signup ? "Start your sphere" : "Continue to NoteSphere"}</h2>
            <span>{signup ? "Your private workspace is ready in seconds." : "Your notes are waiting for you."}</span>
          </div>

          {error && <div className="auth-error" role="alert">{error}</div>}

          {signup && (
            <label className="field">
              <span>Name</span>
              <input name="name" value={form.name} onChange={update} autoComplete="name" placeholder="Ada Lovelace" />
            </label>
          )}

          <label className="field">
            <span>Email address</span>
            <input name="email" type="email" value={form.email} onChange={update} autoComplete="email" placeholder="you@example.com" />
          </label>

          <label className="field">
            <span>Password</span>
            <div className="password-field">
              <input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={update} autoComplete={signup ? "new-password" : "current-password"} placeholder={signup ? "At least 8 characters" : "Enter your password"} />
              <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button>
            </div>
          </label>

          {!signup && <p className="auth-switch auth-forgot"><Link to="/forgot-password">Forgot password?</Link></p>}

          {signup && (
            <div className="password-check"><Check size={15} /> 8 characters minimum</div>
          )}

          <button className="primary-button auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Please wait…" : signup ? "Create account" : "Sign in"}
          </button>

          {!signup && import.meta.env.VITE_GOOGLE_CLIENT_ID && (
            <>
              <div className="auth-divider"><span>or continue with</span></div>
              <div className="google-login">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError("Google sign-in failed. Please try again.")}
                  text="continue_with"
                  theme="outline"
                  shape="rectangular"
                  width="400"
                />
              </div>
            </>
          )}

          <p className="auth-switch">
            {signup ? "Already have an account?" : "New to NoteSphere?"}
            <Link to={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create an account"}</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
