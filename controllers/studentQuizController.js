const db = require("../config/database");

// ======================================
// STUDENT: GET AVAILABLE QUIZZES
// GET /api/quizzes
// ======================================

exports.getAvailableQuizzes = async (req, res) => {
  try {
    const studentId = req.user.user_id;

    const [studentRows] = await db.query(
      `SELECT
        user_id,
        class_id
       FROM users
       WHERE user_id = ?
         AND role = 'Student'
         AND status = 'Active'
       LIMIT 1`,
      [studentId]
    );

    if (studentRows.length === 0) {
      return res.status(404).json({
        message: "Active student not found.",
      });
    }

    const studentClassId =
      studentRows[0].class_id === null
        ? null
        : Number(studentRows[0].class_id);

    const [quizRows] = await db.query(
  `SELECT
    q.quiz_id,
    q.title,
    q.description,
    q.topic,
    q.difficulty,
    q.class_id,
    q.allow_retake,
    q.time_limit_minutes,
    q.created_at,

    COUNT(qq.question_id) AS total_questions,

    EXISTS (
      SELECT 1
      FROM quiz_attempts qa
      WHERE qa.quiz_id = q.quiz_id
        AND qa.student_id = ?
        AND qa.completed_at IS NOT NULL
    ) AS already_completed

   FROM quizzes q

   LEFT JOIN quiz_questions qq
     ON qq.quiz_id = q.quiz_id

   INNER JOIN users teacher
     ON teacher.user_id = q.created_by
    AND teacher.role = 'Teacher'
    AND teacher.status = 'Active'
    AND EXISTS (
      SELECT 1
      FROM teacher_classes tc
      WHERE tc.teacher_id = teacher.user_id
        AND tc.class_id = ?
    )

   WHERE q.is_active = 1
     AND q.class_id = ?

   GROUP BY
     q.quiz_id,
     q.title,
     q.description,
     q.topic,
     q.difficulty,
     q.class_id,
     q.allow_retake,
     q.time_limit_minutes,
     q.created_at

   HAVING COUNT(qq.question_id) > 0

   ORDER BY q.created_at DESC`,
  [
    studentId,
    studentClassId,
    studentClassId,
  ]
);

    const quizzes = quizRows.map((quiz) => ({
      quiz_id:
        Number(quiz.quiz_id),

      title:
        quiz.title,

      description:
        quiz.description,

      topic:
        quiz.topic,

      difficulty:
        quiz.difficulty,

      class_id:
        quiz.class_id === null
          ? null
          : Number(quiz.class_id),

      allow_retake:
        Boolean(quiz.allow_retake),

      time_limit_minutes:
        quiz.time_limit_minutes === null
          ? null
          : Number(quiz.time_limit_minutes),

      total_questions:
        Number(quiz.total_questions) || 0,

      already_completed:
        Boolean(quiz.already_completed),

      can_take:
        Boolean(quiz.allow_retake) ||
        !Boolean(quiz.already_completed),

      created_at:
        quiz.created_at,
    }));

    return res.status(200).json({
      message:
        "Available quizzes retrieved successfully.",
      total: quizzes.length,
      quizzes,
    });
  } catch (error) {
    console.error(
      "Get available quizzes error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to retrieve available quizzes.",
      error: error.message,
    });
  }
};



// =========================================================
// STUDENT: GET QUIZ QUESTIONS
// GET /api/quizzes/:quizId/questions
// =========================================================

