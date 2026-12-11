
/* global require, process, module, __dirname */

const { GoogleGenAI } = require("@google/genai");
const { extractText } = require("./pdfTextExtractor");
const db = require("../db");
const path = require("path");
const fs = require("fs");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const AI_MODEL = "gemini-3.5-flash-lite";
const MAX_ATTEMPTS = 3;

// =====================================
// COMMON HELPERS
// =====================================

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const shouldRetry = (error) => {
  const status = Number(
    error.status ||
    error.statusCode ||
    error.response?.status
  );

  // Do not retry permanent client/configuration errors.
  if ([400, 401, 403, 404].includes(status)) {
    return false;
  }

  // Retry rate limits and temporary server failures.
  if (
    status === 429 ||
    status >= 500
  ) {
    return true;
  }

  // Network, parsing and invalid AI response errors.
  return !status;
};

const parseAIJson = (text) => {
  if (!text || typeof text !== "string") {
    throw new Error("AI returned an empty response.");
  }

  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  return JSON.parse(cleaned);
};

// =====================================
// VALIDATE QUESTIONS
// =====================================

const validateQuestions = (questions, difficulty) => {
  const marksMap = {
    easy: 1,
    medium: 2,
    hard: 3,
  };

  if (!Array.isArray(questions) || questions.length !== 10) {
    throw new Error(
      `${difficulty} must contain exactly 10 questions.`
    );
  }

  const seen = new Set();

  return questions.map((question, index) => {
    if (
      !question ||
      typeof question.question !== "string" ||
      !question.question.trim()
    ) {
      throw new Error(
        `Invalid question ${index + 1} in ${difficulty}.`
      );
    }

    if (
      !Array.isArray(question.options) ||
      question.options.length !== 4 ||
      question.options.some(
        (option) =>
          typeof option !== "string" || !option.trim()
      )
    ) {
      throw new Error(
        `Invalid options in ${difficulty} question ${index + 1}.`
      );
    }

    const options = question.options.map((option) =>
      option.trim()
    );

    if (new Set(options).size !== 4) {
      throw new Error(
        `Duplicate options in ${difficulty} question ${index + 1}.`
      );
    }

    if (
      typeof question.answer !== "string" ||
      !options.includes(question.answer.trim())
    ) {
      throw new Error(
        `Invalid answer in ${difficulty} question ${index + 1}.`
      );
    }

    const normalized = question.question
      .trim()
      .toLowerCase();

    if (seen.has(normalized)) {
      throw new Error(
        `Duplicate question in ${difficulty} section.`
      );
    }

    seen.add(normalized);

    return {
      question: question.question.trim(),
      options,
      answer: question.answer.trim(),
      marks: marksMap[difficulty],
    };
  });
};

// =====================================
// GENERATE ONE DIFFICULTY
// =====================================

const generateDifficultyQuestions = async (
  studyText,
  difficulty
) => {
  const marksMap = {
    easy: 1,
    medium: 2,
    hard: 3,
  };

  const marks = marksMap[difficulty];

  const prompt = `
Create exactly 10 unique ${difficulty.toUpperCase()} MCQ questions
using ONLY the study material below.

Rules:
1. Generate exactly 10 questions.
2. Every question must have exactly 4 options.
3. Only one option must be correct.
4. The answer must exactly match one option.
5. Do not repeat questions.
6. Do not use information outside the study material.
7. Each question must carry ${marks} marks.
8. Return valid JSON only.

Required format:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Option A",
      "marks": ${marks}
    }
  ]
}

Study Material:
${studyText}
`;

  let lastError;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      console.log(
        `[PDF AI] ${difficulty}: attempt ${attempt}/${MAX_ATTEMPTS}`
      );

      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsed = parseAIJson(response.text);

      const validated = validateQuestions(
        parsed.questions,
        difficulty
      );

      console.log(
        `[PDF AI] ${difficulty}: 10 questions generated successfully.`
      );

      return validated;
    } catch (error) {
      lastError = error;

      console.error(
        `[PDF AI] ${difficulty} attempt ${attempt} failed:`,
        error.message
      );

      if (
        attempt === MAX_ATTEMPTS ||
        !shouldRetry(error)
      ) {
        break;
      }

      // Exponential backoff: 2 seconds, then 4 seconds.
      const delay = 2000 * Math.pow(2, attempt - 1);

      console.log(
        `[PDF AI] Retrying ${difficulty} after ${delay}ms.`
      );

      await sleep(delay);
    }
  }

  throw new Error(
    `${difficulty} generation failed: ${
      lastError?.message || "Unknown error"
    }`
  );
};

// =====================================
// GENERATE MCQ QUESTIONS
// =====================================

