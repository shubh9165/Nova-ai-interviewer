import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthModal from "../components/AuthModal.jsx";
import Logo from "../components/Logo.jsx";
import { useInterview } from "../context/InterviewContext.jsx";

export default function LandingPage() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const { setNotice } = useInterview();
  const navigate = useNavigate();

  function openAuth(mode) {
    setAuthMode(mode);
    setAuthOpen(true);
  }

  function onAuthenticated(registered) {
    setAuthOpen(false);
    setNotice(registered ? "Your account is ready. Let's make your next interview count." : "");
    navigate("/home");
  }

  return (
    <div className="landing">
      <header className="landing-nav">
        <Logo />
        <div className="landing-actions">
          <button className="button button-quiet" onClick={() => openAuth("login")}>Log in</button>
          <button className="button button-light" onClick={() => openAuth("register")}>Get started <span>↗</span></button>
        </div>
      </header>
      <main className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="sparkle">✳</span> YOUR NEXT INTERVIEW, REIMAGINED</div>
          <h1>Show up ready.<br /><span>Go further.</span></h1>
          <p className="hero-description">A thoughtful AI interview coach that helps you practice out loud, find your strengths, and walk into every conversation with confidence.</p>
          <button className="button button-primary hero-cta" onClick={() => openAuth("register")}>Start practicing <span>→</span></button>
          <div className="hero-proof"><span className="avatar-stack"><i>J</i><i>A</i><i>M</i></span><span>Built for your next big move</span><span className="proof-star">✳</span></div>
        </div>
        <div className="hero-art" aria-label="Interview preview">
          <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
          <div className="art-glow"></div>
          <div className="preview-card">
            <div className="preview-top"><span className="live-dot"></span><span>LIVE PRACTICE</span><span className="preview-dots">•••</span></div>
            <div className="waveform"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <p className="preview-label">YOUR INTERVIEWER ASKS</p>
            <p className="preview-question">“Tell me about a challenge you faced and how you worked through it.”</p>
            <div className="preview-footer"><span>Product designer · Medium</span><span>01 / 05</span></div>
          </div>
          <div className="floating-note"><span className="note-icon">↗</span><span><b>One step at a time</b><small>Feedback made for you</small></span></div>
        </div>
        <div className="hero-bottom"><span>PREPARE WITH PURPOSE</span><span>01 — PRACTICE &nbsp; / &nbsp; 02 — REFLECT &nbsp; / &nbsp; 03 — SHINE</span></div>
      </main>
      <section className="landing-features">
        <div><span className="feature-number">01</span><h3>Practice that feels real</h3><p>Role-specific questions, spoken naturally and paced around you.</p></div>
        <div><span className="feature-number">02</span><h3>Feedback with direction</h3><p>Understand what landed, where to grow, and what to try next.</p></div>
        <div><span className="feature-number">03</span><h3>Your progress, in view</h3><p>Keep every session and see your confidence build over time.</p></div>
      </section>
      {authOpen && <AuthModal mode={authMode} setMode={setAuthMode} onClose={() => setAuthOpen(false)} onAuthenticated={onAuthenticated} />}
    </div>
  );
}
