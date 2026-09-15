const db = require("../config/database");
const {
  synchronizeStudentBadges,
} = require("../services/badgeService");

async function canViewStudentBadges(actor, studentId) {
  if (actor.role === "Admin") {
    return true;
  }

  if (actor.role === "Student") {
    return Number(actor.user_id) === studentId;
  }

  if (actor.role !== "Teacher") {
    return false;
  }

  const [rows] = await db.query(
    `SELECT u.user_id
     FROM users u
     LEFT JOIN classes c
       ON c.class_id = u.class_id
     WHERE u.user_id = ?
       AND u.role = 'Student'
       AND u.status = 'Active'
       AND (
         u.class_id = ?
         OR c.teacher_id = ?
       )
     LIMIT 1`,
    [studentId, actor.class_id || 0, actor.user_id]
  );

  return rows.length > 0;
}

exports.getStudentBadges = async (req, res) => {
  const studentId = Number(req.params.studentId);

  if (!Number.isInteger(studentId) || studentId <= 0) {
    return res.status(400).json({
      message: "Invalid student ID.",
    });
  }

  try {
    const allowed = await canViewStudentBadges(req.user, studentId);

    if (!allowed) {
      return res.status(403).json({
        message: "You are not allowed to view this student's badges.",
      });
    }

    const badgeData = await synchronizeStudentBadges(studentId);

    if (!badgeData) {
      return res.status(404).json({
        message: "Active student not found.",
      });
    }

    return res.status(200).json(badgeData);
  } catch (error) {
    console.error("Get student badges error:", error);

    return res.status(500).json({
      message: "Failed to retrieve student badges.",
      error: error.message,
    });
  }
};