exports.getStudentQuizQuestions = async (req, res) => {
  try {
    const studentId = req.user.user_id;
    const quizId = Number(req.params.quizId);

    if (!Number.isInteger(quizId) || quizId <= 0) {
      return res.status(400).json({
        message: "Invalid quiz ID.",
      });
    }

    const [studentRows] = await db.query(
      `SELECT
        user_id,
        class_id
       FROM users
       WHERE user_id = ?
         AND role = 'Student'
         AND status = 'Active'
       LIMIT 1`,
      [studentId]
    );

    if (studentRows.length === 0) {
      return res.status(404).json({
        message: "Active student not found.",
      });
    }

    const studentClassId =
      studentRows[0].class_id === null
        ? null
        : Number(studentRows[0].class_id);

    const [quizRows] = await db.query(
      `SELECT
        q.quiz_id,
        q.title,
        q.description,
        q.topic,
        q.difficulty,
        q.allow_retake,
        q.time_limit_minutes,
        teacher.full_name AS teacher_name
       FROM quizzes q
       INNER JOIN users teacher
         ON teacher.user_id = q.created_by
        AND teacher.role = 'Teacher'
        AND teacher.status = 'Active'
        AND EXISTS (
          SELECT 1
          FROM teacher_classes tc
          WHERE tc.teacher_id = teacher.user_id
            AND tc.class_id = ?
        )
       WHERE q.quiz_id = ?
         AND q.is_active = 1
         AND q.class_id = ?
       LIMIT 1`,
      [
        studentClassId,
        quizId,
        studentClassId,
      ]
    );

    if (quizRows.length === 0) {
      return res.status(404).json({
        message:
          "Quiz not found or is not assigned by your teacher.",
      });
    }

    const quiz = quizRows[0];

    const [existingAttempts] = await db.query(
      `SELECT
        attempt_id,
        status
       FROM quiz_attempts
       WHERE quiz_id = ?
         AND student_id = ?
       ORDER BY attempt_id DESC
       LIMIT 1`,
      [quizId, studentId]
    );

    if (
      existingAttempts.length > 0 &&
      existingAttempts[0].status === "submitted"
    ) {
      return res.status(409).json({
        message:
          "This quiz has already been submitted and is waiting for teacher review.",
        status: "submitted",
      });
    }

    if (
      existingAttempts.length > 0 &&
      existingAttempts[0].status === "returned" &&
      !Boolean(quiz.allow_retake)
    ) {
      return res.status(409).json({
        message:
          "This quiz has already been returned and retakes are disabled.",
        status: "returned",
      });
    }

    const [questionRows] = await db.query(
      `SELECT
        question_id,
        question_text,
        option_a,
        option_b,
        option_c,
        option_d
       FROM quiz_questions
       WHERE quiz_id = ?
       ORDER BY question_id ASC`,
      [quizId]
    );

    if (questionRows.length === 0) {
      return res.status(404).json({
        message:
          "This quiz has no questions yet.",
      });
    }

    return res.status(200).json({
      message:
        "Quiz questions retrieved successfully.",
      quiz: {
        quiz_id: Number(quiz.quiz_id),
        title: quiz.title,
        description: quiz.description,
        topic: quiz.topic,
        difficulty: quiz.difficulty,
        teacher_name: quiz.teacher_name,
        time_limit_minutes:
          quiz.time_limit_minutes === null
            ? null
            : Number(quiz.time_limit_minutes),
        total_questions: questionRows.length,
      },
      questions: questionRows.map((question) => ({
        question_id: Number(question.question_id),
        question_text: question.question_text,
        option_a: question.option_a,
        option_b: question.option_b,
        option_c: question.option_c,
        option_d: question.option_d,
      })),
    });
  } catch (error) {
    console.error(
      "Get student quiz questions error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to retrieve quiz questions.",
      error: error.message,
    });
  }
};

// =========================================================
// STUDENT: SUBMIT QUIZ
// POST /api/quizzes/:quizId/submit
// =========================================================

