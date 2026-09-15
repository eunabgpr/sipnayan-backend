const db = require("../config/database");

async function getTeacherClassIds(executor, teacherId) {
  const [rows] = await executor.query(
    `SELECT DISTINCT class_id
     FROM teacher_classes
     WHERE teacher_id = ?
     ORDER BY class_id ASC`,
    [teacherId]
  );

  return rows.map((row) => Number(row.class_id));
}

async function isTeacherAssignedToClass(executor, teacherId, classId) {
  const [rows] = await executor.query(
    `SELECT 1
     FROM teacher_classes
     WHERE teacher_id = ?
       AND class_id = ?
     LIMIT 1`,
    [teacherId, classId]
  );

  return rows.length > 0;
}

module.exports = {
  getTeacherClassIds,
  isTeacherAssignedToClass,
};
