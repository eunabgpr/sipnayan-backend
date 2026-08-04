const db = require("../config/database");

const SUBJECT_TOPICS = {
  Arithmetic: [
    "Basic Operations",
    "Fractions",
    "Decimals",
    "Ratios",
    "Percentages",
  ],

  Geometry: [
    "Basic Shapes",
    "Lines and Angles",
    "Triangles",
    "Triangle Congruence",
    "Properties of Trapezoids and Kites",
    "Perimeter",
    "Area",
    "Volume",
    "Coordinate Geometry",
  ],

  Algebra: [
    "Variables and Expressions",
    "Linear Equations",
    "Inequalities",
    "Polynomials",
    "Factoring",
    "Quadratic Equations",
    "Quadratic Functions",
    "Functions",
  ],

  "Math Literacy": [
    "Money and Finance",
    "Graphs and Charts",
    "Measurement",
    "Data Interpretation",
    "Time and Schedules",
    "Word Problems",
  ],
};

const VALID_SUBJECTS = Object.keys(
  SUBJECT_TOPICS
);

const VALID_DIFFICULTIES = [
  "Easy",
  "Medium",
  "Hard",
];

function isValidSubjectTopic(
  subject,
  topic
) {
  return (
    VALID_SUBJECTS.includes(subject) &&
    SUBJECT_TOPICS[subject].includes(topic)
  );
}

function toBoolean(
  value,
  defaultValue = false
) {
  if (
    value === undefined ||
    value === null
  ) {
    return defaultValue;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return value === 1;
  }

  const normalized = String(value)
    .trim()
    .toLowerCase();

  return [
    "true",
    "1",
    "yes",
    "on",
  ].includes(normalized);
}

async function getActiveTeacher(
  teacherId,
  connection = db
) {
  const [teacherRows] =
    await connection.query(
      `SELECT
        user_id,
        full_name,
        class_id
       FROM users
       WHERE user_id = ?
         AND role = 'Teacher'
         AND status = 'Active'
       LIMIT 1`,
      [teacherId]
    );

  return teacherRows.length > 0
    ? teacherRows[0]
    : null;
}

// =========================================================
// TEACHER: GET QUIZZES
// GET /api/teacher/quizzes
// =========================================================

