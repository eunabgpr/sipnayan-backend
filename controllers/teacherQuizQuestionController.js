const fs = require("fs");
const path = require("path");

const db = require("../config/database");

const VALID_OPTIONS = [
  "A",
  "B",
  "C",
  "D",
];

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

function cleanOptionalText(value) {
  if (
    value === undefined ||
    value === null
  ) {
    return null;
  }

  const cleaned = String(value).trim();

  return cleaned.length === 0
    ? null
    : cleaned;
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

function buildImageUrl(file) {
  if (!file) {
    return null;
  }

  return `/uploads/quiz-images/${file.filename}`;
}

function deleteImageFile(imageUrl) {
  if (
    !imageUrl ||
    typeof imageUrl !== "string"
  ) {
    return;
  }

  const normalizedUrl =
    imageUrl.replace(/\\/g, "/");

  const expectedPrefix =
    "/uploads/quiz-images/";

  if (
    !normalizedUrl.startsWith(
      expectedPrefix
    )
  ) {
    return;
  }

  const filename = path.basename(
    normalizedUrl
  );

  const imagePath = path.join(
    __dirname,
    "../uploads/quiz-images",
    filename
  );

  fs.unlink(
    imagePath,
    (error) => {
      if (
        error &&
        error.code !== "ENOENT"
      ) {
        console.error(
          "Delete quiz image error:",
          error
        );
      }
    }
  );
}

async function getActiveTeacher(
  teacherId,
  connection = db
) {
  const [rows] =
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

  return rows.length > 0
    ? rows[0]
    : null;
}

async function getOwnedQuiz(
  quizId,
  teacherId,
  connection = db
) {
  const [rows] =
    await connection.query(
      `SELECT
        quiz_id,
        created_by,
        subject,
        topic,
        difficulty
       FROM quizzes
       WHERE quiz_id = ?
         AND created_by = ?
       LIMIT 1`,
      [
        quizId,
        teacherId,
      ]
    );

  return rows.length > 0
    ? rows[0]
    : null;
}

function mapQuestion(row) {
  return {
    question_id:
      Number(row.question_id),

    quiz_id:
      Number(row.quiz_id),

    subject:
      row.subject,

    topic:
      row.topic,

    difficulty:
      row.difficulty,

    question_text:
      row.question_text,

    image_url:
      row.image_url,

    option_a:
      row.option_a,

    option_b:
      row.option_b,

    option_c:
      row.option_c,

    option_d:
      row.option_d,

    correct_answer:
      row.correct_answer,

    hint:
      row.hint,

    explanation:
      row.explanation,

    exp_reward:
      Number(row.exp_reward) || 0,
  };
}

// =========================================================
// GET QUIZ QUESTIONS
// GET /api/teacher/quizzes/:quizId/questions
// =========================================================

exports.getQuizQuestions = async (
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

    const quiz =
      await getOwnedQuiz(
        quizId,
        teacherId
      );

    if (!quiz) {
      return res.status(404).json({
        message:
          "Quiz not found or does not belong to this teacher.",
      });
    }

    const [rows] = await db.query(
      `SELECT
        question_id,
        quiz_id,
        subject,
        topic,
        difficulty,
        question_text,
        image_url,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_answer,
        hint,
        explanation,
        exp_reward
       FROM quiz_questions
       WHERE quiz_id = ?
       ORDER BY question_id ASC`,
      [quizId]
    );

    return res.status(200).json({
      message:
        "Quiz questions retrieved successfully.",

      quiz: {
        quiz_id:
          Number(quiz.quiz_id),

        subject:
          quiz.subject,

        topic:
          quiz.topic,

        difficulty:
          quiz.difficulty,
      },

      total:
        rows.length,

      questions:
        rows.map(mapQuestion),
    });
  } catch (error) {
    console.error(
      "Get quiz questions error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to retrieve quiz questions.",

      error:
        error.message,
    });
  }
};

// =========================================================
// CREATE QUIZ QUESTION
// POST /api/teacher/quizzes/:quizId/questions
// =========================================================