exports.submitStudentQuiz = async (req, res) => {
  let connection;
  let transactionStarted = false;

  try {
    const studentId = req.user.user_id;
    const quizId = Number(req.params.quizId);
    const { answers } = req.body;

    if (!Number.isInteger(quizId) || quizId <= 0) {
      return res.status(400).json({
        message: "Invalid quiz ID.",
      });
    }

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        message:
          "Answers are required.",
      });
    }

    connection = await db.getConnection();

    const [studentRows] = await connection.query(
      `SELECT
        user_id,
        class_id
       FROM users
       WHERE user_id = ?
         AND role = 'Student'
         AND status = 'Active'
       LIMIT 1`,
      [studentId]
    );

    if (studentRows.length === 0) {
      return res.status(404).json({
        message: "Active student not found.",
      });
    }

    const studentClassId =
      studentRows[0].class_id === null
        ? null
        : Number(studentRows[0].class_id);

    const [quizRows] = await connection.query(
      `SELECT
        q.quiz_id,
        q.allow_retake
       FROM quizzes q
       INNER JOIN users teacher
         ON teacher.user_id = q.created_by
        AND teacher.role = 'Teacher'
        AND teacher.status = 'Active'
        AND EXISTS (
          SELECT 1
          FROM teacher_classes tc
          WHERE tc.teacher_id = teacher.user_id
            AND tc.class_id = ?
        )
       WHERE q.quiz_id = ?
         AND q.is_active = 1
         AND q.class_id = ?
       LIMIT 1`,
      [
        studentClassId,
        quizId,
        studentClassId,
      ]
    );

    if (quizRows.length === 0) {
      return res.status(404).json({
        message:
          "Quiz not found or is not assigned by your teacher.",
      });
    }

    const [questionRows] = await connection.query(
      `SELECT
        question_id
       FROM quiz_questions
       WHERE quiz_id = ?
       ORDER BY question_id ASC`,
      [quizId]
    );

    if (questionRows.length === 0) {
      return res.status(400).json({
        message:
          "This quiz has no questions.",
      });
    }

    if (answers.length !== questionRows.length) {
      return res.status(400).json({
        message:
          "Please answer every question before submitting.",
      });
    }

    const validQuestionIds = new Set(
      questionRows.map((question) =>
        Number(question.question_id)
      )
    );

    const seenQuestionIds = new Set();

    for (const answer of answers) {
      const questionId = Number(
        answer.question_id
      );

      const selectedAnswer = String(
        answer.selected_answer || ""
      )
        .trim()
        .toUpperCase();

      if (
        !Number.isInteger(questionId) ||
        !validQuestionIds.has(questionId)
      ) {
        return res.status(400).json({
          message:
            "One or more answers contain an invalid question ID.",
        });
      }

      if (seenQuestionIds.has(questionId)) {
        return res.status(400).json({
          message:
            "Duplicate answers are not allowed.",
        });
      }

      if (
        !["A", "B", "C", "D"].includes(
          selectedAnswer
        )
      ) {
        return res.status(400).json({
          message:
            "Selected answers must be A, B, C, or D.",
        });
      }

      seenQuestionIds.add(questionId);
    }

    const [existingAttempts] =
      await connection.query(
        `SELECT
          attempt_id,
          status
         FROM quiz_attempts
         WHERE quiz_id = ?
           AND student_id = ?
         ORDER BY attempt_id DESC
         LIMIT 1`,
        [quizId, studentId]
      );

    if (
      existingAttempts.length > 0 &&
      existingAttempts[0].status === "submitted"
    ) {
      return res.status(409).json({
        message:
          "This quiz has already been submitted.",
      });
    }

    if (
      existingAttempts.length > 0 &&
      existingAttempts[0].status === "returned" &&
      !Boolean(quizRows[0].allow_retake)
    ) {
      return res.status(409).json({
        message:
          "This quiz has already been returned and retakes are disabled.",
      });
    }

    await connection.beginTransaction();
    transactionStarted = true;

    const [attemptResult] =
      await connection.query(
        `INSERT INTO quiz_attempts (
          quiz_id,
          student_id,
          score,
          total_questions,
          status,
          exp_earned,
          started_at,
          completed_at,
          submitted_at
        )
        VALUES (
          ?,
          ?,
          0,
          ?,
          'submitted',
          0,
          NOW(),
          NOW(),
          NOW()
        )`,
        [
          quizId,
          studentId,
          questionRows.length,
        ]
      );

    const attemptId =
      attemptResult.insertId;

    const answerRows = answers.map(
      (answer) => [
        attemptId,
        Number(answer.question_id),
        String(answer.selected_answer)
          .trim()
          .toUpperCase(),
        null,
        null,
        null,
      ]
    );

    await connection.query(
      `INSERT INTO quiz_attempt_answers (
        attempt_id,
        question_id,
        selected_answer,
        is_correct,
        points_awarded,
        teacher_feedback
      )
      VALUES ?`,
      [answerRows]
    );

    await connection.commit();
    transactionStarted = false;

    return res.status(201).json({
      message:
        "Quiz submitted successfully.",
      attempt_id: Number(attemptId),
      status: "submitted",
    });
  } catch (error) {
    if (
      connection &&
      transactionStarted
    ) {
      await connection.rollback();
    }

    console.error(
      "Submit student quiz error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to submit quiz.",
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};