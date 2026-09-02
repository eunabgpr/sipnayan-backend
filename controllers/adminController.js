const bcrypt = require("bcrypt");
const db = require("../config/database");

// =============================
// ADMIN DASHBOARD
// =============================
exports.getAdminDashboard = async (req, res) => {
  try {
    const [[students]] = await db.query(`
      SELECT COUNT(*) AS total
      FROM users
      WHERE role = 'Student'
    `);

    const [[teachers]] = await db.query(`
      SELECT COUNT(*) AS total
      FROM users
      WHERE role = 'Teacher'
    `);

    const [[activeUsers]] = await db.query(`
      SELECT COUNT(*) AS total
      FROM users
      WHERE status = 'Active'
    `);

    const [[inactiveUsers]] = await db.query(`
      SELECT COUNT(*) AS total
      FROM users
      WHERE status = 'Inactive'
    `);

    const [[classes]] = await db.query(`
      SELECT COUNT(*) AS total
      FROM classes
    `);

    return res.json({
      totalStudents: students.total,
      totalTeachers: teachers.total,
      totalClasses: classes.total,
      activeUsers: activeUsers.total,
      inactiveUsers: inactiveUsers.total,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      message: "Failed to load admin dashboard.",
    });
  }
};


// =============================
// GET ALL USERS
// =============================
exports.getUsers = async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT
        user_id,
        student_number,
        full_name,
        role,
        class_id,
        status,
        last_login,
        created_at,
        updated_at
      FROM users
      WHERE role IN ('Student', 'Teacher')
      ORDER BY full_name ASC
    `);

    return res.json(users);
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      message: "Failed to retrieve users.",
    });
  }
};


// =============================
// GET ONE USER
// =============================
exports.getUserById = async (req, res) => {
  const { userId } = req.params;

  try {
    const [users] = await db.query(
      `
      SELECT
        user_id,
        student_number,
        full_name,
        role,
        class_id,
        status,
        last_login,
        created_at,
        updated_at
      FROM users
      WHERE user_id = ?
      AND role IN ('Student', 'Teacher')
      LIMIT 1
      `,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.json(users[0]);
  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      message: "Failed to retrieve user.",
    });
  }
};


// =============================
// CREATE STUDENT / TEACHER
// =============================
exports.createUser = async (req, res) => {
  const {
    student_number,
    full_name,
    password,
    role,
    class_id,
  } = req.body;

  if (
    !student_number ||
    !full_name ||
    !password ||
    !role
  ) {
    return res.status(400).json({
      message:
        "Student number, full name, password, and role are required.",
    });
  }

  if (!["Student", "Teacher"].includes(role)) {
    return res.status(400).json({
      message: "Role must be Student or Teacher.",
    });
  }

  try {
    const [existing] = await db.query(
      `
      SELECT user_id
      FROM users
      WHERE student_number = ?
      LIMIT 1
      `,
      [student_number]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Student number already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const [result] = await db.query(
      `
      INSERT INTO users (
        student_number,
        full_name,
        password,
        role,
        class_id,
        status
      )
      VALUES (?, ?, ?, ?, ?, 'Active')
      `,
      [
        student_number,
        full_name,
        hashedPassword,
        role,
        class_id || null,
      ]
    );

    return res.status(201).json({
      message: `${role} created successfully.`,
      user_id: result.insertId,
    });
  } catch (error) {
    console.error("Create user error:", error);

    return res.status(500).json({
      message: "Failed to create user.",
    });
  }
};


// =============================
// UPDATE STUDENT / TEACHER
// =============================
exports.updateUser = async (req, res) => {
  const { userId } = req.params;

  const {
    student_number,
    full_name,
    role,
    class_id,
    status,
  } = req.body;

  if (!["Student", "Teacher"].includes(role)) {
    return res.status(400).json({
      message: "Role must be Student or Teacher.",
    });
  }

  if (!["Active", "Inactive"].includes(status)) {
    return res.status(400).json({
      message: "Status must be Active or Inactive.",
    });
  }

  try {
    const [users] = await db.query(
      `
      SELECT user_id
      FROM users
      WHERE user_id = ?
      AND role IN ('Student', 'Teacher')
      `,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    await db.query(
      `
      UPDATE users
      SET
        student_number = ?,
        full_name = ?,
        role = ?,
        class_id = ?,
        status = ?
      WHERE user_id = ?
      `,
      [
        student_number,
        full_name,
        role,
        class_id || null,
        status,
        userId,
      ]
    );

    return res.json({
      message: "User updated successfully.",
    });
  } catch (error) {
    console.error("Update user error:", error);

    return res.status(500).json({
      message: "Failed to update user.",
    });
  }
};


// =============================
// CHANGE USER STATUS
// =============================
exports.updateUserStatus = async (req, res) => {
  const { userId } = req.params;
  const { status } = req.body;

  if (!["Active", "Inactive"].includes(status)) {
    return res.status(400).json({
      message: "Status must be Active or Inactive.",
    });
  }

  try {
    const [result] = await db.query(
      `
      UPDATE users
      SET status = ?
      WHERE user_id = ?
      AND role IN ('Student', 'Teacher')
      `,
      [status, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.json({
      message: `User marked as ${status}.`,
    });
  } catch (error) {
    console.error("Update user status error:", error);

    return res.status(500).json({
      message: "Failed to update user status.",
    });
  }
};


// =============================
// DELETE USER
// =============================
exports.deleteUser = async (req, res) => {
  const { userId } = req.params;

  try {
    const [users] = await db.query(
      `
      SELECT user_id, role
      FROM users
      WHERE user_id = ?
      AND role IN ('Student', 'Teacher')
      `,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    await db.query(
      `
      DELETE FROM users
      WHERE user_id = ?
      `,
      [userId]
    );

    return res.json({
      message: "User deleted successfully.",
    });
  } catch (error) {
    console.error("Delete user error:", error);

    return res.status(500).json({
      message:
        "Unable to delete user. The account may have related records.",
    });
  }
};