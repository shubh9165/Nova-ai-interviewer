import { useState } from "react";
import Logo from "./Logo.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthModal({ mode, setMode, onClose, onAuthenticated }) {
  const { authenticate } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const register = mode === "register";

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      await authenticate(mode, values);
      onAuthenticated(register);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="auth-modal">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <Logo small />
        <div className="eyebrow modal-eyebrow">{register ? "YOUR NEXT CHAPTER STARTS HERE" : "WELCOME BACK"}</div>
        <h2>{register ? "Make room to grow." : "Ready when you are."}</h2>
        <p>{register ? "Create your account and start practicing with intention." : "Sign in to pick up where your practice left off."}</p>
        <form className="auth-form" onSubmit={submit}>
          {register && <label>Your name<input name="name" autoComplete="name" required maxLength="100" placeholder="How should we call you?" /></label>}
          <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
          <label>Password<input name="password" type="password" autoComplete={register ? "new-password" : "current-password"} minLength={register ? 8 : undefined} required placeholder={register ? "At least 8 characters" : "Your password"} /></label>
          {register && <label>Confirm password<input name="confirm_password" type="password" autoComplete="new-password" minLength="8" required placeholder="Enter your password again" /></label>}
          {error && <div className="inline-error">{error}</div>}
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? "One moment..." : register ? "Create account →" : "Sign in →"}</button>
        </form>
        <div className="auth-switch">{register ? "Already have an account?" : "New to Nova?"} <button onClick={() => { setError(""); setMode(register ? "login" : "register"); }}> {register ? "Sign in" : "Create an account"}</button></div>
      </div>
    </div>
  );
}