exports.createQuizQuestion = async (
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
      if (req.file) {
        deleteImageFile(
          buildImageUrl(req.file)
        );
      }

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
      if (req.file) {
        deleteImageFile(
          buildImageUrl(req.file)
        );
      }

      return res.status(404).json({
        message:
          "Active teacher not found.",
      });
    }

    const quiz =
      await getOwnedQuiz(
        quizId,
        teacherId
      );

    if (!quiz) {
      if (req.file) {
        deleteImageFile(
          buildImageUrl(req.file)
        );
      }

      return res.status(404).json({
        message:
          "Quiz not found or does not belong to this teacher.",
      });
    }

    const {
      subject,
      topic,
      difficulty,
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_answer,
      hint,
      explanation,
      exp_reward = 1,
    } = req.body;

    const finalSubject =
      subject !== undefined &&
      subject !== null &&
      String(subject).trim() !== ""
        ? String(subject).trim()
        : quiz.subject;

    const finalTopic =
      topic !== undefined &&
      topic !== null &&
      String(topic).trim() !== ""
        ? String(topic).trim()
        : quiz.topic;

    const finalDifficulty =
      difficulty !== undefined &&
      difficulty !== null &&
      String(difficulty).trim() !== ""
        ? String(difficulty).trim()
        : quiz.difficulty;

    const questionText =
      String(
        question_text || ""
      ).trim();

    const optionA =
      String(option_a || "").trim();

    const optionB =
      String(option_b || "").trim();

    const optionC =
      String(option_c || "").trim();

    const optionD =
      String(option_d || "").trim();

    const correctAnswer =
      String(
        correct_answer || ""
      )
        .trim()
        .toUpperCase();

    const expReward =
      Number(exp_reward);

    const imageUrl =
      buildImageUrl(req.file);

    if (
      !VALID_SUBJECTS.includes(
        finalSubject
      )
    ) {
      deleteImageFile(imageUrl);

      return res.status(400).json({
        message:
          "Invalid subject.",
      });
    }

    if (
      !isValidSubjectTopic(
        finalSubject,
        finalTopic
      )
    ) {
      deleteImageFile(imageUrl);

      return res.status(400).json({
        message:
          "The selected topic does not belong to the selected subject.",
      });
    }

    if (
      !VALID_DIFFICULTIES.includes(
        finalDifficulty
      )
    ) {
      deleteImageFile(imageUrl);

      return res.status(400).json({
        message:
          "Invalid difficulty.",
      });
    }

    if (
      !questionText ||
      !optionA ||
      !optionB ||
      !optionC ||
      !optionD
    ) {
      deleteImageFile(imageUrl);

      return res.status(400).json({
        message:
          "Question text and all four options are required.",
      });
    }

    if (
      !VALID_OPTIONS.includes(
        correctAnswer
      )
    ) {
      deleteImageFile(imageUrl);

      return res.status(400).json({
        message:
          "Correct answer must be A, B, C, or D.",
      });
    }

    if (
      !Number.isInteger(
        expReward
      ) ||
      expReward < 0 ||
      expReward > 100
    ) {
      deleteImageFile(imageUrl);

      return res.status(400).json({
        message:
          "XP reward must be an integer from 0 to 100.",
      });
    }

    const [result] = await db.query(
      `INSERT INTO quiz_questions (
        quiz_id,
        subject,
        topic,
        difficulty,
        question_text,
        image_url,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_answer,
        hint,
        explanation,
        exp_reward
      )
      VALUES (
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?
      )`,
      [
        quizId,
        finalSubject,
        finalTopic,
        finalDifficulty,
        questionText,
        imageUrl,
        optionA,
        optionB,
        optionC,
        optionD,
        correctAnswer,
        cleanOptionalText(hint),
        cleanOptionalText(
          explanation
        ),
        expReward,
      ]
    );

    const [rows] = await db.query(
      `SELECT
        question_id,
        quiz_id,
        subject,
        topic,
        difficulty,
        question_text,
        image_url,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_answer,
        hint,
        explanation,
        exp_reward
       FROM quiz_questions
       WHERE question_id = ?
       LIMIT 1`,
      [result.insertId]
    );

    return res.status(201).json({
      message:
        "Quiz question created successfully.",

      question:
        mapQuestion(rows[0]),
    });
  } catch (error) {
    if (req.file) {
      deleteImageFile(
        buildImageUrl(req.file)
      );
    }

    console.error(
      "Create quiz question error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to create quiz question.",

      error:
        error.message,
    });
  }
};

// =========================================================
// UPDATE QUIZ QUESTION
// PUT /api/teacher/quizzes/:quizId/questions/:questionId
// =========================================================

