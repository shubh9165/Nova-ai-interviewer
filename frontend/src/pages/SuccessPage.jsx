import { useNavigate } from "react-router-dom";
import { useInterview } from "../context/InterviewContext.jsx";

export default function SuccessPage() {
  const { completedReport, interview, clearMessages, loadHistory, setError } = useInterview();
  const navigate = useNavigate();

  function viewReport() {
    clearMessages();
    navigate(interview?.id ? `/history/${interview.id}` : "/history");
    loadHistory().catch((err) => setError(err.message));
  }

  return (
    <div className="success-page"><div className="success-confetti">✳</div><div className="eyebrow">YOU SHOWED UP. THAT MATTERS.</div><h1>Practice complete.<br /><span>Progress made.</span></h1><p>You took time to invest in yourself. Your interview and personalized report are saved in your history.</p>{completedReport && <div className="success-score"><div className="score-donut" style={{ "--score": `${(completedReport.overall_score || 0) * 10}%` }}><span>{Number(completedReport.overall_score || 0).toFixed(1)}<small>/10</small></span></div><span><b>Your overall score</b><small>{completedReport.summary || "A good step forward. Keep practicing to build on this momentum."}</small></span></div>}<div className="success-actions"><button className="button button-primary" onClick={viewReport}>See your interview report →</button><button className="button button-outline" onClick={() => navigate("/practice")}>Start another practice</button></div><span className="success-signoff">ONE SESSION CLOSER TO READY.</span></div>
  );
}
