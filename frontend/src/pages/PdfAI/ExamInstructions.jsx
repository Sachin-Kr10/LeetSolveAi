
import { useNavigate } from "react-router-dom";
import "./ExamInstructions.css";

const ExamInstructions = () => {
  const navigate = useNavigate();

  const examSections = [
    {
      name: "Easy",
      questions: 10,
      duration: "20 Minutes",
      marks: 10,
      color: "easy",
    },
    {
      name: "Medium",
      questions: 10,
      duration: "25 Minutes",
      marks: 20,
      color: "medium",
    },
    {
      name: "Hard",
      questions: 10,
      duration: "30 Minutes",
      marks: 30,
      color: "hard",
    },
  ];

  const startExam = () => {
    const savedQuestions = sessionStorage.getItem("pdfAiQuestions");

    if (!savedQuestions) {
      alert("Please generate your questions before starting the exam.");
      navigate("/dashboard");
      return;
    }

    // Validate generated questions
    try {
      const questions = JSON.parse(savedQuestions);

      const validExam = ["easy", "medium", "hard"].every(
        (section) =>
          Array.isArray(questions[section]) &&
          questions[section].length === 10
      );

      if (!validExam) {
        alert("Exam questions are incomplete. Please generate again.");
        navigate("/dashboard");
        return;
      }
    } catch {
      alert("Invalid exam data. Please generate your questions again.");
      navigate("/dashboard");
      return;
    }

    // Clear previous attempt data
    const keysToClear = [
      "pdfAiCompleted_easy",
      "pdfAiCompleted_medium",
      "pdfAiCompleted_hard",
      "pdfAiAnswers",
      "pdfAiResults",
      "pdfAiTimer_easy",
      "pdfAiTimer_medium",
      "pdfAiTimer_hard",
    ];

    keysToClear.forEach((key) => {
      sessionStorage.removeItem(key);
    });

    // Reset section timers
    sessionStorage.setItem("pdfAiTimer_easy", "1200");
    sessionStorage.setItem("pdfAiTimer_medium", "1500");
    sessionStorage.setItem("pdfAiTimer_hard", "1800");

    // Reset answers
    sessionStorage.setItem(
      "pdfAiAnswers",
      JSON.stringify({
        easy: {},
        medium: {},
        hard: {},
      })
    );

    // Start a fresh examination
    navigate("/pdf-ai/exam/easy", { replace: true });
  };

  return (
    <main className="instructions-page">
      <div className="instructions-container">

        <header className="instructions-header">
          <span className="instructions-tag">
            PDF AI ASSESSMENT
          </span>

          <h1>Examination Instructions</h1>

          <p>
            Welcome to your online assessment. Please review the
            examination details and instructions before proceeding.
          </p>
        </header>

        <section className="instructions-summary">
          <div className="summary-card">
            <span>Total Questions</span>
            <strong>30</strong>
          </div>

          <div className="summary-card">
            <span>Total Duration</span>
            <strong>75 Min</strong>
          </div>

          <div className="summary-card">
            <span>Maximum Marks</span>
            <strong>60</strong>
          </div>
        </section>

        <section className="instructions-card">
          <div className="instructions-card-heading">
            <div>
              <h2>Examination Structure</h2>
              <p>Three sections with individual time limits.</p>
            </div>
          </div>

          <div className="exam-section-list">
            {examSections.map((section) => (
              <div
                className="exam-section-item"
                key={section.name}
              >
                <div className="exam-section-name">
                  <span className={`section-indicator ${section.color}`} />

                  <div>
                    <strong>{section.name} Section</strong>
                    <small>
                      {section.questions} Questions · {section.duration}
                    </small>
                  </div>
                </div>

                <strong className="section-marks">
                  {section.marks} Marks
                </strong>
              </div>
            ))}
          </div>
        </section>

        <section className="instructions-card">
          <h2>Important Examination Rules</h2>

          <ul className="instruction-rules">
            <li>There are 30 multiple-choice questions in total.</li>
            <li>Each section has a separate countdown timer.</li>
            <li>Easy must be submitted before Medium is unlocked.</li>
            <li>Medium must be submitted before Hard is unlocked.</li>
            <li>Submitted answers cannot be changed.</li>
            <li>The section is automatically submitted when its timer expires.</li>
            <li>There is no negative marking.</li>
            <li>Your result and answer sheet appear after the final section.</li>
          </ul>
        </section>

        <section className="instructions-notice">
          <strong>Before you begin</strong>
          <p>
            Make sure you have a stable internet connection and enough
            uninterrupted time to complete the examination.
          </p>
        </section>

        <footer className="instructions-actions">
          <button
            className="instructions-back"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </button>

          <button
            className="instructions-start"
            onClick={startExam}
          >
            Start Examination
            <span>→</span>
          </button>
        </footer>

      </div>
    </main>
  );
};

export default ExamInstructions;
