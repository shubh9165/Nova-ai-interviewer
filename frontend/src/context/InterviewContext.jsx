import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { request } from "../services/api.js";
import { useAuth } from "./AuthContext.jsx";

const InterviewContext = createContext(null);

export function InterviewProvider({ children }) {
  const { token } = useAuth();
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionCount, setQuestionCount] = useState(5);
  const [interview, setInterview] = useState(null);
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [recording, setRecording] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completedReport, setCompletedReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);
  const recognitionBaseRef = useRef("");
  const answerRef = useRef("");

  useEffect(() => {
    answerRef.current = answer;
  }, [answer]);

  useEffect(() => {
    if (!token) return;
    loadHistory().catch((err) => setError(err.message));
  }, [token]);

  useEffect(() => {
    if (!question || !("speechSynthesis" in window)) return undefined;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(question.question);
    utterance.rate = 0.96;
    window.speechSynthesis.speak(utterance);
    return () => window.speechSynthesis.cancel();
  }, [question]);

  async function loadHistory() {
    const data = await request("/api/interviews", { token });
    setHistory(data);
    return data;
  }

  async function startInterview(event, navigate) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const created = await request("/api/interviews", {
        token,
        method: "POST",
        body: JSON.stringify({
          role: role.trim(),
          difficulty,
          number_of_questions: Number(questionCount),
        }),
      });
      setInterview(created);
      setQuestion(created.questions[0]);
      setAnswer("");
      setCompletedReport(null);
      navigate(`/interview/${created.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function loadInterview(interviewId) {
    const detail = await request(`/api/interviews/${interviewId}`, { token });
    setInterview(detail);
    const nextQuestion = detail.questions.find((item) => !item.answer);
    setQuestion(nextQuestion || null);
    return detail;
  }

  function toggleRecording() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Voice recording is not supported in this browser. You can type your answer instead.");
      return;
    }
    if (recording) {
      recognitionRef.current?.stop();
      setRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognitionBaseRef.current = answerRef.current;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .filter((result) => result.isFinal)
        .map((result) => result[0].transcript.trim())
        .filter(Boolean)
        .join(" ");
      const updated = [recognitionBaseRef.current.trim(), transcript].filter(Boolean).join(" ");
      if (updated) {
        setAnswer(updated);
        answerRef.current = updated;
      }
    };
    recognition.onerror = () => {
      setRecording(false);
      setError("Microphone access failed. Check your browser permissions or type your answer.");
    };
    recognition.onend = () => setRecording(false);
    recognitionRef.current = recognition;
    recognition.start();
    setRecording(true);
    setError("");
  }

  async function submitAnswer(event, navigate) {
    event.preventDefault();
    if (!answer.trim() || !question || !interview) return;
    setSubmitting(true);
    setError("");
    try {
      const result = await request(`/api/interviews/${interview.id}/answers`, {
        token,
        method: "POST",
        body: JSON.stringify({ question_id: question.id, answer: answer.trim() }),
      });
      if (result.complete) {
        setCompletedReport(result.report);
        setQuestion(null);
        navigate("/success");
        await loadHistory();
      } else {
        setQuestion(result.question);
        setAnswer("");
        answerRef.current = "";
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
      setRecording(false);
      recognitionRef.current?.stop();
    }
  }

  function clearMessages() {
    setError("");
    setNotice("");
  }

  function dismissError() {
    setError("");
  }

  function dismissNotice() {
    setNotice("");
  }

  function signOutCleanup() {
    setInterview(null);
    setQuestion(null);
    setCompletedReport(null);
    setHistory([]);
    clearMessages();
    window.speechSynthesis?.cancel();
    recognitionRef.current?.stop();
  }

  const value = useMemo(
    () => ({
      role,
      setRole,
      difficulty,
      setDifficulty,
      questionCount,
      setQuestionCount,
      interview,
      question,
      answer,
      setAnswer,
      recording,
      submitting,
      completedReport,
      history,
      notice,
      error,
      setNotice,
      setError,
      loadHistory,
      startInterview,
      loadInterview,
      toggleRecording,
      submitAnswer,
      clearMessages,
      dismissError,
      dismissNotice,
      signOutCleanup,
    }),
    [
      role,
      difficulty,
      questionCount,
      interview,
      question,
      answer,
      recording,
      submitting,
      completedReport,
      history,
      notice,
      error,
    ],
  );
  return <InterviewContext.Provider value={value}>{children}</InterviewContext.Provider>;
}

export function useInterview() {
  const context = useContext(InterviewContext);
  if (!context) throw new Error("useInterview must be used within InterviewProvider.");
  return context;
}