exports.getTeacherQuizzes = async (
  req,
  res
) => {
  try {
    const teacherId =
      req.user.user_id;

    const teacher =
      await getActiveTeacher(
        teacherId
      );

    if (!teacher) {
      return res.status(404).json({
        message:
          "Active teacher not found.",
      });
    }

    const requestedClassId =
      req.query.class_id !== undefined
        ? Number(req.query.class_id)
        : null;

    if (
      requestedClassId !== null &&
      (
        !Number.isInteger(
          requestedClassId
        ) ||
        requestedClassId <= 0
      )
    ) {
      return res.status(400).json({
        message: "Invalid class_id.",
      });
    }

    const classId =
      requestedClassId ??
      teacher.class_id ??
      null;

    let sql = `
      SELECT
        q.quiz_id,
        q.title,
        q.description,
        q.subject,
        q.topic,
        q.difficulty,
        q.created_by,
        q.class_id,
        q.is_ai_generated,
        q.allow_retake,
        q.is_active,
        q.time_limit_minutes,
        q.created_at,
        q.updated_at,

        COUNT(qq.question_id)
          AS total_questions,

        c.grade_level,
        c.section,
        c.school_year

      FROM quizzes q

      LEFT JOIN quiz_questions qq
        ON qq.quiz_id = q.quiz_id

      LEFT JOIN classes c
        ON c.class_id = q.class_id

      WHERE q.created_by = ?
    `;

    const values = [teacherId];

    if (classId !== null) {
      sql += `
        AND (
          q.class_id = ?
          OR q.class_id IS NULL
        )
      `;

      values.push(classId);
    }

    sql += `
      GROUP BY
        q.quiz_id,
        q.title,
        q.description,
        q.subject,
        q.topic,
        q.difficulty,
        q.created_by,
        q.class_id,
        q.is_ai_generated,
        q.allow_retake,
        q.is_active,
        q.time_limit_minutes,
        q.created_at,
        q.updated_at,
        c.grade_level,
        c.section,
        c.school_year

      ORDER BY q.created_at DESC
    `;

    const [quizRows] =
      await db.query(
        sql,
        values
      );

    const quizzes = quizRows.map(
      (quiz) => ({
        quiz_id:
          Number(quiz.quiz_id),

        title:
          quiz.title,

        description:
          quiz.description,

        subject:
          quiz.subject,

        topic:
          quiz.topic,

        difficulty:
          quiz.difficulty,

        created_by:
          Number(quiz.created_by),

        class_id:
          quiz.class_id === null
            ? null
            : Number(quiz.class_id),

        class_name:
          quiz.class_id === null
            ? "All Classes"
            : `${quiz.grade_level} - ${quiz.section}`,

        school_year:
          quiz.school_year,

        is_ai_generated:
          Boolean(
            quiz.is_ai_generated
          ),

        allow_retake:
          Boolean(
            quiz.allow_retake
          ),

        is_active:
          Boolean(quiz.is_active),

        time_limit_minutes:
          quiz.time_limit_minutes ===
          null
            ? null
            : Number(
                quiz.time_limit_minutes
              ),

        total_questions:
          Number(
            quiz.total_questions
          ) || 0,

        created_at:
          quiz.created_at,

        updated_at:
          quiz.updated_at,
      })
    );

    return res.status(200).json({
      message:
        "Teacher quizzes retrieved successfully.",
      total: quizzes.length,
      quizzes,
    });
  } catch (error) {
    console.error(
      "Get teacher quizzes error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to retrieve teacher quizzes.",
      error: error.message,
    });
  }
};

// =========================================================
// TEACHER: CREATE QUIZ
// POST /api/teacher/quizzes
// =========================================================

