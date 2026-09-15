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

const VALID_PUBLICATION_STATUSES = [
  "draft",
  "published",
  "closed",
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

function parseOptionalDate(value) {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? undefined
    : date;
}

function mapAssessment(quiz) {
  return {
    quiz_id: Number(quiz.quiz_id),
    title: quiz.title,
    description: quiz.description,
    instructions: quiz.instructions,
    subject: quiz.subject,
    topic: quiz.topic,
    difficulty: quiz.difficulty,
    created_by: Number(quiz.created_by),
    class_id:
      quiz.class_id === null
        ? null
        : Number(quiz.class_id),
    is_ai_generated:
      Boolean(quiz.is_ai_generated),
    allow_retake:
      Boolean(quiz.allow_retake),
    is_active: Boolean(quiz.is_active),
    time_limit_minutes:
      quiz.time_limit_minutes === null
        ? null
        : Number(quiz.time_limit_minutes),
    passing_percentage:
      Number(quiz.passing_percentage),
    max_attempts:
      Number(quiz.max_attempts),
    available_from: quiz.available_from,
    due_at: quiz.due_at,
    publication_status:
      quiz.publication_status,
    created_at: quiz.created_at,
    updated_at: quiz.updated_at,
  };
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
        q.instructions,
        q.subject,
        q.topic,
        q.difficulty,
        q.created_by,
        q.class_id,
        q.is_ai_generated,
        q.allow_retake,
        q.is_active,
        q.time_limit_minutes,
        q.passing_percentage,
        q.max_attempts,
        q.available_from,
        q.due_at,
        q.publication_status,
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
        q.instructions,
        q.subject,
        q.topic,
        q.difficulty,
        q.created_by,
        q.class_id,
        q.is_ai_generated,
        q.allow_retake,
        q.is_active,
        q.time_limit_minutes,
        q.passing_percentage,
        q.max_attempts,
        q.available_from,
        q.due_at,
        q.publication_status,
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

        instructions:
          quiz.instructions,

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

        passing_percentage:
          Number(
            quiz.passing_percentage
          ),

        max_attempts:
          Number(quiz.max_attempts),

        available_from:
          quiz.available_from,

        due_at:
          quiz.due_at,

        publication_status:
          quiz.publication_status,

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
      instructions,
      subject,
      topic,
      difficulty,
      class_id,
      is_ai_generated,
      allow_retake,
      is_active,
      time_limit_minutes,
      passing_percentage,
      max_attempts,
      available_from,
      due_at,
      publication_status,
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

    const passingPercentage =
      passing_percentage === undefined ||
      passing_percentage === null ||
      passing_percentage === ""
        ? 75
        : Number(passing_percentage);

    if (
      !Number.isFinite(
        passingPercentage
      ) ||
      passingPercentage < 0 ||
      passingPercentage > 100
    ) {
      return res.status(400).json({
        message:
          "Passing percentage must be between 0 and 100.",
      });
    }

    const maxAttempts =
      max_attempts === undefined ||
      max_attempts === null ||
      max_attempts === ""
        ? 1
        : Number(max_attempts);

    if (
      !Number.isInteger(maxAttempts) ||
      maxAttempts < 1 ||
      maxAttempts > 20
    ) {
      return res.status(400).json({
        message:
          "Maximum attempts must be between 1 and 20.",
      });
    }

    const availableFrom =
      parseOptionalDate(available_from);

    const dueAt =
      parseOptionalDate(due_at);

    if (availableFrom === undefined) {
      return res.status(400).json({
        message:
          "Invalid availability date.",
      });
    }

    if (dueAt === undefined) {
      return res.status(400).json({
        message: "Invalid due date.",
      });
    }

    if (
      availableFrom &&
      dueAt &&
      dueAt <= availableFrom
    ) {
      return res.status(400).json({
        message:
          "Due date must be later than the availability date.",
      });
    }

    const publicationStatus =
      publication_status || "draft";

    if (
      !VALID_PUBLICATION_STATUSES.includes(
        publicationStatus
      )
    ) {
      return res.status(400).json({
        message:
          "Invalid publication status.",
      });
    }

    const [insertResult] =
      await db.query(
        `INSERT INTO quizzes (
          title,
          description,
          instructions,
          subject,
          topic,
          difficulty,
          created_by,
          class_id,
          is_ai_generated,
          allow_retake,
          is_active,
          time_limit_minutes,
          passing_percentage,
          max_attempts,
          available_from,
          due_at,
          publication_status
        )
        VALUES (
          ?, ?, ?, ?, ?, ?,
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

          instructions
            ? String(
                instructions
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
          passingPercentage,
          maxAttempts,
          availableFrom,
          dueAt,
          publicationStatus,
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
          instructions,
          subject,
          topic,
          difficulty,
          created_by,
          class_id,
          is_ai_generated,
          allow_retake,
          is_active,
          time_limit_minutes,
          passing_percentage,
          max_attempts,
          available_from,
          due_at,
          publication_status,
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

      quiz: mapAssessment(quiz),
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

    const nextInstructions =
      req.body.instructions !==
      undefined
        ? req.body.instructions
          ? String(
              req.body.instructions
            ).trim()
          : null
        : existingQuiz.instructions;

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

    const nextPassingPercentage =
      req.body.passing_percentage !==
      undefined
        ? Number(
            req.body.passing_percentage
          )
        : Number(
            existingQuiz
              .passing_percentage
          );

    if (
      !Number.isFinite(
        nextPassingPercentage
      ) ||
      nextPassingPercentage < 0 ||
      nextPassingPercentage > 100
    ) {
      return res.status(400).json({
        message:
          "Passing percentage must be between 0 and 100.",
      });
    }

    const nextMaxAttempts =
      req.body.max_attempts !==
      undefined
        ? Number(
            req.body.max_attempts
          )
        : Number(
            existingQuiz.max_attempts
          );

    if (
      !Number.isInteger(
        nextMaxAttempts
      ) ||
      nextMaxAttempts < 1 ||
      nextMaxAttempts > 20
    ) {
      return res.status(400).json({
        message:
          "Maximum attempts must be between 1 and 20.",
      });
    }

    const nextAvailableFrom =
      req.body.available_from !==
      undefined
        ? parseOptionalDate(
            req.body.available_from
          )
        : existingQuiz.available_from;

    const nextDueAt =
      req.body.due_at !== undefined
        ? parseOptionalDate(
            req.body.due_at
          )
        : existingQuiz.due_at;

    if (nextAvailableFrom === undefined) {
      return res.status(400).json({
        message:
          "Invalid availability date.",
      });
    }

    if (nextDueAt === undefined) {
      return res.status(400).json({
        message: "Invalid due date.",
      });
    }

    if (
      nextAvailableFrom &&
      nextDueAt &&
      new Date(nextDueAt) <=
        new Date(nextAvailableFrom)
    ) {
      return res.status(400).json({
        message:
          "Due date must be later than the availability date.",
      });
    }

    const nextPublicationStatus =
      req.body.publication_status !==
      undefined
        ? req.body.publication_status
        : existingQuiz
            .publication_status;

    if (
      !VALID_PUBLICATION_STATUSES.includes(
        nextPublicationStatus
      )
    ) {
      return res.status(400).json({
        message:
          "Invalid publication status.",
      });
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
         instructions = ?,
         subject = ?,
         topic = ?,
         difficulty = ?,
         class_id = ?,
         is_ai_generated = ?,
         allow_retake = ?,
         is_active = ?,
         time_limit_minutes = ?,
         passing_percentage = ?,
         max_attempts = ?,
         available_from = ?,
         due_at = ?,
         publication_status = ?
       WHERE quiz_id = ?
         AND created_by = ?`,
      [
        nextTitle,
        nextDescription,
        nextInstructions,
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
        nextPassingPercentage,
        nextMaxAttempts,
        nextAvailableFrom,
        nextDueAt,
        nextPublicationStatus,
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
          instructions,
          subject,
          topic,
          difficulty,
          created_by,
          class_id,
          is_ai_generated,
          allow_retake,
          is_active,
          time_limit_minutes,
          passing_percentage,
          max_attempts,
          available_from,
          due_at,
          publication_status,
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

      quiz: mapAssessment(quiz),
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
        `SELECT
           quiz_id,
           title,
           class_id,
           passing_percentage,
           publication_status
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

    const assessment = quizRows[0];

    const submissions = rows.map(
      (row) => {
        const score =
          Number(row.score) || 0;

        const totalQuestions =
          Number(
            row.total_questions
          ) || 0;

        const percentage =
          totalQuestions === 0
            ? 0
            : Number(
                (
                  (score /
                    totalQuestions) *
                  100
                ).toFixed(2)
              );

        return {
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

          score,

          total_questions:
            totalQuestions,

          percentage,

          passed:
            percentage >=
            Number(
              assessment
                .passing_percentage
            ),

          submitted_at:
            row.submitted_at,

          returned_at:
            row.returned_at,

          teacher_feedback:
            row.teacher_feedback,
        };
      }
    );

    const submittedCount =
      submissions.length;

    const averagePercentage =
      submittedCount === 0
        ? 0
        : Number(
            (
              submissions.reduce(
                (sum, submission) =>
                  sum +
                  submission.percentage,
                0
              ) / submittedCount
            ).toFixed(2)
          );

    return res.status(200).json({
      assessment: {
        quiz_id:
          Number(assessment.quiz_id),
        title: assessment.title,
        class_id:
          assessment.class_id === null
            ? null
            : Number(
                assessment.class_id
              ),
        passing_percentage:
          Number(
            assessment
              .passing_percentage
          ),
        publication_status:
          assessment
            .publication_status,
      },
      summary: {
        submitted_count:
          submittedCount,
        passed_count:
          submissions.filter(
            (submission) =>
              submission.passed
          ).length,
        failed_count:
          submissions.filter(
            (submission) =>
              !submission.passed
          ).length,
        average_percentage:
          averagePercentage,
      },
      submissions,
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

// =========================================================
// TEACHER: GET ONE SUBMISSION WITH ANSWERS
// GET /api/teacher/quizzes/:quizId/submissions/:attemptId
// =========================================================

exports.getQuizSubmissionDetails = async (
  req,
  res
) => {
  try {
    const teacherId =
      req.user.user_id;

    const quizId = Number(
      req.params.quizId
    );

    const attemptId = Number(
      req.params.attemptId
    );

    if (
      !Number.isInteger(quizId) ||
      quizId <= 0 ||
      !Number.isInteger(attemptId) ||
      attemptId <= 0
    ) {
      return res.status(400).json({
        message:
          "Invalid quiz or attempt ID.",
      });
    }

    const [attemptRows] =
      await db.query(
        `SELECT
           qa.attempt_id,
           qa.quiz_id,
           qa.student_id,
           qa.status,
           qa.score,
           qa.total_questions,
           qa.exp_earned,
           qa.started_at,
           qa.completed_at,
           qa.submitted_at,
           qa.returned_at,
           qa.teacher_feedback,
           q.title,
           q.passing_percentage,
           u.full_name AS student_name,
           u.student_number
         FROM quiz_attempts qa
         INNER JOIN quizzes q
           ON q.quiz_id = qa.quiz_id
          AND q.created_by = ?
         INNER JOIN users u
           ON u.user_id = qa.student_id
          AND u.role = 'Student'
         WHERE qa.attempt_id = ?
           AND qa.quiz_id = ?
         LIMIT 1`,
        [
          teacherId,
          attemptId,
          quizId,
        ]
      );

    if (attemptRows.length === 0) {
      return res.status(404).json({
        message:
          "Submission not found or does not belong to this teacher.",
      });
    }

    const attempt = attemptRows[0];

    const [answerRows] =
      await db.query(
        `SELECT
           qaa.id AS answer_id,
           qaa.question_id,
           qaa.selected_answer,
           qaa.is_correct,
           qaa.points_awarded,
           qaa.teacher_feedback,
           qq.question_text,
           qq.image_url,
           qq.option_a,
           qq.option_b,
           qq.option_c,
           qq.option_d,
           qq.correct_answer,
           qq.explanation,
           qq.exp_reward
         FROM quiz_attempt_answers qaa
         INNER JOIN quiz_questions qq
           ON qq.question_id =
              qaa.question_id
          AND qq.quiz_id = ?
         WHERE qaa.attempt_id = ?
         ORDER BY qq.question_id ASC`,
        [quizId, attemptId]
      );

    const score =
      Number(attempt.score) || 0;

    const totalQuestions =
      Number(
        attempt.total_questions
      ) || 0;

    const percentage =
      totalQuestions === 0
        ? 0
        : Number(
            (
              (score / totalQuestions) *
              100
            ).toFixed(2)
          );

    return res.status(200).json({
      submission: {
        attempt_id:
          Number(attempt.attempt_id),
        quiz_id:
          Number(attempt.quiz_id),
        assessment_title:
          attempt.title,
        student_id:
          Number(attempt.student_id),
        student_number:
          attempt.student_number,
        student_name:
          attempt.student_name,
        status: attempt.status,
        score,
        total_questions:
          totalQuestions,
        percentage,
        passing_percentage:
          Number(
            attempt.passing_percentage
          ),
        passed:
          percentage >=
          Number(
            attempt.passing_percentage
          ),
        exp_earned:
          Number(attempt.exp_earned) ||
          0,
        started_at:
          attempt.started_at,
        completed_at:
          attempt.completed_at,
        submitted_at:
          attempt.submitted_at,
        returned_at:
          attempt.returned_at,
        teacher_feedback:
          attempt.teacher_feedback,
        answers: answerRows.map(
          (answer) => ({
            answer_id:
              Number(answer.answer_id),
            question_id:
              Number(
                answer.question_id
              ),
            question_text:
              answer.question_text,
            image_url:
              answer.image_url,
            options: {
              A: answer.option_a,
              B: answer.option_b,
              C: answer.option_c,
              D: answer.option_d,
            },
            selected_answer:
              answer.selected_answer,
            correct_answer:
              answer.correct_answer,
            is_correct:
              Boolean(answer.is_correct),
            points_awarded:
              Number(
                answer.points_awarded
              ) || 0,
            available_points:
              Number(answer.exp_reward) ||
              0,
            explanation:
              answer.explanation,
            teacher_feedback:
              answer.teacher_feedback,
          })
        ),
      },
    });
  } catch (error) {
    console.error(
      "Get quiz submission details error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to retrieve submission details.",
      error: error.message,
    });
  }
};

// =========================================================
// TEACHER: REVIEW AND RETURN A SUBMISSION
// PUT /api/teacher/quizzes/:quizId/submissions/:attemptId/review
// =========================================================

exports.reviewQuizSubmission = async (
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

    const attemptId = Number(
      req.params.attemptId
    );

    if (
      !Number.isInteger(quizId) ||
      quizId <= 0 ||
      !Number.isInteger(attemptId) ||
      attemptId <= 0
    ) {
      return res.status(400).json({
        message:
          "Invalid quiz or attempt ID.",
      });
    }

    const overallFeedback =
      req.body.teacher_feedback ===
      undefined
        ? null
        : String(
            req.body.teacher_feedback ||
              ""
          ).trim() || null;

    const answerFeedback =
      Array.isArray(
        req.body.answer_feedback
      )
        ? req.body.answer_feedback
        : [];

    connection =
      await db.getConnection();

    await connection
      .beginTransaction();

    transactionStarted = true;

    const [attemptRows] =
      await connection.query(
          `SELECT
            qa.attempt_id,
            qa.student_id,
            qa.status
         FROM quiz_attempts qa
         INNER JOIN quizzes q
           ON q.quiz_id = qa.quiz_id
          AND q.created_by = ?
         WHERE qa.attempt_id = ?
           AND qa.quiz_id = ?
           AND qa.status IN (
             'submitted',
             'returned'
           )
         LIMIT 1
         FOR UPDATE`,
        [
          teacherId,
          attemptId,
          quizId,
        ]
      );

    if (attemptRows.length === 0) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(404).json({
        message:
          "Submitted attempt not found or does not belong to this teacher.",
      });
    }

    for (const item of answerFeedback) {
      const answerId = Number(
        item.answer_id
      );

      if (
        !Number.isInteger(answerId) ||
        answerId <= 0
      ) {
        await connection.rollback();
        transactionStarted = false;

        return res.status(400).json({
          message:
            "Each answer feedback item requires a valid answer_id.",
        });
      }

      const feedback =
        String(
          item.teacher_feedback || ""
        ).trim() || null;

      await connection.query(
        `UPDATE quiz_attempt_answers
         SET teacher_feedback = ?
         WHERE id = ?
           AND attempt_id = ?`,
        [
          feedback,
          answerId,
          attemptId,
        ]
      );
    }

    const attempt = attemptRows[0];

    if (attempt.status === "submitted") {
      const [[scoreRow]] = await connection.query(
        `SELECT
           COUNT(qq.question_id) AS total_questions,
           SUM(
             CASE
               WHEN qaa.selected_answer = qq.correct_answer THEN 1
               ELSE 0
             END
           ) AS score,
           SUM(
             CASE
               WHEN qaa.selected_answer = qq.correct_answer
                 THEN qq.exp_reward
               ELSE 0
             END
           ) AS exp_earned
         FROM quiz_attempt_answers qaa
         INNER JOIN quiz_questions qq
           ON qq.question_id = qaa.question_id
         WHERE qaa.attempt_id = ?`,
        [attemptId]
      );

      const score = Number(scoreRow.score) || 0;
      const totalQuestions = Number(scoreRow.total_questions) || 0;
      const expEarned = Number(scoreRow.exp_earned) || 0;

      await connection.query(
        `UPDATE quiz_attempts
         SET
           score = ?,
           total_questions = ?,
           exp_earned = ?
         WHERE attempt_id = ?
           AND quiz_id = ?`,
        [score, totalQuestions, expEarned, attemptId, quizId]
      );

      await connection.query(
        `INSERT INTO student_progress (
           student_id,
           current_level,
           total_exp,
           total_quizzes_completed
         )
         VALUES (?, FLOOR(? / 100) + 1, ?, 1)
         ON DUPLICATE KEY UPDATE
           total_exp = total_exp + VALUES(total_exp),
           total_quizzes_completed =
             total_quizzes_completed + 1,
           current_level = FLOOR(
             (total_exp + VALUES(total_exp)) / 100
           ) + 1`,
        [attempt.student_id, expEarned, expEarned]
      );

      await awardBadgesForStudent(connection, attempt.student_id);
    }

    await connection.query(
      `UPDATE quiz_attempts
       SET
         teacher_feedback = ?,
         status = 'returned',
         returned_at = CURRENT_TIMESTAMP
       WHERE attempt_id = ?
         AND quiz_id = ?`,
      [
        overallFeedback,
        attemptId,
        quizId,
      ]
    );

    await connection.commit();
    transactionStarted = false;

    return res.status(200).json({
      message:
        "Assessment feedback returned successfully.",
      attempt_id: attemptId,
      status: "returned",
    });
  } catch (error) {
    if (
      connection &&
      transactionStarted
    ) {
      await connection.rollback();
    }

    console.error(
      "Review quiz submission error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to review submission.",
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
