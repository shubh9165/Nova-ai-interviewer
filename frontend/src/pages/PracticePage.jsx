import { useNavigate } from "react-router-dom";
import { useInterview } from "../context/InterviewContext.jsx";

const difficulties = ["Easy", "Medium", "Hard"];
const difficultyDescriptions = [
  "Warm up and find your rhythm",
  "A balanced, realistic challenge",
  "Push a little beyond familiar",
];
const difficultyIcons = ["○", "◐", "●"];

export default function PracticePage() {
  const {
    role,
    setRole,
    difficulty,
    setDifficulty,
    questionCount,
    setQuestionCount,
    submitting,
    startInterview,
  } = useInterview();
  const navigate = useNavigate();

  return (
    <div className="configure-page">
      <div className="eyebrow"><span className="sparkle">✳</span> A SESSION, MADE FOR YOU</div>
      <h1>Let's make this count.</h1>
      <p className="page-intro">A few details help Nova meet you where you are.</p>
      <form className="configure-grid" onSubmit={(event) => startInterview(event, navigate)}>
        <div className="configure-main">
          <section className="form-panel"><div className="panel-step">01 <span>THE OPPORTUNITY</span></div><h2>What role are you preparing for?</h2><p>We'll shape questions around the work you want to do.</p><label className="field-label">ROLE OR JOB TITLE<input value={role} onChange={(event) => setRole(event.target.value)} required maxLength="100" placeholder="e.g. Product Designer, Backend Engineer" /></label><div className="role-examples"><span>Try</span>{["Product Manager", "Software Engineer", "Marketing Lead"].map((item) => <button type="button" key={item} onClick={() => setRole(item)}>{item}</button>)}</div></section>
          <section className="form-panel"><div className="panel-step">02 <span>YOUR COMFORT ZONE</span></div><h2>How challenging should it feel?</h2><p>There is no wrong place to begin.</p><div className="difficulty-options">{difficulties.map((item, index) => <button type="button" key={item} onClick={() => setDifficulty(item)} className={difficulty === item ? "selected" : ""}><span className="difficulty-icon">{difficultyIcons[index]}</span><span><b>{item}</b><small>{difficultyDescriptions[index]}</small></span>{difficulty === item && <span className="check-mark">✓</span>}</button>)}</div></section>
          <section className="form-panel question-panel"><div><div className="panel-step">03 <span>THE CONVERSATION</span></div><h2>How long would you like to practice?</h2><p>Every session begins with a simple introduction.</p></div><label className="count-field"><span>QUESTIONS</span><select value={questionCount} onChange={(event) => setQuestionCount(event.target.value)}>{[3, 5, 7, 10].map((number) => <option value={number} key={number}>{number} questions</option>)}</select></label></section>
        </div>
        <aside className="session-aside"><div className="aside-preview"><div className="aside-preview-top"><span className="live-dot"></span> YOUR SESSION</div><div className="aside-icon">✳</div><h3>A thoughtful practice, at your pace.</h3><p>Your first question is already waiting. Take a breath, then answer in your own words.</p><div className="aside-detail"><span>ROLE</span><b>{role || "Your next role"}</b></div><div className="aside-detail"><span>DIFFICULTY</span><b>{difficulty}</b></div><div className="aside-detail"><span>LENGTH</span><b>{questionCount} questions</b></div><button className="button button-primary start-button" disabled={submitting || !role.trim()}>{submitting ? "Preparing..." : "Begin interview"} <span>→</span></button><div className="privacy-note">⌑ &nbsp;Your practice is private to you.</div></div><div className="aside-tip"><b>Small reminder</b><p>It's okay to pause and think. This is your space to practice.</p></div></aside>
      </form>
    </div>
  );
}
