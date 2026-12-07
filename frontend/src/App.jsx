import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { InterviewProvider } from "./context/InterviewContext.jsx";
import ProtectedLayout from "./components/ProtectedLayout.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import PracticePage from "./pages/PracticePage.jsx";
import InterviewPage from "./pages/InterviewPage.jsx";
import SuccessPage from "./pages/SuccessPage.jsx";
import HistoryPage from "./pages/HistoryPage.jsx";

function PublicRoute() {
  const { token } = useAuth();
  return token ? <Navigate to="/home" replace /> : <LandingPage />;
}

function ProtectedRoute() {
  const { token } = useAuth();
  return token ? <ProtectedLayout /> : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <InterviewProvider>
          <Routes>
            <Route path="/" element={<PublicRoute />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/interview/:interviewId" element={<InterviewPage />} />
              <Route path="/success" element={<SuccessPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/history/:interviewId" element={<HistoryPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </InterviewProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
