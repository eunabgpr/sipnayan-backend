const db = require("../config/database");

// Cap on how many classes a single teacher may have for now. The schema
// (teacher_classes junction table) supports any number; only this limit
// needs to change to allow more classes per teacher later.
const MAX_CLASSES_PER_TEACHER = 2;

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

// Keeps the legacy classes.teacher_id column roughly in sync so any code
// that still reads it (reports, older queries) does not break. The
// teacher_classes table remains the source of truth for authorization.
async function syncLegacyClassTeacherId(connection, classId) {
  const [rows] = await connection.query(
    `SELECT teacher_id
     FROM teacher_classes
     WHERE class_id = ?
     ORDER BY teacher_id ASC
     LIMIT 1`,
    [classId]
  );

  const teacherId = rows.length > 0 ? rows[0].teacher_id : null;

  await connection.query(
    `UPDATE classes SET teacher_id = ? WHERE class_id = ?`,
    [teacherId, classId]
  );
}

// Replaces every class assignment for a teacher in one transaction. Throws
// an Error with a `.status` property set for validation failures so callers
// can return the right HTTP status code.
async function setTeacherClasses(connection, teacherId, classIds) {
  const uniqueClassIds = [...new Set(classIds.map(Number))];

  if (uniqueClassIds.length > MAX_CLASSES_PER_TEACHER) {
    const error = new Error(
      `A teacher can be assigned to at most ${MAX_CLASSES_PER_TEACHER} classes.`
    );
    error.status = 400;
    throw error;
  }

  const [teachers] = await connection.query(
    `SELECT user_id
     FROM users
     WHERE user_id = ?
       AND role = 'Teacher'
     LIMIT 1`,
    [teacherId]
  );

  if (teachers.length === 0) {
    const error = new Error("Teacher not found.");
    error.status = 404;
    throw error;
  }

  if (uniqueClassIds.length > 0) {
    const placeholders = uniqueClassIds.map(() => "?").join(", ");
    const [classes] = await connection.query(
      `SELECT class_id FROM classes WHERE class_id IN (${placeholders})`,
      uniqueClassIds
    );

    if (classes.length !== uniqueClassIds.length) {
      const error = new Error("One or more selected classes do not exist.");
      error.status = 400;
      throw error;
    }
  }

  const [previousRows] = await connection.query(
    `SELECT class_id FROM teacher_classes WHERE teacher_id = ?`,
    [teacherId]
  );
  const previousClassIds = previousRows.map((row) => Number(row.class_id));

  await connection.query(
    `DELETE FROM teacher_classes WHERE teacher_id = ?`,
    [teacherId]
  );

  for (const classId of uniqueClassIds) {
    await connection.query(
      `INSERT INTO teacher_classes (teacher_id, class_id) VALUES (?, ?)`,
      [teacherId, classId]
    );
  }

  const affectedClassIds = [
    ...new Set([...previousClassIds, ...uniqueClassIds]),
  ];

  for (const classId of affectedClassIds) {
    await syncLegacyClassTeacherId(connection, classId);
  }

  return uniqueClassIds;
}

module.exports = {
  MAX_CLASSES_PER_TEACHER,
  getTeacherClassIds,
  isTeacherAssignedToClass,
  setTeacherClasses,
  syncLegacyClassTeacherId,
};
