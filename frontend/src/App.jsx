
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

import ExamInstructions from "./pages/PdfAI/ExamInstructions";
import ExamPage from "./pages/PdfAI/ExamPage";
import ResultPage from "./pages/PdfAI/ResultPage";
import ExamRouteGuard from "./pages/PdfAI/ExamRouteGuard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Student Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />

        {/* PDF AI Routes */}
        <Route
          path="/pdf-ai/instructions"
          element={<ExamInstructions />}
        />

        <Route
          path="/pdf-ai/exam/:section"
          element={
            <ExamRouteGuard>
              <ExamPage />
            </ExamRouteGuard>
          }
        />

        <Route
          path="/pdf-ai/result"
          element={
            <ExamRouteGuard requireResult>
              <ResultPage />
            </ExamRouteGuard>
          }
        />

        <Route
          path="/pdf-ai/answer-sheet"
          element={
            <ExamRouteGuard requireResult>
              <ResultPage />
            </ExamRouteGuard>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin-login"
          element={<AdminLogin />}
        />

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
