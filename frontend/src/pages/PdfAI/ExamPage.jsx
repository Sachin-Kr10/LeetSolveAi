
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./ExamPage.css";

const SECTIONS = {
  easy: { title: "Easy", duration: 20, marks: 1 },
  medium: { title: "Medium", duration: 25, marks: 2 },
  hard: { title: "Hard", duration: 30, marks: 3 },
};

const ORDER = ["easy", "medium", "hard"];

const readStorage = (key, fallback) => {
  try {
    return JSON.parse(sessionStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const getCorrectAnswer = (question) => {
  const answer = String(question.answer || "").trim();

  if (/^[A-D]$/i.test(answer)) {
    const index = answer.toUpperCase().charCodeAt(0) - 65;
    return question.options[index] || answer;
  }

  return answer;
};

const ExamPage = () => {
  const { section: sectionKey } = useParams();
  const navigate = useNavigate();

  const questions = useMemo(
    () => readStorage("pdfAiQuestions", null),
    []
  );

  const section = SECTIONS[sectionKey];

  // Automatically scroll to top whenever section changes
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [sectionKey]);

  const [answers, setAnswers] = useState(() =>
    readStorage("pdfAiAnswers", {
      easy: {},
      medium: {},
      hard: {},
    })
  );

  const [sectionTimers, setSectionTimers] = useState(() => ({
    easy: Number(sessionStorage.getItem("pdfAiTimer_easy") ?? 1200),
    medium: Number(sessionStorage.getItem("pdfAiTimer_medium") ?? 1500),
    hard: Number(sessionStorage.getItem("pdfAiTimer_hard") ?? 1800),
  }));

  // Submission state belongs to a specific section
  const [submission, setSubmission] = useState({
    sectionKey,
    submitting: false,
  });

  const submitting =
    submission.sectionKey === sectionKey &&
    submission.submitting;

  const sectionQuestions = useMemo(
    () => questions?.[sectionKey] || [],
    [questions, sectionKey]
  );

  const validExam = Boolean(
    questions &&
      ORDER.every(
        (key) =>
          Array.isArray(questions[key]) &&
          questions[key].length === 10
      )
  );

  const timeLeft = sectionTimers[sectionKey] ?? 0;

  const attempted = Object.keys(
    answers[sectionKey] || {}
  ).length;

  // Complete section and save final exam history
  const completeSection = useCallback(async () => {
    if (!section || !validExam || submitting) return;

    const completedKey = `pdfAiCompleted_${sectionKey}`;

    if (sessionStorage.getItem(completedKey) === "true") {
      return;
    }

    sessionStorage.setItem(completedKey, "true");

    setSubmission({
      sectionKey,
      submitting: true,
    });

    try {
      const savedAnswers = readStorage("pdfAiAnswers", {
        easy: {},
        medium: {},
        hard: {},
      });

      const sectionResult = sectionQuestions.map((question, index) => {
        const selectedAnswer =
          savedAnswers[sectionKey]?.[index] || null;

        const correctAnswer = getCorrectAnswer(question);
        const isCorrect = selectedAnswer === correctAnswer;

        return {
          question: question.question,
          options: question.options,
          selectedAnswer,
          correctAnswer,
          isCorrect,
          marks: isCorrect ? section.marks : 0,
        };
      });

      const updatedResults = {
        ...readStorage("pdfAiResults", {}),
        [sectionKey]: sectionResult,
      };

      sessionStorage.setItem(
        "pdfAiResults",
        JSON.stringify(updatedResults)
      );

      sessionStorage.removeItem(`pdfAiTimer_${sectionKey}`);

      const currentIndex = ORDER.indexOf(sectionKey);

      // Final Hard section: save exam history in MySQL
      if (currentIndex === ORDER.length - 1) {
        const token = localStorage.getItem("token");

        const uploadedFile = readStorage(
          "pdfAiUploadedFile",
          null
        );

        if (!token) {
          throw new Error(
            "Please login again to save your exam."
          );
        }

        if (
          !uploadedFile?.originalName ||
          !uploadedFile?.filename
        ) {
          throw new Error(
            "Uploaded PDF details were not found. Please upload your PDF again."
          );
        }

        const savedKey = `pdfAiHistorySaved_${uploadedFile.filename}`;

        if (sessionStorage.getItem(savedKey) !== "true") {
          const response = await fetch(
            "http://localhost:5003/api/pdf-ai/history",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                originalFilename: uploadedFile.originalName,
                storedFilename: uploadedFile.filename,
                answerSheet: updatedResults,
              }),
            }
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              data.message || "Unable to save exam history."
            );
          }

          sessionStorage.setItem(savedKey, "true");
        }

        navigate("/pdf-ai/result");
      } else {
        const nextSection = ORDER[currentIndex + 1];

        navigate(`/pdf-ai/exam/${nextSection}`);
      }
    } catch (error) {
      console.error("Exam submission error:", error);

      sessionStorage.removeItem(completedKey);

      setSubmission({
        sectionKey,
        submitting: false,
      });

      window.alert(
        error.message ||
          "Unable to save exam history. Please try again."
      );
    }
  }, [
    section,
    sectionKey,
    sectionQuestions,
    validExam,
    submitting,
    navigate,
  ]);

  // Section timer
  useEffect(() => {
    if (!section || !validExam || submitting) return;

    const timer = setTimeout(() => {
      if (timeLeft <= 1) {
        setSectionTimers((previous) => ({
          ...previous,
          [sectionKey]: 0,
        }));

        sessionStorage.setItem(
          `pdfAiTimer_${sectionKey}`,
          "0"
        );

        completeSection();
        return;
      }

      const nextTime = timeLeft - 1;

      setSectionTimers((previous) => ({
        ...previous,
        [sectionKey]: nextTime,
      }));

      sessionStorage.setItem(
        `pdfAiTimer_${sectionKey}`,
        String(nextTime)
      );
    }, 1000);

    return () => clearTimeout(timer);
  }, [
    timeLeft,
    sectionKey,
    section,
    validExam,
    submitting,
    completeSection,
  ]);

  const selectAnswer = (questionIndex, option) => {
    if (submitting) return;

    const updatedAnswers = {
      ...answers,
      [sectionKey]: {
        ...answers[sectionKey],
        [questionIndex]: option,
      },
    };

    setAnswers(updatedAnswers);

    sessionStorage.setItem(
      "pdfAiAnswers",
      JSON.stringify(updatedAnswers)
    );
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  if (!section) {
    return (
      <div className="exam-container">
        <h2>Invalid Examination Section</h2>
        <button onClick={() => navigate("/pdf-ai/instructions")}>
          Return to Instructions
        </button>
      </div>
    );
  }

  if (!validExam) {
    return (
      <div className="exam-container">
        <h2>Exam Questions Not Found</h2>
        <p>Please generate the examination again.</p>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  const sectionIndex = ORDER.indexOf(sectionKey);

  return (
    <main className="exam-page">
      <header className="exam-topbar">
        <div>
          <p className="exam-eyebrow">ONLINE ASSESSMENT</p>
          <h1>Examination Portal</h1>
        </div>

        <button
          className="exam-exit-btn"
          onClick={() => navigate("/dashboard")}
        >
          Exit Exam
        </button>
      </header>

      <section className="exam-progress-card">
        <div className="exam-progress-heading">
          <span>Examination Progress</span>
          <strong>Section {sectionIndex + 1} of 3</strong>
        </div>

        <div className="exam-progress-track">
          <div
            className="exam-progress-fill"
            style={{
              width: `${((sectionIndex + 1) / 3) * 100}%`,
            }}
          />
        </div>

        <div className="exam-step-list">
          {ORDER.map((key, index) => (
            <div
              key={key}
              className={`exam-step ${
                key === sectionKey ? "active" : ""
              } ${
                index < sectionIndex ? "completed" : ""
              }`}
            >
              <span>
                {index < sectionIndex ? "✓" : index + 1}
              </span>
              {SECTIONS[key].title}
            </div>
          ))}
        </div>
      </section>

      <section className="exam-section-heading">
        <div>
          <p className="exam-eyebrow">
            SECTION {sectionIndex + 1}
          </p>
          <h2>{section.title} Assessment</h2>
          <p>Answer all questions within the allocated time.</p>
        </div>

        <div
          className={`exam-countdown ${
            timeLeft <= 60 ? "urgent" : ""
          }`}
        >
          <span>TIME REMAINING</span>
          <strong>{formatTime(timeLeft)}</strong>
        </div>
      </section>

      <section className="exam-stats-row">
        <div className="exam-stat">
          <span>Total Questions</span>
          <strong>10</strong>
        </div>

        <div className="exam-stat">
          <span>Attempted</span>
          <strong>{attempted}/10</strong>
        </div>

        <div className="exam-stat">
          <span>Marks per Question</span>
          <strong>{section.marks}</strong>
        </div>
      </section>

      <section className="exam-question-list">
        {sectionQuestions.map((question, index) => (
          <article className="exam-question-card" key={index}>
            <div className="exam-question-title">
              <span>
                QUESTION {String(index + 1).padStart(2, "0")}
              </span>

              <small>
                {section.marks}{" "}
                {section.marks === 1 ? "Mark" : "Marks"}
              </small>
            </div>

            <h3>{question.question}</h3>

            <div className="exam-answer-options">
              {question.options.map((option, optionIndex) => (
                <label
                  key={optionIndex}
                  className={
                    answers[sectionKey]?.[index] === option
                      ? "selected"
                      : ""
                  }
                >
                  <input
                    type="radio"
                    name={`question-${sectionKey}-${index}`}
                    checked={
                      answers[sectionKey]?.[index] === option
                    }
                    onChange={() =>
                      selectAnswer(index, option)
                    }
                  />

                  <span className="option-letter">
                    {String.fromCharCode(65 + optionIndex)}
                  </span>

                  <span>{option}</span>
                </label>
              ))}
            </div>
          </article>
        ))}
      </section>

      <footer className="exam-submit-area">
        <p>{10 - attempted} questions remaining</p>

        <button
          className="exam-primary-btn"
          onClick={completeSection}
          disabled={submitting}
        >
          {submitting
            ? "Submitting..."
            : sectionKey === "hard"
              ? "Submit Final Examination"
              : `Submit ${section.title} Section`}
          <span>→</span>
        </button>
      </footer>
    </main>
  );
};

export default ExamPage;
