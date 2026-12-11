
/* global require, module, __dirname */

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const userAuth = require("../middleware/userAuth");

const {
  generateQuestions,
  saveExamHistory,
  getExamHistory,
  getExamAnswerSheet,
  downloadHistoryPdf,
} = require("../controllers/pdfAiController");

const router = express.Router();

const uploadDir = path.join(__dirname, "../uploads/pdfs");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const allowedExtensions = [
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".txt",
  ".rtf",
];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 50 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (allowedExtensions.includes(extension)) {
      return cb(null, true);
    }

    cb(
      new Error(
        "Only PDF, DOC, DOCX, PPT, PPTX, TXT and RTF files are allowed."
      )
    );
  },
});

// =====================================
// UPLOAD STUDY FILE
// =====================================

router.post("/upload", (req, res) => {
  upload.single("studyFile")(req, res, (error) => {
    if (error) {
      if (
        error instanceof multer.MulterError &&
        error.code === "LIMIT_FILE_SIZE"
      ) {
        return res.status(400).json({
          success: false,
          message: "File size must not exceed 50 MB.",
        });
      }

      return res.status(400).json({
        success: false,
        message: error.message || "File upload failed.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a study file.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "File uploaded successfully!",
      file: {
        originalName: req.file.originalname,
        filename: req.file.filename,
        size: req.file.size,
      },
    });
  });
});

// =====================================
// GENERATE MCQ QUESTIONS
// =====================================

router.post("/generate", generateQuestions);

// =====================================
// PDF AI HISTORY APIs
// =====================================

router.post("/history", userAuth, saveExamHistory);

router.get("/history", userAuth, getExamHistory);

router.get(
  "/history/:id/pdf",
  userAuth,
  downloadHistoryPdf
);

router.get(
  "/history/:id",
  userAuth,
  getExamAnswerSheet
);

module.exports = router;
