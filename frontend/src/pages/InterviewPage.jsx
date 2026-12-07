import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useInterview } from "../context/InterviewContext.jsx";

export default function InterviewPage() {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const {
    interview,
    question,
    answer,
    setAnswer,
    recording,
    submitting,
    toggleRecording,
    submitAnswer,
    loadInterview,
    setError,
  } = useInterview();
  const [loading, setLoading] = useState(!interview || interview.id !== interviewId);

  useEffect(() => {
    if (interview?.id === interviewId) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    loadInterview(interviewId)
      .then((detail) => {
        if (active && !detail.questions.some((item) => !item.answer)) navigate("/success", { replace: true });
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
  }, [interviewId]);

  if (loading) return <div className="loading-state">Preparing your session...</div>;
  if (!interview || interview.id !== interviewId || !question) {
    return <div className="empty-history"><h2>Interview not available.</h2><p>Choose a session from your history or start a new practice.</p><button className="button button-primary" onClick={() => navigate("/practice")}>Start a session →</button></div>;
  }

  return (
    <div className="interview-page">
      <div className="interview-topline"><button className="text-button" onClick={() => window.speechSynthesis?.cancel()}>← Session in progress</button><span className="session-role">{interview.role} <i>·</i> {interview.difficulty}</span></div>
      <div className="progress-meta"><span>QUESTION {String(question.question_number).padStart(2, "0")} <i>OF</i> {String(interview.Number_of_Question).padStart(2, "0")}</span><span>{Math.round((question.question_number / interview.Number_of_Question) * 100)}% COMPLETE</span></div>
      <div className="progress-track"><div style={{ width: `${(question.question_number / interview.Number_of_Question) * 100}%` }} /></div>
      <div className="interview-card"><div className="question-side"><div className="interviewer-tag"><span className="interviewer-mark">N</span><span>NOVA <small>YOUR INTERVIEWER</small></span><span className="audio-wave"><i></i><i></i><i></i><i></i><i></i></span></div><div className="question-content"><span className="eyebrow">TAKE A MOMENT. THERE'S NO RUSH.</span><h1>{question.question}</h1><p>Listen to the question, gather your thoughts, and answer like you would in the room.</p><button type="button" className="replay-button" onClick={() => { if ("speechSynthesis" in window) { window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(question.question)); } }}>◖ &nbsp; Hear the question again</button></div><div className="question-foot"><span>YOUR SPACE TO THINK</span><span>✳</span></div></div>
        <form className="answer-side" onSubmit={(event) => submitAnswer(event, navigate)}><div className="answer-heading"><span>YOUR ANSWER</span><span className="answer-private">⌑ PRIVATE</span></div><textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Start wherever feels right. You can write your answer or use the microphone to speak naturally..." required maxLength={20000} /><div className="answer-tools"><button type="button" onClick={toggleRecording} className={`record-button ${recording ? "is-recording" : ""}`}><span className="mic-icon">{recording ? "■" : "●"}</span>{recording ? "Stop recording" : "Record answer"}</button><span>{answer.length > 0 ? `${answer.trim().split(/\s+/).length} words` : "Speak or write — your choice"}</span></div><div className="answer-bottom"><span>Take your time. You can pause while recording.</span><button className="button button-primary" disabled={submitting || !answer.trim()}>{submitting ? "Reflecting..." : question.question_number === interview.Number_of_Question ? "Finish interview" : "Submit answer"} <span>→</span></button></div></form></div>
      <div className="interview-reassurance"><span>✳</span> This is practice, not a test. Be yourself.</div>
    </div>
  );
}