exports.updateQuizQuestion = async (
  req,
  res
) => {
  try {
    const teacherId =
      req.user.user_id;

    const quizId = Number(
      req.params.quizId
    );

    const questionId = Number(
      req.params.questionId
    );

    const uploadedImageUrl =
      buildImageUrl(req.file);

    if (
      !Number.isInteger(quizId) ||
      quizId <= 0 ||
      !Number.isInteger(
        questionId
      ) ||
      questionId <= 0
    ) {
      deleteImageFile(
        uploadedImageUrl
      );

      return res.status(400).json({
        message:
          "Invalid quiz ID or question ID.",
      });
    }

    const teacher =
      await getActiveTeacher(
        teacherId
      );

    if (!teacher) {
      deleteImageFile(
        uploadedImageUrl
      );

      return res.status(404).json({
        message:
          "Active teacher not found.",
      });
    }

    const quiz =
      await getOwnedQuiz(
        quizId,
        teacherId
      );

    if (!quiz) {
      deleteImageFile(
        uploadedImageUrl
      );

      return res.status(404).json({
        message:
          "Quiz not found or does not belong to this teacher.",
      });
    }

    const [existingRows] =
      await db.query(
        `SELECT *
         FROM quiz_questions
         WHERE question_id = ?
           AND quiz_id = ?
         LIMIT 1`,
        [
          questionId,
          quizId,
        ]
      );

    if (
      existingRows.length === 0
    ) {
      deleteImageFile(
        uploadedImageUrl
      );

      return res.status(404).json({
        message:
          "Quiz question not found.",
      });
    }

    const existing =
      existingRows[0];

    const nextSubject =
      req.body.subject !== undefined
        ? String(
            req.body.subject
          ).trim()
        : existing.subject;

    const nextTopic =
      req.body.topic !== undefined
        ? String(
            req.body.topic
          ).trim()
        : existing.topic;

    const nextDifficulty =
      req.body.difficulty !==
      undefined
        ? String(
            req.body.difficulty
          ).trim()
        : existing.difficulty;

    const nextQuestionText =
      req.body.question_text !==
      undefined
        ? String(
            req.body.question_text
          ).trim()
        : existing.question_text;

    const nextOptionA =
      req.body.option_a !==
      undefined
        ? String(
            req.body.option_a
          ).trim()
        : existing.option_a;

    const nextOptionB =
      req.body.option_b !==
      undefined
        ? String(
            req.body.option_b
          ).trim()
        : existing.option_b;

    const nextOptionC =
      req.body.option_c !==
      undefined
        ? String(
            req.body.option_c
          ).trim()
        : existing.option_c;

    const nextOptionD =
      req.body.option_d !==
      undefined
        ? String(
            req.body.option_d
          ).trim()
        : existing.option_d;

    const nextCorrectAnswer =
      req.body.correct_answer !==
      undefined
        ? String(
            req.body.correct_answer
          )
            .trim()
            .toUpperCase()
        : existing.correct_answer;

    const nextHint =
      req.body.hint !== undefined
        ? cleanOptionalText(
            req.body.hint
          )
        : existing.hint;

    const nextExplanation =
      req.body.explanation !==
      undefined
        ? cleanOptionalText(
            req.body.explanation
          )
        : existing.explanation;

    const nextExpReward =
      req.body.exp_reward !==
      undefined
        ? Number(
            req.body.exp_reward
          )
        : Number(
            existing.exp_reward
          );

    const removeImage =
      toBoolean(
        req.body.remove_image,
        false
      );

    let nextImageUrl =
      existing.image_url;

    if (uploadedImageUrl) {
      nextImageUrl =
        uploadedImageUrl;
    } else if (removeImage) {
      nextImageUrl = null;
    }

    if (
      !VALID_SUBJECTS.includes(
        nextSubject
      )
    ) {
      deleteImageFile(
        uploadedImageUrl
      );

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
      deleteImageFile(
        uploadedImageUrl
      );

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
      deleteImageFile(
        uploadedImageUrl
      );

      return res.status(400).json({
        message:
          "Invalid difficulty.",
      });
    }

    if (
      !nextQuestionText ||
      !nextOptionA ||
      !nextOptionB ||
      !nextOptionC ||
      !nextOptionD
    ) {
      deleteImageFile(
        uploadedImageUrl
      );

      return res.status(400).json({
        message:
          "Question text and all four options are required.",
      });
    }

    if (
      !VALID_OPTIONS.includes(
        nextCorrectAnswer
      )
    ) {
      deleteImageFile(
        uploadedImageUrl
      );

      return res.status(400).json({
        message:
          "Correct answer must be A, B, C, or D.",
      });
    }

    if (
      !Number.isInteger(
        nextExpReward
      ) ||
      nextExpReward < 0 ||
      nextExpReward > 100
    ) {
      deleteImageFile(
        uploadedImageUrl
      );

      return res.status(400).json({
        message:
          "XP reward must be an integer from 0 to 100.",
      });
    }

    await db.query(
      `UPDATE quiz_questions
       SET
         subject = ?,
         topic = ?,
         difficulty = ?,
         question_text = ?,
         image_url = ?,
         option_a = ?,
         option_b = ?,
         option_c = ?,
         option_d = ?,
         correct_answer = ?,
         hint = ?,
         explanation = ?,
         exp_reward = ?
       WHERE question_id = ?
         AND quiz_id = ?`,
      [
        nextSubject,
        nextTopic,
        nextDifficulty,
        nextQuestionText,
        nextImageUrl,
        nextOptionA,
        nextOptionB,
        nextOptionC,
        nextOptionD,
        nextCorrectAnswer,
        nextHint,
        nextExplanation,
        nextExpReward,
        questionId,
        quizId,
      ]
    );

    if (
      uploadedImageUrl &&
      existing.image_url &&
      existing.image_url !==
        uploadedImageUrl
    ) {
      deleteImageFile(
        existing.image_url
      );
    }

    if (
      removeImage &&
      !uploadedImageUrl &&
      existing.image_url
    ) {
      deleteImageFile(
        existing.image_url
      );
    }

    const [updatedRows] =
      await db.query(
        `SELECT
          question_id,
          quiz_id,
          subject,
          topic,
          difficulty,
          question_text,
          image_url,
          option_a,
          option_b,
          option_c,
          option_d,
          correct_answer,
          hint,
          explanation,
          exp_reward
         FROM quiz_questions
         WHERE question_id = ?
         LIMIT 1`,
        [questionId]
      );

    return res.status(200).json({
      message:
        "Quiz question updated successfully.",

      question:
        mapQuestion(
          updatedRows[0]
        ),
    });
  } catch (error) {
    if (req.file) {
      deleteImageFile(
        buildImageUrl(req.file)
      );
    }

    console.error(
      "Update quiz question error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to update quiz question.",

      error:
        error.message,
    });
  }
};

