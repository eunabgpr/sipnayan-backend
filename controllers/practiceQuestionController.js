const db = require("../config/database");

const VALID_SUBJECT_TOPICS = {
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

const VALID_DIFFICULTIES = [
  "Easy",
  "Medium",
  "Hard",
];

const VALID_OPTIONS = ["A", "B", "C", "D"];

// =========================================================
// TEACHER: GET PRACTICE QUESTIONS
// =========================================================

exports.getQuestions = async (req, res) => {
  try {
    const teacherId = req.user.user_id;

    const { class_id, topic, difficulty, is_active } = req.query;

    let sql = `
      SELECT
        question_id,
        teacher_id,
        class_id,
        subject,
        topic,
        difficulty,
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option,
        hint,
        explanation,
        xp,
        is_active,
        created_at,
        updated_at
      FROM practice_questions
      WHERE teacher_id = ?
    `;

    const values = [teacherId];

    if (class_id) {
      sql += " AND class_id = ?";
      values.push(class_id);
    }

    if (topic) {
      sql += " AND topic = ?";
      values.push(topic);
    }

    if (difficulty) {
      sql += " AND difficulty = ?";
      values.push(difficulty);
    }

    if (is_active !== undefined) {
      sql += " AND is_active = ?";
      values.push(
        is_active === "true" || is_active === "1" ? 1 : 0
      );
    }

    sql += " ORDER BY question_id DESC";

    const [questions] = await db.query(sql, values);

    return res.status(200).json({
      message: "Practice questions retrieved successfully.",
      total: questions.length,
      questions,
    });
  } catch (error) {
    console.error("Get practice questions error:", error);

    return res.status(500).json({
      message: "Failed to retrieve practice questions.",
      error: error.message,
    });
  }
};

// =========================================================
// TEACHER: CREATE PRACTICE QUESTION
// =========================================================

exports.createQuestion = async (req, res) => {
  try {
    const teacherId = req.user.user_id;

    const {
      class_id,
      subject,
      topic,
      difficulty,
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option,
      hint,
      explanation,
      xp = 10,
    } = req.body;

    if (
      !subject ||
      !topic ||
      !difficulty ||
      !question_text ||
      !option_a ||
      !option_b ||
      !option_c ||
      !option_d ||
      !correct_option
    ) {
      return res.status(400).json({
        message: "All required question fields must be provided.",
      });
    }

    if (!VALID_SUBJECT_TOPICS[subject]?.includes(topic)) {
      return res.status(400).json({
        message: "Invalid topic for the selected subject.",
      });
    }

    if (!VALID_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({
        message: "Invalid difficulty.",
      });
    }

    const normalizedCorrectOption = String(
      correct_option
    ).toUpperCase();

    if (!VALID_OPTIONS.includes(normalizedCorrectOption)) {
      return res.status(400).json({
        message: "Correct option must be A, B, C, or D.",
      });
    }

    const parsedXp = Number(xp);

    if (!Number.isInteger(parsedXp) || parsedXp < 0) {
      return res.status(400).json({
        message: "XP must be a non-negative integer.",
      });
    }

    if (class_id) {
      const [classes] = await db.query(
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
        [teacherId, class_id, teacherId]
      );

      if (classes.length === 0) {
        return res.status(403).json({
          message:
            "Class not found or you do not have permission to use it.",
        });
      }
    }

    const [result] = await db.query(
      `INSERT INTO practice_questions (
        teacher_id,
        class_id,
        subject,
        topic,
        difficulty,
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option,
        hint,
        explanation,
        xp,
        is_active
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [
        teacherId,
        class_id || null,
        subject.trim(),
        topic,
        difficulty,
        question_text.trim(),
        option_a.trim(),
        option_b.trim(),
        option_c.trim(),
        option_d.trim(),
        normalizedCorrectOption,
        hint?.trim() || null,
        explanation?.trim() || null,
        parsedXp,
      ]
    );

    return res.status(201).json({
      message: "Practice question created successfully.",
      question_id: result.insertId,
    });
  } catch (error) {
    console.error("Create practice question error:", error);

    return res.status(500).json({
      message: "Failed to create practice question.",
      error: error.message,
    });
  }
};

// =========================================================
// TEACHER: UPDATE PRACTICE QUESTION
// =========================================================

exports.updateQuestion = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const questionId = Number(req.params.id);

    if (!Number.isInteger(questionId) || questionId <= 0) {
      return res.status(400).json({
        message: "Invalid question ID.",
      });
    }

    const {
      class_id,
      subject,
      topic,
      difficulty,
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option,
      hint,
      explanation,
      xp,
      is_active,
    } = req.body;

    if (
      !subject ||
      !topic ||
      !difficulty ||
      !question_text ||
      !option_a ||
      !option_b ||
      !option_c ||
      !option_d ||
      !correct_option
    ) {
      return res.status(400).json({
        message: "All required question fields must be provided.",
      });
    }

    if (!VALID_SUBJECT_TOPICS[subject]?.includes(topic)) {
      return res.status(400).json({
        message: "Invalid topic for the selected subject.",
      });
    }

    if (!VALID_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({
        message: "Invalid difficulty.",
      });
    }

    const normalizedCorrectOption = String(
      correct_option
    ).toUpperCase();

    if (!VALID_OPTIONS.includes(normalizedCorrectOption)) {
      return res.status(400).json({
        message: "Correct option must be A, B, C, or D.",
      });
    }

    const parsedXp = Number(xp);

    if (!Number.isInteger(parsedXp) || parsedXp < 0) {
      return res.status(400).json({
        message: "XP must be a non-negative integer.",
      });
    }

    if (class_id) {
      const [classes] = await db.query(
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
        [teacherId, class_id, teacherId]
      );

      if (classes.length === 0) {
        return res.status(403).json({
          message:
            "Class not found or you do not have permission to use it.",
        });
      }
    }

    const activeValue =
      is_active === false ||
      is_active === 0 ||
      is_active === "0"
        ? 0
        : 1;

    const [result] = await db.query(
      `UPDATE practice_questions
       SET
         class_id = ?,
         subject = ?,
         topic = ?,
         difficulty = ?,
         question_text = ?,
         option_a = ?,
         option_b = ?,
         option_c = ?,
         option_d = ?,
         correct_option = ?,
         hint = ?,
         explanation = ?,
         xp = ?,
         is_active = ?
       WHERE question_id = ?
         AND teacher_id = ?`,
      [
        class_id || null,
        subject.trim(),
        topic,
        difficulty,
        question_text.trim(),
        option_a.trim(),
        option_b.trim(),
        option_c.trim(),
        option_d.trim(),
        normalizedCorrectOption,
        hint?.trim() || null,
        explanation?.trim() || null,
        parsedXp,
        activeValue,
        questionId,
        teacherId,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message:
          "Question not found or you do not have permission to update it.",
      });
    }

    return res.status(200).json({
      message: "Practice question updated successfully.",
    });
  } catch (error) {
    console.error("Update practice question error:", error);

    return res.status(500).json({
      message: "Failed to update practice question.",
      error: error.message,
    });
  }
};

// =========================================================
// TEACHER: DEACTIVATE PRACTICE QUESTION
// =========================================================

exports.deleteQuestion = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const questionId = Number(req.params.id);

    if (!Number.isInteger(questionId) || questionId <= 0) {
      return res.status(400).json({
        message: "Invalid question ID.",
      });
    }

    const [result] = await db.query(
      `UPDATE practice_questions
       SET is_active = FALSE
       WHERE question_id = ?
         AND teacher_id = ?
         AND is_active = TRUE`,
      [questionId, teacherId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message:
          "Active question not found or you do not have permission to deactivate it.",
      });
    }

    return res.status(200).json({
      message: "Practice question deactivated successfully.",
    });
  } catch (error) {
    console.error("Deactivate practice question error:", error);

    return res.status(500).json({
      message: "Failed to deactivate practice question.",
      error: error.message,
    });
  }
};
