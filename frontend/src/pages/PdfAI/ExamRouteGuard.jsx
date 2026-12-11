
import { Navigate, useParams } from "react-router-dom";

const ORDER = ["easy", "medium", "hard"];

const ExamRouteGuard = ({ children, requireResult = false }) => {
  const { section } = useParams();

  const questions = sessionStorage.getItem("pdfAiQuestions");

  const validQuestions = (() => {
    try {
      const parsed = JSON.parse(questions);

      return ORDER.every(
        (key) =>
          Array.isArray(parsed?.[key]) &&
          parsed[key].length === 10
      );
    } catch {
      return false;
    }
  })();

  if (!validQuestions) {
    return <Navigate to="/dashboard" replace />;
  }

  if (requireResult) {
    const hardCompleted =
      sessionStorage.getItem("pdfAiCompleted_hard") === "true";

    if (!hardCompleted) {
      return <Navigate to="/pdf-ai/exam/easy" replace />;
    }

    return children;
  }

  const currentIndex = ORDER.indexOf(section);

  if (currentIndex === -1) {
    return <Navigate to="/pdf-ai/instructions" replace />;
  }

  if (currentIndex > 0) {
    const previousSection = ORDER[currentIndex - 1];

    const previousCompleted =
      sessionStorage.getItem(
        `pdfAiCompleted_${previousSection}`
      ) === "true";

    if (!previousCompleted) {
      return (
        <Navigate
          to={`/pdf-ai/exam/${previousSection}`}
          replace
        />
      );
    }
  }

  const currentCompleted =
    sessionStorage.getItem(
      `pdfAiCompleted_${section}`
    ) === "true";

  if (currentCompleted) {
    const nextSection = ORDER[currentIndex + 1];

    return (
      <Navigate
        to={
          nextSection
            ? `/pdf-ai/exam/${nextSection}`
            : "/pdf-ai/result"
        }
        replace
      />
    );
  }

  return children;
};

export default ExamRouteGuard;
