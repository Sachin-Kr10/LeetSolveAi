
/* global require, module, process */

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

// ADMIN LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [admins] = await db.query(
      `SELECT id, full_name, email, password
       FROM admins WHERE email = ?`,
      [normalizedEmail]
    );

    if (admins.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin email or password",
      });
    }

    const admin = admins[0];

    const isPasswordValid = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from .env");
    }

    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Admin login successful!",
      token,
      admin: {
        id: admin.id,
        fullName: admin.full_name,
        email: admin.email,
        role: "admin",
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during admin login",
    });
  }
});

// ADMIN PROFILE
router.get("/profile", adminAuth, async (req, res) => {
  try {
    const [admins] = await db.query(
      `SELECT id, full_name, email, created_at
       FROM admins WHERE id = ?`,
      [req.admin.id]
    );

    if (admins.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    const admin = admins[0];

    return res.status(200).json({
      success: true,
      admin: {
        id: admin.id,
        fullName: admin.full_name,
        email: admin.email,
        createdAt: admin.created_at,
        role: "admin",
      },
    });
  } catch (error) {
    console.error("Admin profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin profile",
    });
  }
});

// DASHBOARD STATISTICS
router.get("/stats", adminAuth, async (req, res) => {
  try {
    const [result] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS totalUsers,
        (SELECT COUNT(*) FROM login_history) AS totalLogins,
        (SELECT COUNT(*) FROM complaints) AS totalComplaints
    `);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers: Number(result[0].totalUsers),
        totalLogins: Number(result[0].totalLogins),
        totalComplaints: Number(result[0].totalComplaints),
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics",
    });
  }
});

// LOGIN HISTORY
router.get("/login-history", adminAuth, async (req, res) => {
  try {
    const [loginHistory] = await db.query(`
      SELECT
        lh.id,
        lh.user_id AS userId,
        u.full_name AS fullName,
        u.email,
        lh.login_time AS loginTime
      FROM login_history lh
      INNER JOIN users u ON lh.user_id = u.id
      ORDER BY lh.login_time DESC
    `);

    return res.status(200).json({
      success: true,
      totalLogins: loginHistory.length,
      loginHistory,
    });
  } catch (error) {
    console.error("Login history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch login history",
    });
  }
});

// COMPLAINTS
router.get("/complaints", adminAuth, async (req, res) => {
  try {
    const [complaints] = await db.query(`
      SELECT
        c.id,
        c.user_id AS userId,
        u.full_name AS fullName,
        u.email,
        c.subject,
        c.description,
        c.status,
        c.created_at AS createdAt
      FROM complaints c
      INNER JOIN users u ON c.user_id = u.id
      ORDER BY c.created_at DESC
    `);

    return res.status(200).json({
      success: true,
      totalComplaints: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error("Complaints error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch complaints",
    });
  }
});

// TEST ROUTE
router.get("/profile-test", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Admin routes are working correctly!",
  });
});

module.exports = router;
