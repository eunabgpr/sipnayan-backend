require("dotenv").config();

const bcrypt = require("bcrypt");
const db = require("../config/database");

async function resetAdminPassword() {
  const studentNumber = "ADMIN001";
  const newPassword = "Admin123!";

  try {
    const [users] = await db.query(
      `
      SELECT
        user_id,
        student_number,
        full_name,
        role,
        status
      FROM users
      WHERE student_number = ?
      LIMIT 1
      `,
      [studentNumber]
    );

    if (users.length === 0) {
      console.log("ADMIN001 was not found.");
      process.exit(1);
    }

    console.log("Found account:");
    console.log(users[0]);

    const hashedPassword = await bcrypt.hash(
      newPassword,
      10
    );

    await db.query(
      `
      UPDATE users
      SET
        password = ?,
        role = 'Admin',
        status = 'Active'
      WHERE student_number = ?
      `,
      [
        hashedPassword,
        studentNumber,
      ]
    );

    console.log(
      "Admin password reset successfully."
    );

    console.log(
      "Username: ADMIN001"
    );

    console.log(
      "Password: Admin123!"
    );

    process.exit(0);
  } catch (error) {
    console.error(
      "Reset admin password error:",
      error
    );

    process.exit(1);
  }
}

resetAdminPassword();