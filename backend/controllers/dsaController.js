
/* global require, module */

const db = require("../db");

// =====================================
// GET ALL DSA QUESTIONS
// =====================================

const getQuestions = async (req, res) => {
  try {
    const { category, difficulty, search } = req.query;

    let sql = `
      SELECT id, title, category, difficulty, leetcode_url, order_index
      FROM dsa_questions
      WHERE 1 = 1
    `;

    const values = [];

    if (category) {
      sql += " AND category = ?";
      values.push(category);
    }

    if (difficulty) {
      sql += " AND difficulty = ?";
      values.push(difficulty);
    }

    if (search) {
      sql += " AND title LIKE ?";
      values.push(`%${search}%`);
    }

    sql += " ORDER BY order_index ASC";

    const [questions] = await db.execute(sql, values);

    return res.status(200).json({
      success: true,
      total: questions.length,
      questions,
    });
  } catch (error) {
    console.error("Get DSA questions error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch DSA questions",
    });
  }
};

// =====================================
// GET DSA CATEGORIES
// =====================================

const getCategories = async (req, res) => {
  try {
    const [categories] = await db.execute(
      `SELECT DISTINCT category
       FROM dsa_questions
       ORDER BY category ASC`
    );

    return res.status(200).json({
      success: true,
      categories: categories.map((item) => item.category),
    });
  } catch (error) {
    console.error("Get DSA categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch DSA categories",
    });
  }
};

// =====================================
// ENROLL IN 90-DAY DSA COURSE
// =====================================

const enrollCourse = async (req, res) => {
  try {
    const userId = req.user.id;

    const [existing] = await db.execute(
      `SELECT *
       FROM dsa_course_enrollments
       WHERE user_id = ?`,
      [userId]
    );

    if (existing.length > 0) {
      return res.status(200).json({
        success: true,
        message: "You are already enrolled in the DSA course.",
        enrollment: existing[0],
      });
    }

    await db.execute(
      `INSERT INTO dsa_course_enrollments
       (user_id, started_at, ends_at, next_email_at, status)
       VALUES (
         ?, NOW(),
         DATE_ADD(NOW(), INTERVAL 90 DAY),
         DATE_ADD(NOW(), INTERVAL 24 HOUR),
         'active'
       )`,
      [userId]
    );

    const [enrollment] = await db.execute(
      `SELECT *
       FROM dsa_course_enrollments
       WHERE user_id = ?`,
      [userId]
    );

    return res.status(201).json({
      success: true,
      message: "Successfully enrolled in the 90-day DSA course!",
      enrollment: enrollment[0],
    });
  } catch (error) {
    console.error("DSA enrollment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to enroll in DSA course.",
    });
  }
};

// =====================================
// GET USER ENROLLMENT
// =====================================

const getEnrollment = async (req, res) => {
  try {
    const userId = req.user.id;

    const [enrollment] = await db.execute(
      `SELECT *
       FROM dsa_course_enrollments
       WHERE user_id = ?`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      enrolled: enrollment.length > 0,
      enrollment: enrollment[0] || null,
    });
  } catch (error) {
    console.error("Get DSA enrollment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch enrollment.",
    });
  }
};

// =====================================
// UPDATE USER QUESTION PROGRESS
// =====================================

const updateProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { questionId, status } = req.body;

    const allowedStatuses = [
      "Not Started",
      "Attempted",
      "Solved",
    ];

    if (
      !questionId ||
      !Number.isInteger(Number(questionId)) ||
      Number(questionId) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid question ID is required.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid progress status.",
      });
    }

    const [questions] = await db.execute(
      "SELECT id FROM dsa_questions WHERE id = ?",
      [questionId]
    );

    if (questions.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Question not found.",
      });
    }

    await db.execute(
      `INSERT INTO dsa_user_progress
       (user_id, question_id, status, solved_at)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
       status = VALUES(status),
       solved_at = VALUES(solved_at)`,
      [
        userId,
        questionId,
        status,
        status === "Solved" ? new Date() : null,
      ]
    );

    return res.status(200).json({
      success: true,
      message: "Progress updated successfully.",
    });
  } catch (error) {
    console.error("Update DSA progress error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update progress.",
    });
  }
};

// =====================================
// GET USER PROGRESS
// =====================================

const getProgress = async (req, res) => {
  try {
    const userId = req.user.id;

    const [progress] = await db.execute(
      `SELECT
         q.id AS question_id,
         q.title,
         q.category,
         q.difficulty,
         q.leetcode_url,
         COALESCE(p.status, 'Not Started') AS status,
         p.solved_at
       FROM dsa_questions q
       LEFT JOIN dsa_user_progress p
         ON q.id = p.question_id
         AND p.user_id = ?
       ORDER BY q.order_index ASC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      total: progress.length,
      progress,
    });
  } catch (error) {
    console.error("Get DSA progress error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch progress.",
    });
  }
};

// =====================================
// GET USER PROGRESS STATISTICS
// =====================================

const getProgressStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [stats] = await db.execute(
      `SELECT
         COUNT(*) AS total_questions,
         SUM(
           CASE WHEN p.status = 'Solved'
           THEN 1 ELSE 0 END
         ) AS solved,
         SUM(
           CASE WHEN p.status = 'Attempted'
           THEN 1 ELSE 0 END
         ) AS attempted,
         SUM(
           CASE
             WHEN p.status IS NULL
               OR p.status = 'Not Started'
             THEN 1 ELSE 0
           END
         ) AS not_started
       FROM dsa_questions q
       LEFT JOIN dsa_user_progress p
         ON q.id = p.question_id
         AND p.user_id = ?`,
      [userId]
    );

    const result = stats[0];

    const total = Number(result.total_questions) || 0;
    const solved = Number(result.solved) || 0;

    return res.status(200).json({
      success: true,
      stats: {
        total,
        solved,
        attempted: Number(result.attempted) || 0,
        notStarted: Number(result.not_started) || 0,
        completionPercentage: total
          ? Number(((solved / total) * 100).toFixed(2))
          : 0,
      },
    });
  } catch (error) {
    console.error("Get DSA progress stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch progress statistics.",
    });
  }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
  getQuestions,
  getCategories,
  enrollCourse,
  getEnrollment,
  updateProgress,
  getProgress,
  getProgressStats,
};
