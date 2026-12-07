import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useInterview } from "../context/InterviewContext.jsx";

export default function HomePage() {
  const { user } = useAuth();
  const { history, clearMessages, loadHistory, setError } = useInterview();
  const navigate = useNavigate();
  const completed = history.filter((item) => item.status === "completed").length;

  function openHistory() {
    clearMessages();
    navigate("/history");
    loadHistory().catch((err) => setError(err.message));
  }

  return (
    <div className="home-page">
      <div className="welcome-row"><div><div className="eyebrow"><span className="sparkle">✳</span> A SPACE TO GET BETTER</div><h1>Good to have you here{user?.name ? `, ${user.name.split(" ")[0]}` : ""}.</h1><p>Great interviews aren't improvised. They're practiced.</p></div><div className="date-stamp">{new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date())}<span>YOUR PRACTICE STUDIO</span></div></div>
      <div className="welcome-card"><div className="welcome-card-copy"><div className="welcome-kicker">YOUR NEXT OPPORTUNITY IS WAITING</div><h2>Make your next answer<br />your best one yet.</h2><p>Choose your role, settle into a question, and practice at your own pace. Nova will be right here with thoughtful feedback.</p><button className="button button-light" onClick={() => navigate("/practice")}>Build a practice session <span>→</span></button></div><div className="welcome-orb"><div className="orb-ring ring-a"></div><div className="orb-ring ring-b"></div><div className="orb-core">N<span>✳</span></div><div className="orb-caption">A MORE CONFIDENT YOU</div></div></div>
      <div className="section-heading"><div><span className="eyebrow">YOUR MOMENTUM</span><h2>A little progress adds up.</h2></div><button className="text-button" onClick={openHistory}>View your history <span>→</span></button></div>
      <div className="stat-grid"><div className="stat-card"><span className="stat-symbol">◷</span><span className="stat-label">SESSIONS STARTED</span><strong>{history.length.toString().padStart(2, "0")}</strong><small>Every practice counts</small></div><div className="stat-card"><span className="stat-symbol green">✓</span><span className="stat-label">INTERVIEWS FINISHED</span><strong>{completed.toString().padStart(2, "0")}</strong><small>One step closer</small></div><div className="stat-card stat-card-note"><span className="note-spark">✳</span><span className="stat-label">A NOTE TO KEEP</span><p>Confidence is built in the quiet moments when you decide to try again.</p><small>— THE NOVA TEAM</small></div></div>
      <div className="how-it-works"><span className="eyebrow">THE NOVA METHOD</span><div className="method-steps"><div><b>01</b><span><strong>Set your intention</strong><small>Pick a role and the kind of challenge you want.</small></span></div><div><b>02</b><span><strong>Practice in your own words</strong><small>Speak naturally or write what comes to mind.</small></span></div><div><b>03</b><span><strong>Leave with a next step</strong><small>Take away feedback you can actually use.</small></span></div></div></div>
    </div>
  );
}
