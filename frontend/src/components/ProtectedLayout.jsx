import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useInterview } from "../context/InterviewContext.jsx";
import Logo from "./Logo.jsx";

export default function ProtectedLayout() {
  const { user, signOut } = useAuth();
  const {
    error,
    notice,
    dismissError,
    dismissNotice,
    clearMessages,
    signOutCleanup,
    loadHistory,
    setError,
  } = useInterview();
  const location = useLocation();
  const navigate = useNavigate();
  const section = location.pathname.startsWith("/history")
    ? "history"
    : location.pathname.startsWith("/practice")
      ? "practice"
      : location.pathname.startsWith("/interview") || location.pathname === "/success"
        ? "interview"
        : "home";
  const headerLabel = section === "history"
    ? "YOUR JOURNEY"
    : section === "practice"
      ? "PRACTICE SPACE"
      : "NOVA INTERVIEW STUDIO";

  function goTo(path) {
    clearMessages();
    navigate(path);
  }

  function openHistory() {
    clearMessages();
    navigate("/history");
    loadHistory().catch((err) => setError(err.message));
  }

  function logout() {
    signOutCleanup();
    signOut();
    navigate("/");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav">
          <NavLink className={section === "home" ? "active" : ""} to="/home" onClick={clearMessages}><span>⌂</span> Overview</NavLink>
          <NavLink className={section === "practice" || section === "interview" ? "active" : ""} to="/practice" onClick={clearMessages}><span>✳</span> Practice</NavLink>
          <button className={section === "history" ? "active" : ""} onClick={openHistory}><span>◷</span> My history</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="side-tip"><span className="tip-star">✳</span><b>A little practice<br />goes a long way.</b><small>Your next opportunity is closer than you think.</small><button onClick={() => goTo("/practice")}>Start a session <span>→</span></button></div>
          <div className="profile-row"><div className="profile-avatar">{user?.name?.slice(0, 1)?.toUpperCase() || "N"}</div><span className="profile-name">{user?.name || "Your account"}<small>{user?.email}</small></span><button aria-label="Log out" className="logout-button" onClick={logout}>↗</button></div>
        </div>
      </aside>
      <main className="workspace">
        <header className="workspace-header"><span>{headerLabel}</span><div className="header-right"><span className="status-pill"><i></i> YOUR PRIVATE WORKSPACE</span><div className="header-avatar">{user?.name?.slice(0, 1)?.toUpperCase() || "N"}</div></div></header>
        <div className="workspace-content">
          {notice && <div className="notice-banner">{notice}<button onClick={dismissNotice}>×</button></div>}
          {error && <div className="error-banner" role="alert">{error}<button onClick={dismissError}>×</button></div>}
          <Outlet />
        </div>
      </main>
    </div>
  );
}