exports.createTeacherQuiz = async (
  req,
  res
) => {
  try {
    const teacherId =
      req.user.user_id;

    const {
      title,
      description,
      subject,
      topic,
      difficulty,
      class_id,
      is_ai_generated,
      allow_retake,
      is_active,
      time_limit_minutes,
    } = req.body;

    const trimmedTitle =
      String(title || "").trim();

    if (!trimmedTitle) {
      return res.status(400).json({
        message:
          "Quiz title is required.",
      });
    }

    if (
      trimmedTitle.length > 100
    ) {
      return res.status(400).json({
        message:
          "Quiz title must not exceed 100 characters.",
      });
    }

    if (
      !VALID_SUBJECTS.includes(
        subject
      )
    ) {
      return res.status(400).json({
        message: "Invalid subject.",
      });
    }

    if (
      !isValidSubjectTopic(
        subject,
        topic
      )
    ) {
      return res.status(400).json({
        message:
          "The selected topic does not belong to the selected subject.",
      });
    }

    if (
      !VALID_DIFFICULTIES.includes(
        difficulty
      )
    ) {
      return res.status(400).json({
        message:
          "Invalid difficulty.",
      });
    }

    const teacher =
      await getActiveTeacher(
        teacherId
      );

    if (!teacher) {
      return res.status(404).json({
        message:
          "Active teacher not found.",
      });
    }

    let classId = null;

    if (
      class_id !== undefined &&
      class_id !== null &&
      class_id !== ""
    ) {
      classId = Number(class_id);

      if (
        !Number.isInteger(
          classId
        ) ||
        classId <= 0
      ) {
        return res.status(400).json({
          message:
            "Invalid class_id.",
        });
      }

      const [classRows] =
        await db.query(
          `SELECT class_id
           FROM classes
           WHERE class_id = ?
           LIMIT 1`,
          [classId]
        );

      if (
        classRows.length === 0
      ) {
        return res.status(404).json({
          message:
            "Class not found.",
        });
      }
    } else if (
      teacher.class_id !== null
    ) {
      classId = Number(
        teacher.class_id
      );
    }

    let timeLimitMinutes = null;

    if (
      time_limit_minutes !==
        undefined &&
      time_limit_minutes !== null &&
      time_limit_minutes !== ""
    ) {
      timeLimitMinutes = Number(
        time_limit_minutes
      );

      if (
        !Number.isInteger(
          timeLimitMinutes
        ) ||
        timeLimitMinutes <= 0 ||
        timeLimitMinutes > 300
      ) {
        return res.status(400).json({
          message:
            "Time limit must be between 1 and 300 minutes.",
        });
      }
    }

    const [insertResult] =
      await db.query(
        `INSERT INTO quizzes (
          title,
          description,
          subject,
          topic,
          difficulty,
          created_by,
          class_id,
          is_ai_generated,
          allow_retake,
          is_active,
          time_limit_minutes
        )
        VALUES (
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?
        )`,
        [
          trimmedTitle,

          description
            ? String(
                description
              ).trim()
            : null,

          subject,
          topic,
          difficulty,
          teacherId,
          classId,

          toBoolean(
            is_ai_generated,
            false
          )
            ? 1
            : 0,

          toBoolean(
            allow_retake,
            true
          )
            ? 1
            : 0,

          toBoolean(
            is_active,
            true
          )
            ? 1
            : 0,

          timeLimitMinutes,
        ]
      );

    const quizId =
      insertResult.insertId;

    const [createdRows] =
      await db.query(
        `SELECT
          quiz_id,
          title,
          description,
          subject,
          topic,
          difficulty,
          created_by,
          class_id,
          is_ai_generated,
          allow_retake,
          is_active,
          time_limit_minutes,
          created_at,
          updated_at
         FROM quizzes
         WHERE quiz_id = ?
         LIMIT 1`,
        [quizId]
      );

    const quiz =
      createdRows[0];

    return res.status(201).json({
      message:
        "Quiz created successfully.",

      quiz: {
        quiz_id:
          Number(quiz.quiz_id),

        title:
          quiz.title,

        description:
          quiz.description,

        subject:
          quiz.subject,

        topic:
          quiz.topic,

        difficulty:
          quiz.difficulty,

        created_by:
          Number(
            quiz.created_by
          ),

        class_id:
          quiz.class_id === null
            ? null
            : Number(
                quiz.class_id
              ),

        is_ai_generated:
          Boolean(
            quiz.is_ai_generated
          ),

        allow_retake:
          Boolean(
            quiz.allow_retake
          ),

        is_active:
          Boolean(
            quiz.is_active
          ),

        time_limit_minutes:
          quiz.time_limit_minutes ===
          null
            ? null
            : Number(
                quiz.time_limit_minutes
              ),

        created_at:
          quiz.created_at,

        updated_at:
          quiz.updated_at,
      },
    });
  } catch (error) {
    console.error(
      "Create teacher quiz error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to create quiz.",
      error: error.message,
    });
  }
};

// =========================================================
// TEACHER: UPDATE QUIZ
// PUT /api/teacher/quizzes/:quizId
// =========================================================

