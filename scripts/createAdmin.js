require("dotenv").config();

const bcrypt = require("bcrypt");
const db = require("../config/database");

async function createAdmin() {
  const studentNumber = "ADMIN001";
  const fullName = "Sipnayan Administrator";
  const plainPassword = "Admin123!";

  try {
    const [existing] = await db.query(
      `SELECT user_id
       FROM users
       WHERE student_number = ?
       LIMIT 1`,
      [studentNumber]
    );

    if (existing.length > 0) {
      console.log("Admin account already exists.");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(
      plainPassword,
      10
    );

    await db.query(
      `INSERT INTO users (
        student_number,
        full_name,
        password,
        role,
        class_id,
        status
      )
      VALUES (?, ?, ?, 'Admin', NULL, 'Active')`,
      [
        studentNumber,
        fullName,
        hashedPassword,
      ]
    );

    console.log("Admin created successfully.");
    console.log("Username: ADMIN001");
    console.log("Password: Admin123!");

    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error);
    process.exit(1);
  }
}

createAdmin();