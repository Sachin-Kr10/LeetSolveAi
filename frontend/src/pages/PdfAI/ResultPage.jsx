
import { useNavigate, useLocation } from "react-router-dom";
import "./ExamPage.css";

const SECTIONS = [
  { key: "easy", title: "Easy", maxMarks: 10 },
  { key: "medium", title: "Medium", maxMarks: 20 },
  { key: "hard", title: "Hard", maxMarks: 30 },
];

const readResults = () => {
  try {
    return JSON.parse(sessionStorage.getItem("pdfAiResults")) || {};
  } catch {
    return {};
  }
};

const ResultPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const results = readResults();
  const isAnswerSheet = location.pathname === "/pdf-ai/answer-sheet";

  const allResults = SECTIONS.flatMap(
    (section) => results[section.key] || []
  );

  const totalMarks = allResults.reduce(
    (total, item) => total + (Number(item.marks) || 0),
    0
  );

  const percentage = Math.round((totalMarks / 60) * 100);

  const correctCount = allResults.filter(
    (item) => item.isCorrect
  ).length;

  const hasCompleteResults = SECTIONS.every(
    (section) =>
      Array.isArray(results[section.key]) &&
      results[section.key].length === 10
  );

  if (!hasCompleteResults) {
    return (
      <main className="exam-page">
        <div className="exam-panel">
          <h2>Result Not Available</h2>
          <p>Please complete all three examination sections first.</p>
          <button
            className="exam-primary-btn"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  if (isAnswerSheet) {
    return (
      <main className="exam-page">
        <div className="exam-result-page">
          <div className="result-hero">
            <p className="exam-eyebrow">EXAMINATION REVIEW</p>
            <h1>Complete Answer Sheet</h1>
            <p>Review your submitted answers and correct responses.</p>

            <div className="result-score">
              <strong>{totalMarks}</strong>
              <span>/ 60</span>
            </div>

            <p className="result-percentage">
              {correctCount} Correct Answers out of 30
            </p>
          </div>

          <div className="answer-sheet">
            {SECTIONS.map((section) => (
              <div className="answer-section" key={section.key}>
                <h2>{section.title} Section</h2>

                {(results[section.key] || []).map((item, index) => (
                  <article className="answer-review-card" key={index}>
                    <div className="answer-review-top">
                      <strong>Question {index + 1}</strong>

                      <span
                        className={
                          item.isCorrect
                            ? "answer-correct"
                            : "answer-wrong"
                        }
                      >
                        {item.isCorrect ? "Correct" : "Incorrect"}
                      </span>
                    </div>

                    <p className="answer-question">
                      {item.question}
                    </p>

                    <p>
                      <b>Your Answer:</b>{" "}
                      {item.selectedAnswer || "Not Attempted"}
                    </p>

                    <p>
                      <b>Correct Answer:</b> {item.correctAnswer}
                    </p>

                    <p>
                      <b>Marks Obtained:</b>{" "}
                      {item.marks}/{section.key === "easy" ? 1 : section.key === "medium" ? 2 : 3}
                    </p>
                  </article>
                ))}
              </div>
            ))}
          </div>

          <button
            className="exam-primary-btn result-back-btn"
            onClick={() => navigate("/pdf-ai/result")}
          >
            Back to Final Result
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="exam-page">
      <div className="exam-result-page">
        <div className="result-hero">
          <div className="result-check">✓</div>

          <p className="exam-eyebrow">
            EXAMINATION COMPLETED
          </p>

          <h1>Your Performance Report</h1>

          <p>Your examination has been submitted successfully.</p>

          <div className="result-score">
            <strong>{totalMarks}</strong>
            <span>/ 60</span>
          </div>

          <p className="result-percentage">
            {percentage}% Overall Score
          </p>
        </div>

        <div className="result-section-grid">
          {SECTIONS.map((section) => {
            const sectionResults = results[section.key] || [];

            const score = sectionResults.reduce(
              (total, item) => total + (Number(item.marks) || 0),
              0
            );

            const correct = sectionResults.filter(
              (item) => item.isCorrect
            ).length;

            return (
              <div className="result-section-card" key={section.key}>
                <span>{section.title}</span>
                <strong>
                  {score}/{section.maxMarks}
                </strong>
                <small>{correct} correct answers</small>
              </div>
            );
          })}
        </div>

        <div className="answer-sheet">
          <h2>Examination Summary</h2>
          <p>Total Questions: 30</p>
          <p>Correct Answers: {correctCount}</p>
          <p>Incorrect / Not Attempted: {30 - correctCount}</p>
          <p>Total Marks Obtained: {totalMarks}/60</p>
          <p>Overall Percentage: {percentage}%</p>
        </div>

        <button
          className="exam-primary-btn result-back-btn"
          onClick={() => navigate("/pdf-ai/answer-sheet")}
        >
          View Complete Answer Sheet →
        </button>

        <button
          className="exam-exit-btn result-back-btn"
          onClick={() => navigate("/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>
    </main>
  );
};

export default ResultPage;
