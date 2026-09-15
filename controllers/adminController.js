const bcrypt = require("bcrypt");
const db = require("../config/database");
const {
  MAX_CLASSES_PER_TEACHER,
  getTeacherClassIds,
  setTeacherClasses,
} = require("../services/teacherClassService");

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
// ADMIN PROFILE
// =============================
exports.getAdminProfile = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const [users] = await db.query(
      `
      SELECT
        user_id,
        student_number,
        full_name,
        role,
        status,
        last_login,
        created_at
      FROM users
      WHERE user_id = ?
      AND role = 'Admin'
      LIMIT 1
      `,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        message: "Admin profile not found.",
      });
    }

    return res.status(200).json(users[0]);
  } catch (error) {
    console.error(
      "Admin profile error:",
      error
    );

    return res.status(500).json({
      message: "Failed to load admin profile.",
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

  let connection;

  try {
    connection = await db.getConnection();

    await connection.beginTransaction();

    const [existing] = await connection.query(
      `
      SELECT user_id
      FROM users
      WHERE student_number = ?
      LIMIT 1
      `,
      [student_number]
    );

    if (existing.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        message:
          "Student / employee number already exists.",
      });
    }

    if (class_id) {
      const [classes] = await connection.query(
        `
        SELECT class_id
        FROM classes
        WHERE class_id = ?
        LIMIT 1
        `,
        [class_id]
      );

      if (classes.length === 0) {
        await connection.rollback();

        return res.status(400).json({
          message: "Selected class does not exist.",
        });
      }
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const [result] = await connection.query(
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

    const userId = result.insertId;

    // If this is a teacher and a class was selected, preserve the
    // initial assignment in the multi-class junction table.
    if (role === "Teacher" && class_id) {
      await connection.query(
        `INSERT IGNORE INTO teacher_classes (teacher_id, class_id)
         VALUES (?, ?)`,
        [userId, class_id]
      );

      await connection.query(
        `UPDATE classes
         SET teacher_id = ?
         WHERE class_id = ?`,
        [userId, class_id]
      );
    }

    await connection.commit();

    return res.status(201).json({
      message: `${role} created successfully.`,
      user_id: userId,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Create user error:", error);

    return res.status(500).json({
      message: "Failed to create user.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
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

  if (
    !student_number ||
    !full_name ||
    !role ||
    !status
  ) {
    return res.status(400).json({
      message:
        "Student number, full name, role, and status are required.",
    });
  }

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

  let connection;

  try {
    connection = await db.getConnection();

    await connection.beginTransaction();

    const [users] = await connection.query(
      `
      SELECT
        user_id,
        role,
        class_id
      FROM users
      WHERE user_id = ?
      AND role IN ('Student', 'Teacher')
      LIMIT 1
      `,
      [userId]
    );

    if (users.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "User not found.",
      });
    }

    const previousUser = users[0];

    // Check duplicate number.
    const [duplicate] = await connection.query(
      `
      SELECT user_id
      FROM users
      WHERE student_number = ?
      AND user_id <> ?
      LIMIT 1
      `,
      [student_number, userId]
    );

    if (duplicate.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        message:
          "Student / employee number already exists.",
      });
    }

    if (class_id) {
      const [classes] = await connection.query(
        `
        SELECT class_id
        FROM classes
        WHERE class_id = ?
        LIMIT 1
        `,
        [class_id]
      );

      if (classes.length === 0) {
        await connection.rollback();

        return res.status(400).json({
          message: "Selected class does not exist.",
        });
      }
    }

    await connection.query(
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

    // A selected class is an additional assignment for teachers.
    if (role === "Teacher" && class_id) {
      const [existingAssignments] = await connection.query(
        `SELECT class_id FROM teacher_classes WHERE teacher_id = ?`,
        [userId]
      );

      const alreadyAssigned = existingAssignments.some(
        (row) => Number(row.class_id) === Number(class_id)
      );

      if (
        !alreadyAssigned &&
        existingAssignments.length >= MAX_CLASSES_PER_TEACHER
      ) {
        await connection.rollback();

        return res.status(400).json({
          message: `A teacher can be assigned to at most ${MAX_CLASSES_PER_TEACHER} classes.`,
        });
      }

      await connection.query(
        `INSERT IGNORE INTO teacher_classes (teacher_id, class_id)
         VALUES (?, ?)`,
        [userId, class_id]
      );

      await connection.query(
        `
        UPDATE classes
        SET teacher_id = ?
        WHERE class_id = ?
        `,
        [userId, class_id]
      );
    }

    await connection.commit();

    return res.json({
      message: "User updated successfully.",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Update user error:", error);

    return res.status(500).json({
      message: "Failed to update user.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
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

// =====================================================
// GET ALL CLASSES
// =====================================================
exports.getClasses = async (req, res) => {
  try {
    const [classes] = await db.query(`
      SELECT
        c.class_id,
        c.grade_level,
        c.section,
        c.school_year,
        c.teacher_id,
        c.created_at,

        t.full_name AS teacher_name,

        COUNT(s.user_id) AS student_count

      FROM classes c

      LEFT JOIN users t
        ON c.teacher_id = t.user_id
        AND t.role = 'Teacher'

      LEFT JOIN users s
        ON s.class_id = c.class_id
        AND s.role = 'Student'

      GROUP BY
        c.class_id,
        c.grade_level,
        c.section,
        c.school_year,
        c.teacher_id,
        c.created_at,
        t.full_name

      ORDER BY
        c.school_year DESC,
        c.grade_level ASC,
        c.section ASC
    `);

    const [teacherLinks] = await db.query(`
      SELECT
        tc.class_id,
        u.user_id AS teacher_id,
        u.full_name AS teacher_name
      FROM teacher_classes tc
      INNER JOIN users u ON u.user_id = tc.teacher_id
      ORDER BY u.full_name ASC
    `);

    const teachersByClass = new Map();
    for (const link of teacherLinks) {
      const list = teachersByClass.get(link.class_id) || [];
      list.push({
        teacher_id: link.teacher_id,
        teacher_name: link.teacher_name,
      });
      teachersByClass.set(link.class_id, list);
    }

    return res.json(
      classes.map((classItem) => ({
        ...classItem,
        teachers: teachersByClass.get(classItem.class_id) || [],
      }))
    );
  } catch (error) {
    console.error("Get classes error:", error);

    return res.status(500).json({
      message: "Failed to retrieve classes.",
    });
  }
};


// =====================================================
// GET ONE CLASS
// =====================================================
exports.getClassById = async (req, res) => {
  const { classId } = req.params;

  try {
    const [classes] = await db.query(
      `
      SELECT
        c.class_id,
        c.grade_level,
        c.section,
        c.school_year,
        c.teacher_id,
        c.created_at,
        t.full_name AS teacher_name

      FROM classes c

      LEFT JOIN users t
        ON c.teacher_id = t.user_id

      WHERE c.class_id = ?

      LIMIT 1
      `,
      [classId]
    );

    if (classes.length === 0) {
      return res.status(404).json({
        message: "Class not found.",
      });
    }

    const [students] = await db.query(
      `
      SELECT
        user_id,
        student_number,
        full_name,
        status

      FROM users

      WHERE
        class_id = ?
        AND role = 'Student'

      ORDER BY full_name ASC
      `,
      [classId]
    );

    const [teachers] = await db.query(
      `
      SELECT
        u.user_id AS teacher_id,
        u.full_name AS teacher_name
      FROM teacher_classes tc
      INNER JOIN users u ON u.user_id = tc.teacher_id
      WHERE tc.class_id = ?
      ORDER BY u.full_name ASC
      `,
      [classId]
    );

    return res.json({
      ...classes[0],
      teachers,
      students,
    });
  } catch (error) {
    console.error("Get class error:", error);

    return res.status(500).json({
      message: "Failed to retrieve class.",
    });
  }
};


// =====================================================
// CREATE CLASS
// =====================================================
exports.createClass = async (req, res) => {
  const {
    grade_level,
    section,
    school_year,
    teacher_id,
  } = req.body;

  if (
    !grade_level ||
    !section ||
    !school_year
  ) {
    return res.status(400).json({
      message:
        "Grade level, section, and school year are required.",
    });
  }

  let connection;

  try {
    connection = await db.getConnection();

    await connection.beginTransaction();

    const [existing] = await connection.query(
      `
      SELECT class_id
      FROM classes
      WHERE
        grade_level = ?
        AND section = ?
        AND school_year = ?
      LIMIT 1
      `,
      [
        grade_level,
        section,
        school_year,
      ]
    );

    if (existing.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        message:
          "This class already exists for that school year.",
      });
    }

    let teacherId = null;

    if (teacher_id) {
      const [teachers] = await connection.query(
        `
        SELECT user_id
        FROM users
        WHERE
          user_id = ?
          AND role = 'Teacher'
          AND status = 'Active'
        LIMIT 1
        `,
        [teacher_id]
      );

      if (teachers.length === 0) {
        await connection.rollback();

        return res.status(400).json({
          message:
            "Selected teacher does not exist or is inactive.",
        });
      }

      teacherId = teacher_id;
    }

    const [result] = await connection.query(
      `
      INSERT INTO classes (
        grade_level,
        section,
        school_year,
        teacher_id
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        grade_level,
        section,
        school_year,
        teacherId,
      ]
    );

    const classId = result.insertId;

    if (teacherId) {
      // Remove teacher from any previous class assignment.
      await connection.query(
        `
        UPDATE classes
        SET teacher_id = NULL
        WHERE
          teacher_id = ?
          AND class_id <> ?
        `,
        [teacherId, classId]
      );

      await connection.query(
        `
        UPDATE users
        SET class_id = ?
        WHERE
          user_id = ?
          AND role = 'Teacher'
        `,
        [classId, teacherId]
      );
    }

    await connection.commit();

    return res.status(201).json({
      message: "Class created successfully.",
      class_id: classId,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Create class error:", error);

    return res.status(500).json({
      message: "Failed to create class.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};


// =====================================================
// UPDATE CLASS
// =====================================================
exports.updateClass = async (req, res) => {
  const { classId } = req.params;

  const {
    grade_level,
    section,
    school_year,
  } = req.body;

  if (
    !grade_level ||
    !section ||
    !school_year
  ) {
    return res.status(400).json({
      message:
        "Grade level, section, and school year are required.",
    });
  }

  try {
    const [result] = await db.query(
      `
      UPDATE classes

      SET
        grade_level = ?,
        section = ?,
        school_year = ?

      WHERE class_id = ?
      `,
      [
        grade_level,
        section,
        school_year,
        classId,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Class not found.",
      });
    }

    return res.json({
      message: "Class updated successfully.",
    });
  } catch (error) {
    console.error("Update class error:", error);

    return res.status(500).json({
      message: "Failed to update class.",
    });
  }
};


// =====================================================
// ASSIGN TEACHER TO CLASS
// =====================================================
exports.assignTeacherToClass = async (req, res) => {
  const { classId } = req.params;
  const { teacher_id } = req.body;

  if (!teacher_id) {
    return res.status(400).json({
      message: "Teacher ID is required.",
    });
  }

  let connection;

  try {
    connection = await db.getConnection();

    await connection.beginTransaction();

    const [classes] = await connection.query(
      `
      SELECT class_id, teacher_id
      FROM classes
      WHERE class_id = ?
      LIMIT 1
      `,
      [classId]
    );

    if (classes.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Class not found.",
      });
    }

    const [teachers] = await connection.query(
      `
      SELECT user_id
      FROM users
      WHERE
        user_id = ?
        AND role = 'Teacher'
        AND status = 'Active'
      LIMIT 1
      `,
      [teacher_id]
    );

    if (teachers.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message:
          "Teacher not found or inactive.",
      });
    }

    const previousTeacherId =
      classes[0].teacher_id;

    const [existingAssignments] = await connection.query(
      `SELECT class_id FROM teacher_classes WHERE teacher_id = ?`,
      [teacher_id]
    );

    const alreadyAssignedToThisClass = existingAssignments.some(
      (row) => Number(row.class_id) === Number(classId)
    );

    if (
      !alreadyAssignedToThisClass &&
      existingAssignments.length >= MAX_CLASSES_PER_TEACHER
    ) {
      await connection.rollback();

      return res.status(400).json({
        message: `A teacher can be assigned to at most ${MAX_CLASSES_PER_TEACHER} classes.`,
      });
    }

    // Preserve all existing assignments and add this class assignment.
    // Keep all existing teacher-class assignments. The junction table
    // supports multiple classes while classes.teacher_id remains compatible.
    await connection.query(
      `INSERT IGNORE INTO teacher_classes (teacher_id, class_id)
       VALUES (?, ?)`,
      [teacher_id, classId]
    );

    // Remove only the previous teacher's assignment for this class.
    // Remove the previous teacher only from this class's legacy pointer.
    if (
      previousTeacherId &&
      previousTeacherId != teacher_id
    ) {
      await connection.query(
        `DELETE FROM teacher_classes
         WHERE teacher_id = ?
           AND class_id = ?`,
        [previousTeacherId, classId]
      );

      await connection.query(
        `
        UPDATE users
        SET class_id = NULL
        WHERE user_id = ?
        `,
        [previousTeacherId]
      );
    }

    // Assign new teacher.
    await connection.query(
      `UPDATE classes
       SET teacher_id = ?
       WHERE class_id = ?`,
      [teacher_id, classId]
    );

    await connection.query(
      `
      UPDATE users
      SET class_id = ?
      WHERE user_id = ?
      `,
      [classId, teacher_id]
    );

    await connection.commit();

    return res.json({
      message:
        "Teacher assigned to class successfully.",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error(
      "Assign teacher error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to assign teacher to class.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};


// =====================================================
// REMOVE TEACHER FROM CLASS
// =====================================================
exports.removeTeacherFromClass = async (
  req,
  res
) => {
  const { classId } = req.params;

  let connection;

  try {
    connection = await db.getConnection();

    await connection.beginTransaction();

    const [classes] = await connection.query(
      `
      SELECT teacher_id
      FROM classes
      WHERE class_id = ?
      LIMIT 1
      `,
      [classId]
    );

    if (classes.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Class not found.",
      });
    }

    const teacherId =
      classes[0].teacher_id;

    await connection.query(
      `
      UPDATE classes
      SET teacher_id = NULL
      WHERE class_id = ?
      `,
      [classId]
    );

    // Remove the many-to-many assignment so the teacher stops seeing
    // this class immediately (not just the legacy single-owner pointer).
    await connection.query(
      `DELETE FROM teacher_classes
       WHERE class_id = ?
         AND teacher_id = ?`,
      [classId, teacherId]
    );

    if (teacherId) {
      await connection.query(
        `
        UPDATE users
        SET class_id = NULL
        WHERE
          user_id = ?
          AND role = 'Teacher'
          AND class_id = ?
        `,
        [teacherId, classId]
      );
    }

    await connection.commit();

    return res.json({
      message:
        "Teacher removed from class successfully.",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error(
      "Remove teacher error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to remove teacher from class.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};


// =====================================================
// ASSIGN STUDENT TO CLASS
// =====================================================
exports.assignStudentToClass = async (req, res) => {
  const { classId, studentId } = req.params;

  try {
    const [classes] = await db.query(
      `
      SELECT class_id
      FROM classes
      WHERE class_id = ?
      LIMIT 1
      `,
      [classId]
    );

    if (classes.length === 0) {
      return res.status(404).json({
        message: "Class not found.",
      });
    }

    const [students] = await db.query(
      `
      SELECT user_id
      FROM users
      WHERE
        user_id = ?
        AND role = 'Student'
        AND status = 'Active'
      LIMIT 1
      `,
      [studentId]
    );

    if (students.length === 0) {
      return res.status(404).json({
        message:
          "Student not found or inactive.",
      });
    }

    await db.query(
      `
      UPDATE users
      SET class_id = ?
      WHERE user_id = ?
      `,
      [classId, studentId]
    );

    return res.json({
      message:
        "Student assigned to class successfully.",
    });
  } catch (error) {
    console.error(
      "Assign student error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to assign student to class.",
    });
  }
};


// =====================================================
// REMOVE STUDENT FROM CLASS
// =====================================================
exports.removeStudentFromClass = async (
  req,
  res
) => {
  const { classId, studentId } = req.params;

  try {
    const [result] = await db.query(
      `
      UPDATE users

      SET class_id = NULL

      WHERE
        user_id = ?
        AND class_id = ?
        AND role = 'Student'
      `,
      [studentId, classId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message:
          "Student is not assigned to this class.",
      });
    }

    return res.json({
      message:
        "Student removed from class successfully.",
    });
  } catch (error) {
    console.error(
      "Remove student error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to remove student from class.",
    });
  }
};


// =====================================================
// DELETE CLASS
// =====================================================
exports.deleteClass = async (req, res) => {
  const { classId } = req.params;

  let connection;

  try {
    connection = await db.getConnection();

    await connection.beginTransaction();

    const [classes] = await connection.query(
      `
      SELECT class_id
      FROM classes
      WHERE class_id = ?
      LIMIT 1
      `,
      [classId]
    );

    if (classes.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Class not found.",
      });
    }

    // Unassign students and teacher first.
    await connection.query(
      `
      UPDATE users
      SET class_id = NULL
      WHERE class_id = ?
      `,
      [classId]
    );

    await connection.query(
      `
      DELETE FROM classes
      WHERE class_id = ?
      `,
      [classId]
    );

    await connection.commit();

    return res.json({
      message: "Class deleted successfully.",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Delete class error:", error);

    return res.status(500).json({
      message:
        "Failed to delete class. The class may still have related records.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};


// =====================================================
// GET CLASSES ASSIGNED TO A TEACHER
// GET /api/admin/teachers/:teacherId/classes
// =====================================================
exports.getTeacherClassesAdmin = async (req, res) => {
  const { teacherId } = req.params;

  try {
    const [teachers] = await db.query(
      `SELECT user_id, full_name, status
       FROM users
       WHERE user_id = ? AND role = 'Teacher'
       LIMIT 1`,
      [teacherId]
    );

    if (teachers.length === 0) {
      return res.status(404).json({
        message: "Teacher not found.",
      });
    }

    const [classes] = await db.query(
      `SELECT
         c.class_id,
         c.grade_level,
         c.section,
         c.school_year,
         tc.assigned_at
       FROM teacher_classes tc
       INNER JOIN classes c ON c.class_id = tc.class_id
       WHERE tc.teacher_id = ?
       ORDER BY c.school_year DESC, c.grade_level ASC, c.section ASC`,
      [teacherId]
    );

    return res.json({
      teacher: teachers[0],
      max_classes: MAX_CLASSES_PER_TEACHER,
      classes,
    });
  } catch (error) {
    console.error("Get teacher classes error:", error);

    return res.status(500).json({
      message: "Failed to retrieve teacher classes.",
    });
  }
};


// =====================================================
// ASSIGN CLASSES TO A TEACHER (replaces the full set)
// PUT /api/admin/teachers/:teacherId/classes
// Body: { "class_ids": [1, 2] }
// =====================================================
exports.updateTeacherClassesAdmin = async (req, res) => {
  const { teacherId } = req.params;
  const { class_ids } = req.body;

  if (!Array.isArray(class_ids)) {
    return res.status(400).json({
      message: "class_ids must be an array of class IDs.",
    });
  }

  const parsedClassIds = class_ids.map((id) => Number(id));

  if (parsedClassIds.some((id) => !Number.isInteger(id) || id <= 0)) {
    return res.status(400).json({
      message: "Every class ID must be a positive integer.",
    });
  }

  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const assignedClassIds = await setTeacherClasses(
      connection,
      Number(teacherId),
      parsedClassIds
    );

    await connection.commit();

    return res.json({
      message: "Teacher class assignments updated successfully.",
      teacher_id: Number(teacherId),
      class_ids: assignedClassIds,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    if (error.status) {
      return res.status(error.status).json({
        message: error.message,
      });
    }

    console.error("Update teacher classes error:", error);

    return res.status(500).json({
      message: "Failed to update teacher class assignments.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};