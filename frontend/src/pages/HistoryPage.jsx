import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import InterviewReport from "../components/InterviewReport.jsx";
import { useInterview } from "../context/InterviewContext.jsx";
import { request } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";


export default function HistoryPage() {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const { history, loadHistory, setError, clearMessages } = useInterview();
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [loading, setLoading] = useState(Boolean(interviewId));

  useEffect(() => {
    if (!interviewId) {
      setSelectedInterview(null);
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    request(`/api/interviews/${interviewId}`, { token })
      .then((detail) => {
        if (active) setSelectedInterview(detail);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [interviewId, token]);

  function showHistory() {
    clearMessages();
    navigate("/history");
    loadHistory().catch((err) => setError(err.message));
  }

  if (loading) return <div className="loading-state">Loading your report...</div>;
  if (interviewId && selectedInterview) {
    return <InterviewReport interview={selectedInterview} onBack={showHistory} />;
  }
  if (interviewId) {
    return <div className="empty-history"><h2>Interview not found.</h2><button className="text-button" onClick={showHistory}>← Back to history</button></div>;
  }

  return (
    <div className="history-page"><div className="eyebrow"><span className="sparkle">✳</span> YOUR PRACTICE, IN ONE PLACE</div><div className="history-title-row"><div><h1>Look how far you've come.</h1><p>Every conversation is another chance to learn something about yourself.</p></div><span className="history-count">{history.length} {history.length === 1 ? "SESSION" : "SESSIONS"}</span></div>{history.length === 0 ? <div className="empty-history"><span>◷</span><h2>Your story starts with one session.</h2><p>When you finish an interview, your report and feedback will live here.</p></div> : <div className="history-list">{history.map((item) => <button className="history-item" key={item.id} onClick={() => navigate(`/history/${item.id}`)}><span className="history-item-icon">{item.status === "completed" ? "✓" : "◷"}</span><span className="history-item-main"><b>{item.role}</b><small>{new Date(item.started_at).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })} <i>·</i> {item.difficulty} <i>·</i> {item.Number_of_Question} questions</small></span><span className={`history-status ${item.status}`}>{item.status === "completed" ? "COMPLETE" : "IN PROGRESS"}</span><span className="history-arrow">↗</span></button>)}</div>}</div>
  );
}