// =========================================================
// DELETE QUIZ QUESTION
// DELETE /api/teacher/quizzes/:quizId/questions/:questionId
// =========================================================

exports.deleteQuizQuestion = async (
  req,
  res
) => {
  try {
    const teacherId =
      req.user.user_id;

    const quizId = Number(
      req.params.quizId
    );

    const questionId = Number(
      req.params.questionId
    );

    if (
      !Number.isInteger(quizId) ||
      quizId <= 0 ||
      !Number.isInteger(
        questionId
      ) ||
      questionId <= 0
    ) {
      return res.status(400).json({
        message:
          "Invalid quiz ID or question ID.",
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

    const quiz =
      await getOwnedQuiz(
        quizId,
        teacherId
      );

    if (!quiz) {
      return res.status(404).json({
        message:
          "Quiz not found or does not belong to this teacher.",
      });
    }

    const [existingRows] =
      await db.query(
        `SELECT
          question_id,
          image_url
         FROM quiz_questions
         WHERE question_id = ?
           AND quiz_id = ?
         LIMIT 1`,
        [
          questionId,
          quizId,
        ]
      );

    if (
      existingRows.length === 0
    ) {
      return res.status(404).json({
        message:
          "Quiz question not found.",
      });
    }

    const existingQuestion =
      existingRows[0];

    const [result] = await db.query(
      `DELETE FROM quiz_questions
       WHERE question_id = ?
         AND quiz_id = ?`,
      [
        questionId,
        quizId,
      ]
    );

    if (
      result.affectedRows === 0
    ) {
      return res.status(404).json({
        message:
          "Quiz question not found.",
      });
    }

    deleteImageFile(
      existingQuestion.image_url
    );

    return res.status(200).json({
      message:
        "Quiz question deleted successfully.",

      quiz_id:
        quizId,

      question_id:
        questionId,
    });
  } catch (error) {
    console.error(
      "Delete quiz question error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to delete quiz question.",

      error:
        error.message,
    });
  }
};