exports.updateTeacherQuiz = async (
  req,
  res
) => {
  try {
    const teacherId =
      req.user.user_id;

    const quizId = Number(
      req.params.quizId
    );

    if (
      !Number.isInteger(quizId) ||
      quizId <= 0
    ) {
      return res.status(400).json({
        message:
          "Invalid quiz ID.",
      });
    }

    const teacher =
      await getActiveTeacher(
        teacherId
      );

    if (!teacher) {
      return res.status(404).json({
        message:
          "Active teacher not found.",
      });
    }

    const [existingRows] =
      await db.query(
        `SELECT *
         FROM quizzes
         WHERE quiz_id = ?
           AND created_by = ?
         LIMIT 1`,
        [
          quizId,
          teacherId,
        ]
      );

    if (
      existingRows.length === 0
    ) {
      return res.status(404).json({
        message:
          "Quiz not found or does not belong to this teacher.",
      });
    }

    const existingQuiz =
      existingRows[0];

    const nextTitle =
      req.body.title !== undefined
        ? String(
            req.body.title
          ).trim()
        : existingQuiz.title;

    const nextDescription =
      req.body.description !==
      undefined
        ? req.body.description
          ? String(
              req.body.description
            ).trim()
          : null
        : existingQuiz.description;

    const nextSubject =
      req.body.subject !== undefined
        ? req.body.subject
        : existingQuiz.subject;

    const nextTopic =
      req.body.topic !== undefined
        ? req.body.topic
        : existingQuiz.topic;

    const nextDifficulty =
      req.body.difficulty !==
      undefined
        ? req.body.difficulty
        : existingQuiz.difficulty;

    if (!nextTitle) {
      return res.status(400).json({
        message:
          "Quiz title is required.",
      });
    }

    if (
      nextTitle.length > 100
    ) {
      return res.status(400).json({
        message:
          "Quiz title must not exceed 100 characters.",
      });
    }

    if (
      !VALID_SUBJECTS.includes(
        nextSubject
      )
    ) {
      return res.status(400).json({
        message:
          "Invalid subject.",
      });
    }

    if (
      !isValidSubjectTopic(
        nextSubject,
        nextTopic
      )
    ) {
      return res.status(400).json({
        message:
          "The selected topic does not belong to the selected subject.",
      });
    }

    if (
      !VALID_DIFFICULTIES.includes(
        nextDifficulty
      )
    ) {
      return res.status(400).json({
        message:
          "Invalid difficulty.",
      });
    }

    let nextClassId =
      existingQuiz.class_id === null
        ? null
        : Number(
            existingQuiz.class_id
          );

    if (
      req.body.class_id !==
      undefined
    ) {
      if (
        req.body.class_id === null ||
        req.body.class_id === ""
      ) {
        nextClassId = null;
      } else {
        nextClassId = Number(
          req.body.class_id
        );

        if (
          !Number.isInteger(
            nextClassId
          ) ||
          nextClassId <= 0
        ) {
          return res.status(400).json({
            message:
              "Invalid class_id.",
          });
        }

        const [classRows] =
          await db.query(
            `SELECT class_id
             FROM classes
             WHERE class_id = ?
             LIMIT 1`,
            [nextClassId]
          );

        if (
          classRows.length === 0
        ) {
          return res.status(404).json({
            message:
              "Class not found.",
          });
        }
      }
    }

    let nextTimeLimit =
      existingQuiz
        .time_limit_minutes === null
        ? null
        : Number(
            existingQuiz
              .time_limit_minutes
          );

    if (
      req.body
        .time_limit_minutes !==
      undefined
    ) {
      if (
        req.body
          .time_limit_minutes ===
          null ||
        req.body
          .time_limit_minutes === ""
      ) {
        nextTimeLimit = null;
      } else {
        nextTimeLimit = Number(
          req.body
            .time_limit_minutes
        );

        if (
          !Number.isInteger(
            nextTimeLimit
          ) ||
          nextTimeLimit <= 0 ||
          nextTimeLimit > 300
        ) {
          return res.status(400).json({
            message:
              "Time limit must be between 1 and 300 minutes.",
          });
        }
      }
    }

    const nextAiGenerated =
      req.body.is_ai_generated !==
      undefined
        ? toBoolean(
            req.body.is_ai_generated
          )
        : Boolean(
            existingQuiz
              .is_ai_generated
          );

    const nextAllowRetake =
      req.body.allow_retake !==
      undefined
        ? toBoolean(
            req.body.allow_retake
          )
        : Boolean(
            existingQuiz
              .allow_retake
          );

    const nextIsActive =
      req.body.is_active !==
      undefined
        ? toBoolean(
            req.body.is_active
          )
        : Boolean(
            existingQuiz.is_active
          );

    await db.query(
      `UPDATE quizzes
       SET
         title = ?,
         description = ?,
         subject = ?,
         topic = ?,
         difficulty = ?,
         class_id = ?,
         is_ai_generated = ?,
         allow_retake = ?,
         is_active = ?,
         time_limit_minutes = ?
       WHERE quiz_id = ?
         AND created_by = ?`,
      [
        nextTitle,
        nextDescription,
        nextSubject,
        nextTopic,
        nextDifficulty,
        nextClassId,
        nextAiGenerated
          ? 1
          : 0,
        nextAllowRetake
          ? 1
          : 0,
        nextIsActive
          ? 1
          : 0,
        nextTimeLimit,
        quizId,
        teacherId,
      ]
    );

    const [updatedRows] =
      await db.query(
        `SELECT
          quiz_id,
          title,
          description,
          subject,
          topic,
          difficulty,
          created_by,
          class_id,
          is_ai_generated,
          allow_retake,
          is_active,
          time_limit_minutes,
          created_at,
          updated_at
         FROM quizzes
         WHERE quiz_id = ?
         LIMIT 1`,
        [quizId]
      );

    const quiz =
      updatedRows[0];

    return res.status(200).json({
      message:
        "Quiz updated successfully.",

      quiz: {
        quiz_id:
          Number(quiz.quiz_id),

        title:
          quiz.title,

        description:
          quiz.description,

        subject:
          quiz.subject,

        topic:
          quiz.topic,

        difficulty:
          quiz.difficulty,

        created_by:
          Number(
            quiz.created_by
          ),

        class_id:
          quiz.class_id === null
            ? null
            : Number(
                quiz.class_id
              ),

        is_ai_generated:
          Boolean(
            quiz.is_ai_generated
          ),

        allow_retake:
          Boolean(
            quiz.allow_retake
          ),

        is_active:
          Boolean(
            quiz.is_active
          ),

        time_limit_minutes:
          quiz.time_limit_minutes ===
          null
            ? null
            : Number(
                quiz.time_limit_minutes
              ),

        created_at:
          quiz.created_at,

        updated_at:
          quiz.updated_at,
      },
    });
  } catch (error) {
    console.error(
      "Update teacher quiz error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to update quiz.",
      error: error.message,
    });
  }
};