const generateQuestions = async (req, res) => {
  try {
    const { filename } = req.body;

    if (!filename || typeof filename !== "string") {
      return res.status(400).json({
        success: false,
        message: "Uploaded filename is required.",
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      console.error("[PDF AI] GEMINI_API_KEY is missing.");

      return res.status(500).json({
        success: false,
        message: "AI service configuration is missing.",
      });
    }

    const uploadDir = path.resolve(__dirname, "../uploads/pdfs");
    const safeFilename = path.basename(filename);
    const filePath = path.resolve(uploadDir, safeFilename);

    if (
      safeFilename !== filename ||
      path.dirname(filePath) !== uploadDir ||
      !fs.existsSync(filePath)
    ) {
      return res.status(404).json({
        success: false,
        message: "Uploaded study file not found.",
      });
    }

    const studyText = await extractText(filePath);

    if (!studyText || !studyText.trim()) {
      return res.status(400).json({
        success: false,
        message: "No readable text found in the uploaded file.",
      });
    }

    const material = studyText.trim().slice(0, 30000);

    console.log("[PDF AI] Starting question generation.");

    // Sequential generation avoids sending 3 requests together.
    const easy = await generateDifficultyQuestions(
      material,
      "easy"
    );

    const medium = await generateDifficultyQuestions(
      material,
      "medium"
    );

    const hard = await generateDifficultyQuestions(
      material,
      "hard"
    );

    const questions = {
      easy,
      medium,
      hard,
    };

    console.log(
      "[PDF AI] Successfully generated all 30 questions."
    );

    return res.status(200).json({
      success: true,
      message: "Questions generated successfully.",
      questions,
    });
  } catch (error) {
    console.error("[PDF AI] Generation failed:", {
      message: error.message,
      status: error.status || error.statusCode,
      stack: error.stack,
    });

    return res.status(503).json({
      success: false,
      message:
        "Question generation is temporarily unavailable. Please try again.",
    });
  }
};

// =====================================
// SAVE PDF AI EXAM HISTORY
// =====================================

const saveExamHistory = async (req, res) => {
  try {
    const {
      originalFilename,
      storedFilename,
      answerSheet,
    } = req.body;

    if (
      !originalFilename ||
      !storedFilename ||
      !answerSheet ||
      typeof answerSheet !== "object"
    ) {
      return res.status(400).json({
        success: false,
        message: "Exam history details are required.",
      });
    }

    const safeFilename = path.basename(storedFilename);

    if (safeFilename !== storedFilename) {
      return res.status(400).json({
        success: false,
        message: "Invalid uploaded filename.",
      });
    }

    const uploadDir = path.resolve(__dirname, "../uploads/pdfs");
    const filePath = path.resolve(uploadDir, safeFilename);

    if (
      path.dirname(filePath) !== uploadDir ||
      !fs.existsSync(filePath)
    ) {
      return res.status(404).json({
        success: false,
        message: "Original uploaded PDF was not found.",
      });
    }

    const sections = ["easy", "medium", "hard"];

    let totalMarks = 0;
    let obtainedMarks = 0;

    for (const section of sections) {
      const questions = answerSheet[section];

      if (!Array.isArray(questions) || questions.length !== 10) {
        return res.status(400).json({
          success: false,
          message: "Complete answer sheet is required.",
        });
      }

      for (const question of questions) {
        if (
          typeof question.marks !== "number" ||
          typeof question.isCorrect !== "boolean"
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid answer sheet data.",
          });
        }

        totalMarks +=
          section === "easy" ? 1 :
          section === "medium" ? 2 : 3;

        if (question.isCorrect) {
          obtainedMarks += question.marks;
        }
      }
    }

    const [result] = await db.query(
      `INSERT INTO pdf_ai_history
       (user_id, original_filename, stored_filename,
        marks, total_marks, answer_sheet)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        path.basename(originalFilename),
        safeFilename,
        obtainedMarks,
        totalMarks,
        JSON.stringify(answerSheet),
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Exam history saved successfully.",
      historyId: result.insertId,
      marks: obtainedMarks,
      totalMarks,
    });
  } catch (error) {
    console.error("Save exam history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save exam history.",
    });
  }
};

// =====================================
// GET LOGGED-IN USER HISTORY
// =====================================

const getExamHistory = async (req, res) => {
  try {
    const [history] = await db.query(
      `SELECT
        id,
        original_filename,
        marks,
        total_marks,
        completed_at
       FROM pdf_ai_history
       WHERE user_id = ?
       ORDER BY completed_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    console.error("Get exam history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch exam history.",
    });
  }
};

// =====================================
// GET SINGLE ANSWER SHEET
// =====================================

const getExamAnswerSheet = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, original_filename, marks, total_marks,
              answer_sheet, completed_at
       FROM pdf_ai_history
       WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Exam history not found.",
      });
    }

    return res.status(200).json({
      success: true,
      history: rows[0],
    });
  } catch (error) {
    console.error("Get answer sheet error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch answer sheet.",
    });
  }
};

// =====================================
// VIEW / DOWNLOAD ORIGINAL PDF
// =====================================

const downloadHistoryPdf = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT stored_filename, original_filename
       FROM pdf_ai_history
       WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "PDF history not found.",
      });
    }

    const uploadDir = path.resolve(__dirname, "../uploads/pdfs");
    const filename = path.basename(rows[0].stored_filename);
    const filePath = path.resolve(uploadDir, filename);

    if (
      path.dirname(filePath) !== uploadDir ||
      !fs.existsSync(filePath)
    ) {
      return res.status(404).json({
        success: false,
        message: "Original PDF file not found.",
      });
    }

    return res.download(filePath, rows[0].original_filename);
  } catch (error) {
    console.error("Download history PDF error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to download PDF.",
    });
  }
};

module.exports = {
  generateQuestions,
  saveExamHistory,
  getExamHistory,
  getExamAnswerSheet,
  downloadHistoryPdf,
};
