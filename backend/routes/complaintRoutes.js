
/* global require, module, process */

const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();

// =====================================
// SUBMIT COMPLAINT API
// =====================================

router.post("/", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Only users can submit complaints",
      });
    }

    const { subject, description } = req.body;

    if (
      typeof subject !== "string" ||
      typeof description !== "string" ||
      !subject.trim() ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Subject and description are required",
      });
    }

    const [result] = await db.query(
      `INSERT INTO complaints (user_id, subject, description)
       VALUES (?, ?, ?)`,
      [decoded.id, subject.trim(), description.trim()]
    );

    console.log("Complaint submitted successfully!");
    console.log("Complaint ID:", result.insertId);
    console.log("User ID:", decoded.id);

    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully!",
      complaintId: result.insertId,
    });

  } catch (error) {
    console.error("Complaint submission error:", error.message);

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired login session",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to submit complaint",
    });
  }
});

module.exports = router;
