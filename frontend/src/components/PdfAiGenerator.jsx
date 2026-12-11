
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Sparkles,
  CheckCircle2,
  Clock3,
  Target,
  BookOpen,
  ArrowRight,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";
import "./PdfAiGenerator.css";

const PdfAiGenerator = ({ uploadedFile }) => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState(null);
  const [error, setError] = useState("");

  const generateQuestions = async () => {
    if (loading) return;

    if (!uploadedFile?.filename) {
      setError("Please upload a study file first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setQuestions(null);

      sessionStorage.removeItem("pdfAiQuestions");

      const response = await fetch(
        "http://localhost:5003/api/pdf-ai/generate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            filename: uploadedFile.filename,
          }),
        }
      );

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          "Server returned an invalid response. Please try again."
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Question generation failed."
        );
      }

      const generatedQuestions = data.questions;

      const validQuestions = ["easy", "medium", "hard"].every(
        (key) =>
          Array.isArray(generatedQuestions?.[key]) &&
          generatedQuestions[key].length === 10
      );

      if (!validQuestions) {
        throw new Error(
          "Invalid examination response. Please generate again."
        );
      }

      // Validate the question structure before saving.
      for (const section of ["easy", "medium", "hard"]) {
        for (const question of generatedQuestions[section]) {
          if (
            !question ||
            typeof question.question !== "string" ||
            !Array.isArray(question.options) ||
            question.options.length !== 4 ||
            typeof question.answer !== "string" ||
            !question.options.includes(question.answer)
          ) {
            throw new Error(
              "Some generated questions are invalid. Please try again."
            );
          }
        }
      }

      sessionStorage.setItem(
        "pdfAiQuestions",
        JSON.stringify(generatedQuestions)
      );

      setQuestions(generatedQuestions);
    } catch (err) {
      console.error("PDF AI frontend error:", err);

      setError(
        err.message ||
          "Something went wrong while generating questions."
      );
    } finally {
      setLoading(false);
    }
  };

  const startExam = () => {
    if (!sessionStorage.getItem("pdfAiQuestions")) {
      setError("Please generate the questions first.");
      return;
    }

    navigate("/pdf-ai/instructions");
  };

  const fileName =
    uploadedFile?.originalname ||
    uploadedFile?.originalName ||
    uploadedFile?.filename ||
    "Uploaded study document";

  return (
    <main className="pdf-ai-workspace">
      <header className="pdf-ai-heading">
        <div className="pdf-ai-tag">
          <Sparkles size={14} />
          <span>AI POWERED ASSESSMENT</span>
        </div>

        <h1>PDF Exam Generator</h1>

        <p>
          Convert your study material into a timed examination
          with 30 AI-generated questions.
        </p>
      </header>

      <section className="pdf-ai-card">
        <div className="pdf-ai-card-heading">
          <div>
            <h2>Exam Preparation</h2>
            <p>
              Generate your examination from the uploaded document.
            </p>
          </div>

          <div className="pdf-ai-icon">
            <Sparkles size={22} />
          </div>
        </div>

        {uploadedFile?.filename && (
          <div className="pdf-ai-file">
            <div className="pdf-ai-file-icon">
              <FileText size={23} />
              <span>PDF</span>
            </div>

            <div className="pdf-ai-file-info">
              <strong title={fileName}>{fileName}</strong>

              <span>
                <CheckCircle2 size={14} />
                File uploaded successfully
              </span>
            </div>

            <CheckCircle2
              className="pdf-ai-file-check"
              size={21}
            />
          </div>
        )}

        <div className="pdf-ai-exam-details">
          <div className="pdf-ai-stat">
            <span>
              <BookOpen size={15} />
              Total Questions
            </span>
            <strong>30</strong>
          </div>

          <div className="pdf-ai-stat">
            <span>
              <Clock3 size={15} />
              Duration
            </span>
            <strong>75 Min</strong>
          </div>

          <div className="pdf-ai-stat">
            <span>
              <Target size={15} />
              Total Marks
            </span>
            <strong>60</strong>
          </div>
        </div>

        <div className="pdf-ai-section-preview">
          <div className="pdf-ai-section-heading">
            <div>
              <h3>Examination Structure</h3>
              <p>
                Three difficulty levels with individual time limits.
              </p>
            </div>
          </div>

          <div className="pdf-ai-level">
            <span className="level-dot easy-dot" />

            <div className="pdf-ai-level-info">
              <strong>Easy</strong>
              <small>10 Questions · 20 Minutes</small>
            </div>

            <b>10 Marks</b>
          </div>

          <div className="pdf-ai-level">
            <span className="level-dot medium-dot" />

            <div className="pdf-ai-level-info">
              <strong>Medium</strong>
              <small>10 Questions · 25 Minutes</small>
            </div>

            <b>20 Marks</b>
          </div>

          <div className="pdf-ai-level">
            <span className="level-dot hard-dot" />

            <div className="pdf-ai-level-info">
              <strong>Hard</strong>
              <small>10 Questions · 30 Minutes</small>
            </div>

            <b>30 Marks</b>
          </div>
        </div>

        {error && (
          <div className="pdf-ai-error" role="alert">
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        {!questions ? (
          <button
            type="button"
            className="pdf-ai-generate-btn"
            onClick={generateQuestions}
            disabled={loading || !uploadedFile?.filename}
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="pdf-ai-spinner"
                />
                Generating Examination...
              </>
            ) : (
              <>
                Generate Examination
                <ArrowRight size={19} />
              </>
            )}
          </button>
        ) : (
          <div className="pdf-ai-ready">
            <div className="pdf-ai-ready-info">
              <CheckCircle2 size={21} />

              <div>
                <strong>Examination Ready</strong>
                <p>
                  All 30 questions have been generated successfully.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="pdf-ai-generate-btn"
              onClick={startExam}
            >
              View Exam Instructions
              <ArrowRight size={19} />
            </button>
          </div>
        )}

        <p className="pdf-ai-note">
          Your generated questions will be available throughout
          the examination session.
        </p>
      </section>
    </main>
  );
};

export default PdfAiGenerator;