// =========================================================
// TEACHER: DELETE QUIZ
// DELETE /api/teacher/quizzes/:quizId
// =========================================================

exports.deleteTeacherQuiz = async (
  req,
  res
) => {
  let connection;
  let transactionStarted = false;

  try {
    const teacherId =
      req.user.user_id;

    const quizId = Number(
      req.params.quizId
    );

    if (
      !Number.isInteger(quizId) ||
      quizId <= 0
    ) {
      return res.status(400).json({
        message:
          "Invalid quiz ID.",
      });
    }

    connection =
      await db.getConnection();

    await connection
      .beginTransaction();

    transactionStarted = true;

    const teacher =
      await getActiveTeacher(
        teacherId,
        connection
      );

    if (!teacher) {
      await connection.rollback();

      transactionStarted = false;

      return res.status(404).json({
        message:
          "Active teacher not found.",
      });
    }

    const [quizRows] =
      await connection.query(
        `SELECT
          quiz_id
         FROM quizzes
         WHERE quiz_id = ?
           AND created_by = ?
         LIMIT 1
         FOR UPDATE`,
        [
          quizId,
          teacherId,
        ]
      );

    if (
      quizRows.length === 0
    ) {
      await connection.rollback();

      transactionStarted = false;

      return res.status(404).json({
        message:
          "Quiz not found or does not belong to this teacher.",
      });
    }

    const [attemptRows] =
      await connection.query(
        `SELECT
          COUNT(*) AS total_attempts
         FROM quiz_attempts
         WHERE quiz_id = ?`,
        [quizId]
      );

    const totalAttempts =
      Number(
        attemptRows[0]
          .total_attempts
      ) || 0;

    if (totalAttempts > 0) {
      await connection.query(
        `UPDATE quizzes
         SET is_active = 0
         WHERE quiz_id = ?
           AND created_by = ?`,
        [
          quizId,
          teacherId,
        ]
      );

      await connection.commit();

      transactionStarted = false;

      return res.status(200).json({
        message:
          "Quiz has student attempts, so it was deactivated instead of deleted.",
        quiz_id: quizId,
        deleted: false,
        deactivated: true,
      });
    }

    await connection.query(
      `DELETE FROM quiz_questions
       WHERE quiz_id = ?`,
      [quizId]
    );

    await connection.query(
      `DELETE FROM quizzes
       WHERE quiz_id = ?
         AND created_by = ?`,
      [
        quizId,
        teacherId,
      ]
    );

    await connection.commit();

    transactionStarted = false;

    return res.status(200).json({
      message:
        "Quiz deleted successfully.",
      quiz_id: quizId,
      deleted: true,
      deactivated: false,
    });
  } catch (error) {
    if (
      connection &&
      transactionStarted
    ) {
      await connection.rollback();
    }

    console.error(
      "Delete teacher quiz error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to delete quiz.",
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =========================================================
// TEACHER: GET QUIZ SUBMISSIONS
// GET /api/teacher/quizzes/:quizId/submissions
// =========================================================

exports.getQuizSubmissions = async (
  req,
  res
) => {
  try {
    const teacherId =
      req.user.user_id;

    const quizId = Number(
      req.params.quizId
    );

    if (
      !Number.isInteger(quizId) ||
      quizId <= 0
    ) {
      return res.status(400).json({
        message:
          "Invalid quiz ID.",
      });
    }

    const [quizRows] =
      await db.query(
        `SELECT quiz_id
         FROM quizzes
         WHERE quiz_id = ?
           AND created_by = ?
         LIMIT 1`,
        [
          quizId,
          teacherId,
        ]
      );

    if (
      quizRows.length === 0
    ) {
      return res.status(404).json({
        message:
          "Quiz not found or does not belong to this teacher.",
      });
    }

    const [rows] =
      await db.query(
        `SELECT
          qa.attempt_id,
          qa.quiz_id,
          qa.student_id,
          qa.status,
          qa.score,
          qa.total_questions,
          qa.submitted_at,
          qa.returned_at,
          qa.teacher_feedback,
          u.full_name
            AS student_name
         FROM quiz_attempts qa

         INNER JOIN users u
           ON u.user_id =
              qa.student_id
          AND u.role = 'Student'

         WHERE qa.quiz_id = ?
           AND qa.status IN (
             'submitted',
             'returned'
           )

         ORDER BY
           qa.submitted_at DESC`,
        [quizId]
      );

    return res.status(200).json({
      submissions: rows.map(
        (row) => ({
          attempt_id:
            Number(
              row.attempt_id
            ),

          quiz_id:
            Number(row.quiz_id),

          student_id:
            Number(
              row.student_id
            ),

          student_name:
            row.student_name,

          status:
            row.status,

          score:
            Number(row.score) || 0,

          total_questions:
            Number(
              row.total_questions
            ) || 0,

          submitted_at:
            row.submitted_at,

          returned_at:
            row.returned_at,

          teacher_feedback:
            row.teacher_feedback,
        })
      ),
    });
  } catch (error) {
    console.error(
      "Get quiz submissions error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to retrieve quiz submissions.",
      error: error.message,
    });
  }
};