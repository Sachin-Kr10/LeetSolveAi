
/* global require, process */
require("dotenv").config();

const bcrypt = require("bcryptjs");
const db = require("./db");

const admins = [
  {
    fullName: "Rahul",
    email: "rahul1411.be23@chitkarauniversity.edu.in",
  },
  {
    fullName: "Sachin",
    email: "sachin1439.be23@chitkarauniversity.edu.in",
  },
  {
    fullName: "Prince",
    email: "prince1393.be23@chitkarauniversity.edu.in",
  },
  {
    fullName: "Praveen",
    email: "praveen1389.be23@chitkarauniversity.edu.in",
  },
];

async function createAdmins() {
  try {
    const password = process.env.ADMIN_DEFAULT_PASSWORD;

    if (!password) {
      throw new Error("ADMIN_DEFAULT_PASSWORD is missing from .env");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    for (const admin of admins) {
      await db.query(
        `INSERT INTO admins (full_name, email, password)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
        [admin.fullName, admin.email, hashedPassword]
      );

      console.log(`Admin account ready: ${admin.fullName}`);
    }

    console.log("All 4 admin accounts are ready!");
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

createAdmins();
