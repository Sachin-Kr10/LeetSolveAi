
/* global require, module */

const express = require("express");
const router = express.Router();

const userAuth = require("../middleware/userAuth");

const {
  getQuestions,
  getCategories,
  enrollCourse,
  getEnrollment,
  updateProgress,
  getProgress,
  getProgressStats,
} = require("../controllers/dsaController");

// =====================================
// PUBLIC ROUTES
// =====================================

router.get("/questions", getQuestions);

router.get("/categories", getCategories);

// =====================================
// PROTECTED ENROLLMENT ROUTES
// =====================================

router.post("/enroll", userAuth, enrollCourse);

router.get("/enrollment", userAuth, getEnrollment);

// =====================================
// PROTECTED PROGRESS ROUTES
// =====================================

router.post("/progress", userAuth, updateProgress);

router.get("/progress", userAuth, getProgress);

router.get("/progress/stats", userAuth, getProgressStats);

module.exports = router;
