const db = require("../config/database");
const {
  awardBadgesForStudent,
} = require("../services/badgeService");

const SUBJECT_TOPICS = {
  Arithmetic: [
    "Basic Operations",
    "Fractions",
    "Decimals",
    "Ratios",
    "Percentages",
  ],
  Algebra: [
    "Quadratic Functions — Modeling, Graphing, and Transformations",
    "Solving Quadratic Equations",
  ],
  Geometry: [
    "Properties of Trapezoids and Kites",
    "Triangle Congruence, CPCTC, and Two-Column Proofs",
  ],
  "Math Literacy": [
    "Money & Finance",
    "Graphs & Charts",
    "Measurement",
    "Data Interpretation",
    "Time & Schedules",
  ],
};

const DIFFICULTIES = new Set(["Easy", "Medium", "Hard"]);
const ASSIGNMENT_STATUSES = new Set(["Draft", "Published", "Closed"]);
const OPTIONS = new Set(["A", "B", "C", "D"]);

function positiveInteger(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function normalizeQuestion(question, index) {
  const normalizedOption = String(question.correct_option || "").toUpperCase();
  const points = positiveInteger(question.points ?? 1);

  if (
    !question.question_text?.trim() ||
    !question.option_a?.trim() ||
    !question.option_b?.trim() ||
    !question.option_c?.trim() ||
    !question.option_d?.trim() ||
    !OPTIONS.has(normalizedOption) ||
    !points
  ) {
    return null;
  }

  return {
    question_text: question.question_text.trim(),
    option_a: question.option_a.trim(),
    option_b: question.option_b.trim(),
    option_c: question.option_c.trim(),
    option_d: question.option_d.trim(),
    correct_option: normalizedOption,
    hint: question.hint?.trim() || null,
    explanation: question.explanation?.trim() || null,
    points,
    display_order: index,
  };
}

function validateAssignmentBody(body) {
  const classId = positiveInteger(body.class_id);
  const maxAttempts = positiveInteger(body.max_attempts ?? 1);
  const subject = body.subject?.trim();
  const topic = body.topic?.trim();
  const difficulty = body.difficulty || "Easy";
  const status = body.status || "Draft";

  if (!classId || !body.title?.trim() || !subject || !topic) {
    return { error: "Class, title, subject, and topic are required." };
  }

  if (!SUBJECT_TOPICS[subject]?.includes(topic)) {
    return { error: "Invalid topic for the selected subject." };
  }

  if (!DIFFICULTIES.has(difficulty)) {
    return { error: "Invalid difficulty." };
  }

  if (!ASSIGNMENT_STATUSES.has(status)) {
    return { error: "Invalid assignment status." };
  }

  if (!maxAttempts || maxAttempts > 10) {
    return { error: "Maximum attempts must be between 1 and 10." };
  }

  let dueAt = null;
  if (body.due_at) {
    const parsedDueAt = new Date(body.due_at);
    if (Number.isNaN(parsedDueAt.getTime())) {
      return { error: "Invalid due date." };
    }
    dueAt = parsedDueAt;
  }

  if (!Array.isArray(body.questions) || body.questions.length === 0) {
    return { error: "Add at least one assignment question." };
  }

  if (body.questions.length > 100) {
    return { error: "An assignment accepts up to 100 questions." };
  }

  const questions = body.questions.map(normalizeQuestion);
  if (questions.some((question) => question === null)) {
    return {
      error:
        "Every question needs four options, a correct option, and positive points.",
    };
  }

  return {
    data: {
      classId,
      title: body.title.trim(),
      instructions: body.instructions?.trim() || null,
      subject,
      topic,
      difficulty,
      dueAt,
      status,
      maxAttempts,
      questions,
    },
  };
}

async function teacherOwnsClass(executor, teacherId, classId) {
  const [classes] = await executor.query(
    `SELECT c.class_id
     FROM classes c
     INNER JOIN users teacher
       ON teacher.user_id = ?
      AND teacher.role = 'Teacher'
      AND teacher.status = 'Active'
     WHERE c.class_id = ?
       AND (
         c.teacher_id = ?
         OR teacher.class_id = c.class_id
       )`,
    [teacherId, classId, teacherId]
  );

  return classes.length > 0;
}

async function getQuestions(executor, assignmentId, includeAnswers) {
  const [questions] = await executor.query(
    `SELECT
       assignment_question_id,
       assignment_id,
       question_text,
       option_a,
       option_b,
       option_c,
       option_d,
       ${includeAnswers ? "correct_option," : ""}
       hint,
       ${includeAnswers ? "explanation," : ""}
       points,
       display_order,
       created_at,
       updated_at
     FROM assignment_questions
     WHERE assignment_id = ?
     ORDER BY display_order ASC, assignment_question_id ASC`,
    [assignmentId]
  );

  return questions;
}

async function insertQuestions(connection, assignmentId, questions) {
  for (const question of questions) {
    await connection.query(
      `INSERT INTO assignment_questions (
         assignment_id,
         question_text,
         option_a,
         option_b,
         option_c,
         option_d,
         correct_option,
         hint,
         explanation,
         points,
         display_order
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        assignmentId,
        question.question_text,
        question.option_a,
        question.option_b,
        question.option_c,
        question.option_d,
        question.correct_option,
        question.hint,
        question.explanation,
        question.points,
        question.display_order,
      ]
    );
  }
}

exports.getTeacherAssignments = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const { class_id, status } = req.query;
    let sql = `
      SELECT
        a.*,
        c.grade_level,
        c.section,
        c.school_year,
        COUNT(DISTINCT aq.assignment_question_id) AS question_count,
        COUNT(DISTINCT CASE
          WHEN aa.status = 'Submitted' THEN aa.attempt_id
        END) AS submission_count
      FROM assignments a
      INNER JOIN classes c ON c.class_id = a.class_id
      LEFT JOIN assignment_questions aq
        ON aq.assignment_id = a.assignment_id
      LEFT JOIN assignment_attempts aa
        ON aa.assignment_id = a.assignment_id
      WHERE a.teacher_id = ?
    `;
    const values = [teacherId];

    if (class_id) {
      const classId = positiveInteger(class_id);
      if (!classId) {
        return res.status(400).json({ message: "Invalid class ID." });
      }
      sql += " AND a.class_id = ?";
      values.push(classId);
    }

    if (status) {
      if (!ASSIGNMENT_STATUSES.has(status)) {
        return res.status(400).json({ message: "Invalid status." });
      }
      sql += " AND a.status = ?";
      values.push(status);
    }

    sql += `
      GROUP BY a.assignment_id, c.class_id
      ORDER BY a.updated_at DESC, a.assignment_id DESC
    `;

    const [assignments] = await db.query(sql, values);

    return res.status(200).json({
      total: assignments.length,
      assignments: assignments.map((assignment) => ({
        ...assignment,
        question_count: Number(assignment.question_count) || 0,
        submission_count: Number(assignment.submission_count) || 0,
      })),
    });
  } catch (error) {
    console.error("Get teacher assignments error:", error);
    return res.status(500).json({
      message: "Failed to retrieve assignments.",
      error: error.message,
    });
  }
};

exports.getTeacherAssignment = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const assignmentId = positiveInteger(req.params.id);

    if (!assignmentId) {
      return res.status(400).json({ message: "Invalid assignment ID." });
    }

    const [assignments] = await db.query(
      `SELECT a.*, c.grade_level, c.section, c.school_year
       FROM assignments a
       INNER JOIN classes c ON c.class_id = a.class_id
       WHERE a.assignment_id = ?
         AND a.teacher_id = ?
       LIMIT 1`,
      [assignmentId, teacherId]
    );

    if (assignments.length === 0) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    const questions = await getQuestions(db, assignmentId, true);
    return res.status(200).json({
      assignment: { ...assignments[0], questions },
    });
  } catch (error) {
    console.error("Get teacher assignment error:", error);
    return res.status(500).json({
      message: "Failed to retrieve the assignment.",
      error: error.message,
    });
  }
};

exports.createAssignment = async (req, res) => {
  const validation = validateAssignmentBody(req.body);
  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  const teacherId = req.user.user_id;
  const data = validation.data;
  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    if (!(await teacherOwnsClass(connection, teacherId, data.classId))) {
      await connection.rollback();
      connection.release();
      connection = null;
      return res.status(403).json({
        message: "Class not found or you do not have access to it.",
      });
    }

    const [result] = await connection.query(
      `INSERT INTO assignments (
         teacher_id,
         class_id,
         title,
         instructions,
         subject,
         topic,
         difficulty,
         due_at,
         status,
         max_attempts,
         published_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        teacherId,
        data.classId,
        data.title,
        data.instructions,
        data.subject,
        data.topic,
        data.difficulty,
        data.dueAt,
        data.status,
        data.maxAttempts,
        data.status === "Published" ? new Date() : null,
      ]
    );

    await insertQuestions(connection, result.insertId, data.questions);
    await connection.commit();
    connection.release();
    connection = null;

    return res.status(201).json({
      message: "Assignment created successfully.",
      assignment_id: result.insertId,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    console.error("Create assignment error:", error);
    return res.status(500).json({
      message: "Failed to create the assignment.",
      error: error.message,
    });
  }
};

exports.updateAssignment = async (req, res) => {
  const validation = validateAssignmentBody(req.body);
  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  const teacherId = req.user.user_id;
  const assignmentId = positiveInteger(req.params.id);
  const data = validation.data;
  let connection;

  if (!assignmentId) {
    return res.status(400).json({ message: "Invalid assignment ID." });
  }

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [existing] = await connection.query(
      `SELECT assignment_id
       FROM assignments
       WHERE assignment_id = ?
         AND teacher_id = ?
       FOR UPDATE`,
      [assignmentId, teacherId]
    );

    if (existing.length === 0) {
      await connection.rollback();
      connection.release();
      connection = null;
      return res.status(404).json({ message: "Assignment not found." });
    }

    if (!(await teacherOwnsClass(connection, teacherId, data.classId))) {
      await connection.rollback();
      connection.release();
      connection = null;
      return res.status(403).json({
        message: "Class not found or you do not have access to it.",
      });
    }

    const [attemptRows] = await connection.query(
      `SELECT COUNT(*) AS total
       FROM assignment_attempts
       WHERE assignment_id = ?`,
      [assignmentId]
    );

    if (Number(attemptRows[0].total) > 0) {
      await connection.rollback();
      connection.release();
      connection = null;
      return res.status(409).json({
        message:
          "Questions cannot be changed after a student starts the assignment.",
      });
    }

    await connection.query(
      `UPDATE assignments
       SET
         class_id = ?,
         title = ?,
         instructions = ?,
         subject = ?,
         topic = ?,
         difficulty = ?,
         due_at = ?,
         status = ?,
         max_attempts = ?,
         published_at = CASE
           WHEN ? = 'Published' AND published_at IS NULL THEN NOW()
           WHEN ? != 'Published' THEN NULL
           ELSE published_at
         END
       WHERE assignment_id = ?
         AND teacher_id = ?`,
      [
        data.classId,
        data.title,
        data.instructions,
        data.subject,
        data.topic,
        data.difficulty,
        data.dueAt,
        data.status,
        data.maxAttempts,
        data.status,
        data.status,
        assignmentId,
        teacherId,
      ]
    );

    await connection.query(
      `DELETE FROM assignment_questions WHERE assignment_id = ?`,
      [assignmentId]
    );
    await insertQuestions(connection, assignmentId, data.questions);

    await connection.commit();
    connection.release();
    connection = null;

    return res.status(200).json({
      message: "Assignment updated successfully.",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    console.error("Update assignment error:", error);
    return res.status(500).json({
      message: "Failed to update the assignment.",
      error: error.message,
    });
  }
};

exports.updateAssignmentStatus = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const assignmentId = positiveInteger(req.params.id);
    const status = req.body.status;

    if (!assignmentId || !ASSIGNMENT_STATUSES.has(status)) {
      return res.status(400).json({ message: "Invalid assignment status." });
    }

    const [result] = await db.query(
      `UPDATE assignments
       SET
         status = ?,
         published_at = CASE
           WHEN ? = 'Published' AND published_at IS NULL THEN NOW()
           WHEN ? != 'Published' THEN NULL
           ELSE published_at
         END
       WHERE assignment_id = ?
         AND teacher_id = ?`,
      [status, status, status, assignmentId, teacherId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    return res.status(200).json({
      message: `Assignment marked as ${status}.`,
    });
  } catch (error) {
    console.error("Update assignment status error:", error);
    return res.status(500).json({
      message: "Failed to update assignment status.",
      error: error.message,
    });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const assignmentId = positiveInteger(req.params.id);

    if (!assignmentId) {
      return res.status(400).json({ message: "Invalid assignment ID." });
    }

    const [attempts] = await db.query(
      `SELECT COUNT(*) AS total
       FROM assignment_attempts aa
       INNER JOIN assignments a
         ON a.assignment_id = aa.assignment_id
        AND a.teacher_id = ?
       WHERE aa.assignment_id = ?`,
      [teacherId, assignmentId]
    );

    if (Number(attempts[0].total) > 0) {
      return res.status(409).json({
        message: "Close assignments with student attempts instead of deleting.",
      });
    }

    const [result] = await db.query(
      `DELETE FROM assignments
       WHERE assignment_id = ?
         AND teacher_id = ?`,
      [assignmentId, teacherId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    return res.status(200).json({
      message: "Assignment deleted successfully.",
    });
  } catch (error) {
    console.error("Delete assignment error:", error);
    return res.status(500).json({
      message: "Failed to delete the assignment.",
      error: error.message,
    });
  }
};

exports.getAssignmentSubmissions = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const assignmentId = positiveInteger(req.params.id);

    if (!assignmentId) {
      return res.status(400).json({ message: "Invalid assignment ID." });
    }

    const [assignments] = await db.query(
      `SELECT assignment_id, title
       FROM assignments
       WHERE assignment_id = ?
         AND teacher_id = ?`,
      [assignmentId, teacherId]
    );

    if (assignments.length === 0) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    const [submissions] = await db.query(
      `SELECT
         aa.attempt_id,
         aa.student_id,
         u.student_number,
         u.full_name,
         aa.attempt_number,
         aa.status,
         aa.score,
         aa.total_points,
         aa.started_at,
         aa.submitted_at
       FROM assignment_attempts aa
       INNER JOIN users u ON u.user_id = aa.student_id
       WHERE aa.assignment_id = ?
       ORDER BY aa.submitted_at DESC, aa.started_at DESC`,
      [assignmentId]
    );

    return res.status(200).json({
      assignment: assignments[0],
      total: submissions.length,
      submissions,
    });
  } catch (error) {
    console.error("Get assignment submissions error:", error);
    return res.status(500).json({
      message: "Failed to retrieve assignment submissions.",
      error: error.message,
    });
  }
};

exports.getStudentAssignments = async (req, res) => {
  try {
    if (req.user.role !== "Student") {
      return res.status(403).json({ message: "Student access only." });
    }

    const studentId = req.user.user_id;
    const classId = req.user.class_id;

    if (!classId) {
      return res.status(200).json({ total: 0, assignments: [] });
    }

    const [assignments] = await db.query(
      `SELECT
         a.assignment_id,
         a.title,
         a.instructions,
         a.subject,
         a.topic,
         a.difficulty,
         a.due_at,
         a.max_attempts,
         a.published_at,
         teacher.full_name AS teacher_name,
         COUNT(DISTINCT aq.assignment_question_id) AS question_count,
         COUNT(DISTINCT CASE
           WHEN aa.status = 'Submitted' THEN aa.attempt_id
         END) AS attempts_used,
         MAX(CASE
           WHEN aa.status = 'Submitted' THEN aa.score
         END) AS best_score,
         MAX(CASE
           WHEN aa.status = 'Submitted' THEN aa.total_points
         END) AS total_points
       FROM assignments a
       INNER JOIN users teacher ON teacher.user_id = a.teacher_id
       LEFT JOIN assignment_questions aq
         ON aq.assignment_id = a.assignment_id
       LEFT JOIN assignment_attempts aa
         ON aa.assignment_id = a.assignment_id
        AND aa.student_id = ?
       WHERE a.class_id = ?
         AND a.status = 'Published'
       GROUP BY a.assignment_id, teacher.user_id
       ORDER BY
         CASE WHEN a.due_at IS NULL THEN 1 ELSE 0 END,
         a.due_at ASC,
         a.published_at DESC`,
      [studentId, classId]
    );

    return res.status(200).json({
      total: assignments.length,
      assignments: assignments.map((assignment) => ({
        ...assignment,
        question_count: Number(assignment.question_count) || 0,
        attempts_used: Number(assignment.attempts_used) || 0,
        best_score:
          assignment.best_score === null ? null : Number(assignment.best_score),
        total_points:
          assignment.total_points === null
            ? null
            : Number(assignment.total_points),
        is_overdue:
          assignment.due_at !== null &&
          new Date(assignment.due_at).getTime() < Date.now(),
      })),
    });
  } catch (error) {
    console.error("Get student assignments error:", error);
    return res.status(500).json({
      message: "Failed to retrieve assignments.",
      error: error.message,
    });
  }
};

exports.getStudentAssignment = async (req, res) => {
  try {
    if (req.user.role !== "Student") {
      return res.status(403).json({ message: "Student access only." });
    }

    const assignmentId = positiveInteger(req.params.id);
    if (!assignmentId) {
      return res.status(400).json({ message: "Invalid assignment ID." });
    }

    const [assignments] = await db.query(
      `SELECT
         a.assignment_id,
         a.title,
         a.instructions,
         a.subject,
         a.topic,
         a.difficulty,
         a.due_at,
         a.max_attempts,
         teacher.full_name AS teacher_name
       FROM assignments a
       INNER JOIN users teacher ON teacher.user_id = a.teacher_id
       WHERE a.assignment_id = ?
         AND a.class_id = ?
         AND a.status = 'Published'
       LIMIT 1`,
      [assignmentId, req.user.class_id || 0]
    );

    if (assignments.length === 0) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    const questions = await getQuestions(db, assignmentId, false);
    return res.status(200).json({
      assignment: { ...assignments[0], questions },
    });
  } catch (error) {
    console.error("Get student assignment error:", error);
    return res.status(500).json({
      message: "Failed to retrieve the assignment.",
      error: error.message,
    });
  }
};

exports.startAssignment = async (req, res) => {
  if (req.user.role !== "Student") {
    return res.status(403).json({ message: "Student access only." });
  }

  const assignmentId = positiveInteger(req.params.id);
  const studentId = req.user.user_id;
  let connection;

  if (!assignmentId) {
    return res.status(400).json({ message: "Invalid assignment ID." });
  }

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [assignments] = await connection.query(
      `SELECT assignment_id, due_at, max_attempts
       FROM assignments
       WHERE assignment_id = ?
         AND class_id = ?
         AND status = 'Published'
       FOR UPDATE`,
      [assignmentId, req.user.class_id || 0]
    );

    if (assignments.length === 0) {
      await connection.rollback();
      connection.release();
      connection = null;
      return res.status(404).json({ message: "Assignment not found." });
    }

    if (
      assignments[0].due_at &&
      new Date(assignments[0].due_at).getTime() < Date.now()
    ) {
      await connection.rollback();
      connection.release();
      connection = null;
      return res.status(403).json({ message: "This assignment is overdue." });
    }

    const [inProgress] = await connection.query(
      `SELECT attempt_id, attempt_number
       FROM assignment_attempts
       WHERE assignment_id = ?
         AND student_id = ?
         AND status = 'In Progress'
       ORDER BY attempt_number DESC
       LIMIT 1`,
      [assignmentId, studentId]
    );

    if (inProgress.length > 0) {
      await connection.commit();
      connection.release();
      connection = null;
      return res.status(200).json({
        message: "Existing assignment attempt resumed.",
        attempt_id: inProgress[0].attempt_id,
        attempt_number: inProgress[0].attempt_number,
      });
    }

    const [attemptRows] = await connection.query(
      `SELECT COUNT(*) AS total
       FROM assignment_attempts
       WHERE assignment_id = ?
         AND student_id = ?
         AND status = 'Submitted'`,
      [assignmentId, studentId]
    );

    const attemptsUsed = Number(attemptRows[0].total);
    if (attemptsUsed >= Number(assignments[0].max_attempts)) {
      await connection.rollback();
      connection.release();
      connection = null;
      return res.status(403).json({
        message: "You have used all allowed attempts.",
      });
    }

    const [pointRows] = await connection.query(
      `SELECT COALESCE(SUM(points), 0) AS total_points
       FROM assignment_questions
       WHERE assignment_id = ?`,
      [assignmentId]
    );

    const [result] = await connection.query(
      `INSERT INTO assignment_attempts (
         assignment_id,
         student_id,
         attempt_number,
         status,
         total_points
       ) VALUES (?, ?, ?, 'In Progress', ?)`,
      [assignmentId, studentId, attemptsUsed + 1, pointRows[0].total_points]
    );

    await connection.commit();
    connection.release();
    connection = null;

    return res.status(201).json({
      message: "Assignment attempt started.",
      attempt_id: result.insertId,
      attempt_number: attemptsUsed + 1,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    console.error("Start assignment error:", error);
    return res.status(500).json({
      message: "Failed to start the assignment.",
      error: error.message,
    });
  }
};

exports.submitAssignment = async (req, res) => {
  if (req.user.role !== "Student") {
    return res.status(403).json({ message: "Student access only." });
  }

  const assignmentId = positiveInteger(req.params.id);
  const attemptId = positiveInteger(req.body.attempt_id);
  const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
  let connection;

  if (!assignmentId || !attemptId || answers.length === 0) {
    return res.status(400).json({
      message: "Attempt ID and answers are required.",
    });
  }

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [attempts] = await connection.query(
      `SELECT aa.attempt_id, aa.assignment_id
       FROM assignment_attempts aa
       INNER JOIN assignments a
         ON a.assignment_id = aa.assignment_id
        AND a.class_id = ?
        AND a.status = 'Published'
       WHERE aa.attempt_id = ?
         AND aa.assignment_id = ?
         AND aa.student_id = ?
         AND aa.status = 'In Progress'
       FOR UPDATE`,
      [req.user.class_id || 0, attemptId, assignmentId, req.user.user_id]
    );

    if (attempts.length === 0) {
      await connection.rollback();
      connection.release();
      connection = null;
      return res.status(404).json({
        message: "Active assignment attempt not found.",
      });
    }

    const questions = await getQuestions(connection, assignmentId, true);
    const answerMap = new Map();

    for (const answer of answers) {
      const questionId = positiveInteger(
        answer.assignment_question_id ?? answer.question_id
      );
      const selectedOption = String(answer.selected_option || "").toUpperCase();
      if (questionId && OPTIONS.has(selectedOption)) {
        answerMap.set(questionId, selectedOption);
      }
    }

    if (answerMap.size !== questions.length) {
      await connection.rollback();
      connection.release();
      connection = null;
      return res.status(400).json({
        message: "Answer every question before submitting.",
      });
    }

    let score = 0;
    let totalPoints = 0;

    for (const question of questions) {
      const questionId = Number(question.assignment_question_id);
      const selectedOption = answerMap.get(questionId);
      const isCorrect = selectedOption === question.correct_option;
      const pointsEarned = isCorrect ? Number(question.points) : 0;

      totalPoints += Number(question.points);
      score += pointsEarned;

      await connection.query(
        `INSERT INTO assignment_attempt_answers (
           attempt_id,
           assignment_question_id,
           selected_option,
           is_correct,
           points_earned
         ) VALUES (?, ?, ?, ?, ?)`,
        [attemptId, questionId, selectedOption, isCorrect ? 1 : 0, pointsEarned]
      );
    }

    await connection.query(
      `UPDATE assignment_attempts
       SET
         status = 'Submitted',
         score = ?,
         total_points = ?,
         submitted_at = NOW()
       WHERE attempt_id = ?`,
      [score, totalPoints, attemptId]
    );

    await connection.query(
      `INSERT INTO student_progress (
         student_id,
         current_level,
         total_exp
       )
       VALUES (?, FLOOR(? / 100) + 1, ?)
       ON DUPLICATE KEY UPDATE
         total_exp = total_exp + VALUES(total_exp),
         current_level = FLOOR(
           (total_exp + VALUES(total_exp)) / 100
         ) + 1`,
      [req.user.user_id, score, score]
    );

    await awardBadgesForStudent(connection, req.user.user_id);

    await connection.commit();
    connection.release();
    connection = null;

    return res.status(200).json({
      message: "Assignment submitted successfully.",
      result: {
        attempt_id: attemptId,
        score,
        total_points: totalPoints,
        percentage:
          totalPoints > 0 ? Number(((score / totalPoints) * 100).toFixed(2)) : 0,
      },
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    console.error("Submit assignment error:", error);
    return res.status(500).json({
      message: "Failed to submit the assignment.",
      error: error.message,
    });
  }
};

exports.getAssignmentResult = async (req, res) => {
  try {
    if (req.user.role !== "Student") {
      return res.status(403).json({ message: "Student access only." });
    }

    const assignmentId = positiveInteger(req.params.id);
    if (!assignmentId) {
      return res.status(400).json({ message: "Invalid assignment ID." });
    }

    const [attempts] = await db.query(
      `SELECT aa.*
       FROM assignment_attempts aa
       INNER JOIN assignments a
         ON a.assignment_id = aa.assignment_id
        AND a.class_id = ?
       WHERE aa.assignment_id = ?
         AND aa.student_id = ?
         AND aa.status = 'Submitted'
       ORDER BY aa.attempt_number DESC
       LIMIT 1`,
      [req.user.class_id || 0, assignmentId, req.user.user_id]
    );

    if (attempts.length === 0) {
      return res.status(404).json({ message: "Submitted attempt not found." });
    }

    const [answers] = await db.query(
      `SELECT
         aq.assignment_question_id,
         aq.question_text,
         aq.option_a,
         aq.option_b,
         aq.option_c,
         aq.option_d,
         aaa.selected_option,
         aq.correct_option,
         aaa.is_correct,
         aaa.points_earned,
         aq.points,
         aq.explanation
       FROM assignment_attempt_answers aaa
       INNER JOIN assignment_questions aq
         ON aq.assignment_question_id = aaa.assignment_question_id
       WHERE aaa.attempt_id = ?
       ORDER BY aq.display_order ASC, aq.assignment_question_id ASC`,
      [attempts[0].attempt_id]
    );

    const attempt = attempts[0];
    return res.status(200).json({
      result: {
        ...attempt,
        percentage:
          Number(attempt.total_points) > 0
            ? Number(
                (
                  (Number(attempt.score) / Number(attempt.total_points)) *
                  100
                ).toFixed(2)
              )
            : 0,
        answers,
      },
    });
  } catch (error) {
    console.error("Get assignment result error:", error);
    return res.status(500).json({
      message: "Failed to retrieve the assignment result.",
      error: error.message,
    });
  }
};
