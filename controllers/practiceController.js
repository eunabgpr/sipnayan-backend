const db = require("../config/database");

const generateBasicOperations = require(
  "../generators/arithmetic/basicOperationsGenerator"
);

const generateRatios = require(
  "../generators/arithmetic/ratiosGenerator"
);

const generateFractions = require(
  "../generators/arithmetic/fractionsGenerator"
);

const generateDecimals = require(
  "../generators/arithmetic/decimalGenerator"
);

const generateTrapezoidsKites = require(
  "../generators/geometry/trapezoidsKitesGenerator"
);

const generateTriangleCongruence = require(
  "../generators/geometry/triangleCongruenceGenerator"
);

const generateQuadraticFunctions = require(
  "../generators/algebra/quadraticFunctionsGenerator"
);

const generateSolvingQuadraticEquations = require(
  "../generators/algebra/solvingQuadraticEquationsGenerator"
);

const generateMoneyFinance = require(
  "../generators/mathLiteracy/moneyFinanceGenerator"
);

const generateGraphsCharts = require(
  "../generators/mathLiteracy/graphsChartsGenerator"
);

const generateMeasurement = require(
  "../generators/mathLiteracy/measurementGenerator"
);

const generateDataInterpretation = require(
  "../generators/mathLiteracy/dataInterpretationGenerator"
);

const generateTimeSchedules = require(
  "../generators/mathLiteracy/timeSchedulesGenerator"
);




const generatePercentages = require(
  "../generators/arithmetic/percentagesGenerator"
);
const VALID_TOPICS = [
  "Basic Operations",
  "Fractions",
  "Decimals",
  "Ratios",
  "Percentages",
  "Properties of Trapezoids and Kites",
  "Triangle Congruence, CPCTC, and Two-Column Proofs",
  "Quadratic Functions â€” Modeling, Graphing, and Transformations",
  "Solving Quadratic Equations",
  "Money & Finance",
  "Graphs & Charts",
  "Measurement",
  "Data Interpretation",
  "Time & Schedules",
];

const VALID_DIFFICULTIES = [
  "Easy",
  "Medium",
  "Hard",
];

const VALID_OPTIONS = ["A", "B", "C", "D"];

exports.generatePractice = async (req, res) => {
  let connection;
  let transactionStarted = false;

  try {
    const studentId = req.user.user_id;
    const { subject, topic, difficulty } = req.body;

    if (!subject || !topic || !difficulty) {
      return res.status(400).json({
        message:
          "Subject, topic, and difficulty are required.",
      });
    }

  const supportedSubjects = [
  "Arithmetic",
  "Geometry",
  "Algebra",
  "Math Literacy",
];

if (
  !supportedSubjects.includes(
    subject
  )
) {
  return res.status(400).json({
    message:
      "Unsupported subject.",
  });
}

   const supportedTopics = [
  // Arithmetic
  "Basic Operations",
  "Fractions",
  "Decimals",
  "Ratios",
  "Percentages",

  // Geometry
  "Properties of Trapezoids and Kites",
  "Triangle Congruence, CPCTC, and Two-Column Proofs",

  // Algebra
  "Quadratic Functions â€” Modeling, Graphing, and Transformations",
  "Solving Quadratic Equations",

  // Math Literacy
  "Money & Finance",
  "Graphs & Charts",
  "Measurement",
  "Data Interpretation",
  "Time & Schedules",
];

if (!supportedTopics.includes(topic)) {
  return res.status(400).json({
    message:
      "Unsupported topic.",
  });
}

    if (!VALID_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({
        message: "Invalid difficulty.",
      });
    }

    connection = await db.getConnection();

    const [students] = await connection.query(
      `SELECT user_id
       FROM users
       WHERE user_id = ?
         AND role = 'Student'
         AND status = 'Active'
       LIMIT 1`,
      [studentId]
    );

    if (students.length === 0) {
      return res.status(404).json({
        message: "Active student not found.",
      });
    }

let questions;

if (
  subject === "Arithmetic"
) {
  const supportedTopics = [
    "Basic Operations",
    "Fractions",
    "Decimals",
    "Ratios",
    "Percentages",
  ];

  if (
    !supportedTopics.includes(
      topic
    )
  ) {
    return res.status(400).json({
      message:
        "Unsupported Arithmetic topic.",
    });
  }

  switch (topic) {
    case "Basic Operations":
      questions =
        generateBasicOperations(
          difficulty
        );
      break;

    case "Fractions":
      questions =
        generateFractions(
          difficulty
        );
      break;

    case "Decimals":
      questions =
        generateDecimals(
          difficulty
        );
      break;

    case "Ratios":
      questions =
        generateRatios(
          difficulty
        );
      break;

    case "Percentages":
      questions =
        generatePercentages(
          difficulty
        );
      break;
  }
}

if (subject === "Geometry") {
  const supportedTopics = [
    "Properties of Trapezoids and Kites",
    "Triangle Congruence, CPCTC, and Two-Column Proofs",
  ];

  if (
    !supportedTopics.includes(
      topic
    )
  ) {
    return res.status(400).json({
      message:
        "Unsupported Geometry topic.",
    });
  }

  switch (topic) {
    case "Properties of Trapezoids and Kites":
      questions =
        generateTrapezoidsKites(
          difficulty
        );
      break;

    case "Triangle Congruence, CPCTC, and Two-Column Proofs":
      questions =
        generateTriangleCongruence(
          difficulty
        );
      break;
  }
}

if (subject === "Algebra") {
  const supportedTopics = [
    "Quadratic Functions â€” Modeling, Graphing, and Transformations",
    "Solving Quadratic Equations",
  ];

  if (!supportedTopics.includes(topic)) {
    return res.status(400).json({
      message: "Unsupported Algebra topic.",
    });
  }

  switch (topic) {
    case "Quadratic Functions â€” Modeling, Graphing, and Transformations":
      questions =
        generateQuadraticFunctions(
          difficulty
        );
      break;

    case "Solving Quadratic Equations":
      questions =
        generateSolvingQuadraticEquations(
          difficulty
        );
      break;
  }
}

if (subject === "Math Literacy") {
  const supportedTopics = [
    "Money & Finance",
    "Graphs & Charts",
    "Measurement",
    "Data Interpretation",
    "Time & Schedules",
  ];

  if (!supportedTopics.includes(topic)) {
    return res.status(400).json({
      message:
        "Unsupported Math Literacy topic.",
    });
  }

  switch (topic) {
    case "Money & Finance":
      questions =
        generateMoneyFinance(
          difficulty
        );
      break;

    case "Graphs & Charts":
      questions =
        generateGraphsCharts(
          difficulty
        );
      break;

    case "Measurement":
      questions =
        generateMeasurement(
          difficulty
        );
      break;

    case "Data Interpretation":
      questions =
        generateDataInterpretation(
          difficulty
        );
      break;

    case "Time & Schedules":
      questions =
        generateTimeSchedules(
          difficulty
        );
      break;
  }
}

if (
  !Array.isArray(questions) ||
  questions.length === 0
) {
  return res.status(400).json({
    message:
      "No questions were generated for the selected subject and topic.",
  });
}

    await connection.beginTransaction();
    transactionStarted = true;

    const [sessionResult] = await connection.query(
      `INSERT INTO practice_sessions (
        student_id,
        subject,
        topic,
        difficulty,
        total_questions,
        score,
        xp_earned,
        status
      )
      VALUES (?, ?, ?, ?, ?, 0, 0, 'in_progress')`,
      [
        studentId,
        subject,
        topic,
        difficulty,
        questions.length,
      ]
    );

    const sessionId = sessionResult.insertId;

  const questionRows = questions.map(
  (question) => [
    sessionId,
    question.questionText,
    question.optionA,
    question.optionB,
    question.optionC,
    question.optionD,
    question.correctOption,
    question.hint || null,
    question.explanation ||
      `The correct answer is option ${question.correctOption}.`,
    question.diagramType || null,
    question.diagramLabels
      ? JSON.stringify(
          question.diagramLabels
        )
      : null,
    question.signature,
  ]
);

  await connection.query(
  `INSERT INTO practice_session_questions (
    session_id,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    correct_option,
    hint,
    explanation,
    diagram_type,
    diagram_labels,
    question_signature
  )
  VALUES ?`,
  [questionRows]
);

 const [savedQuestions] =
  await connection.query(
    `SELECT
      id,
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option,
      hint,
      explanation,
      diagram_type,
      diagram_labels
     FROM practice_session_questions
     WHERE session_id = ?
     ORDER BY id ASC`,
    [sessionId]
  );

    await connection.commit();
    transactionStarted = false;

    return res.status(201).json({
      message:
        "Practice session generated successfully.",
      session_id: sessionId,
      subject,
      topic,
      difficulty,
      total_questions: questions.length,
      maximum_xp: questions.length,
    questions: savedQuestions.map(
  (question) => ({
    question_id:
      Number(question.id),

    question_text:
      question.question_text,

    option_a:
      question.option_a,

    option_b:
      question.option_b,

    option_c:
      question.option_c,

    option_d:
      question.option_d,

    correct_option:
      question.correct_option,

    hint:
      question.hint,

    explanation:
      question.explanation,

    diagram_type:
      question.diagram_type,

    diagram_labels:
      question.diagram_labels,
  })
),
    });
  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
    }

    console.error(
      "Generate practice error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to generate practice session.",
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =========================================================
// STUDENT: GET AVAILABLE PRACTICE QUESTIONS
// =========================================================

exports.getStudentQuestions = async (req, res) => {
  try {
    const studentId = req.user.user_id;

    const {
      topic,
      difficulty,
      subject,
      limit = 10,
    } = req.query;

    if (topic && !VALID_TOPICS.includes(topic)) {
      return res.status(400).json({
        message: "Invalid topic.",
      });
    }

    if (
      difficulty &&
      !VALID_DIFFICULTIES.includes(difficulty)
    ) {
      return res.status(400).json({
        message: "Invalid difficulty.",
      });
    }

    const parsedLimit = Math.min(
      Math.max(Number.parseInt(limit, 10) || 10, 1),
      50
    );

    const [students] = await db.query(
      `SELECT user_id, class_id
       FROM users
       WHERE user_id = ?
         AND role = 'Student'
         AND status = 'Active'`,
      [studentId]
    );

    if (students.length === 0) {
      return res.status(404).json({
        message: "Active student not found.",
      });
    }

    const studentClassId = students[0].class_id;

    let sql = `
      SELECT
        question_id,
        subject,
        topic,
        difficulty,
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        hint,
        xp
      FROM practice_questions
      WHERE is_active = TRUE
        AND (
          class_id IS NULL
          OR class_id = ?
        )
    `;

    const values = [studentClassId];

    if (subject) {
      sql += " AND subject = ?";
      values.push(subject);
    }

    if (topic) {
      sql += " AND topic = ?";
      values.push(topic);
    }

    if (difficulty) {
      sql += " AND difficulty = ?";
      values.push(difficulty);
    }

    sql += ` ORDER BY RAND() LIMIT ${parsedLimit}`;

    const [questions] = await db.query(sql, values);

    return res.status(200).json({
      message: "Practice questions retrieved successfully.",
      total: questions.length,
      questions,
    });
  } catch (error) {
    console.error("Get student questions error:", error);

    return res.status(500).json({
      message: "Failed to retrieve practice questions.",
      error: error.message,
    });
  }
};

// =========================================================
// STUDENT: SUBMIT GENERATED PRACTICE SESSION
// =========================================================

exports.submitPractice = async (req, res) => {
  let connection;
  let transactionStarted = false;

  try {
    const studentId = req.user.user_id;
    const { session_id, answers } = req.body;

    const sessionId = Number(session_id);

    if (
      !Number.isInteger(sessionId) ||
      sessionId <= 0
    ) {
      return res.status(400).json({
        message: "A valid session_id is required.",
      });
    }

    if (
      !Array.isArray(answers) ||
      answers.length === 0
    ) {
      return res.status(400).json({
        message: "At least one answer is required.",
      });
    }

    const normalizedAnswers = answers.map(
      (answer) => ({
        question_id: Number(answer.question_id),
        selected_option: String(
          answer.selected_option || ""
        )
          .trim()
          .toUpperCase(),
      })
    );

    for (const answer of normalizedAnswers) {
      if (
        !Number.isInteger(answer.question_id) ||
        answer.question_id <= 0 ||
        !VALID_OPTIONS.includes(
          answer.selected_option
        )
      ) {
        return res.status(400).json({
          message:
            "Each answer must have a valid question_id and selected_option.",
        });
      }
    }

    const questionIds = normalizedAnswers.map(
      (answer) => answer.question_id
    );

    const uniqueQuestionIds = new Set(questionIds);

    if (uniqueQuestionIds.size !== questionIds.length) {
      return res.status(400).json({
        message:
          "The same question cannot be submitted more than once.",
      });
    }

    connection = await db.getConnection();

    await connection.beginTransaction();
    transactionStarted = true;

    // Lock the session while it is being submitted.
    const [sessions] = await connection.query(
      `SELECT
        id,
        student_id,
        subject,
        topic,
        difficulty,
        total_questions,
        score,
        xp_earned,
        status
       FROM practice_sessions
       WHERE id = ?
         AND student_id = ?
       LIMIT 1
       FOR UPDATE`,
      [sessionId, studentId]
    );

    if (sessions.length === 0) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(404).json({
        message:
          "Practice session was not found or does not belong to this student.",
      });
    }

    const session = sessions[0];

    if (session.status === "completed") {
      await connection.rollback();
      transactionStarted = false;

      return res.status(409).json({
        message:
          "This practice session has already been submitted.",
        session_id: sessionId,
        score: Number(session.score) || 0,
        total_questions:
          Number(session.total_questions) || 0,
        xp_earned:
          Number(session.xp_earned) || 0,
      });
    }

    if (session.status !== "in_progress") {
      await connection.rollback();
      transactionStarted = false;

      return res.status(400).json({
        message:
          "This practice session can no longer be submitted.",
      });
    }

    // Retrieve every generated question for this session.
    const [sessionQuestions] =
      await connection.query(
        `SELECT
          id,
          correct_option,
          student_answer,
          is_correct
         FROM practice_session_questions
         WHERE session_id = ?
         ORDER BY id ASC
         FOR UPDATE`,
        [sessionId]
      );

    if (sessionQuestions.length === 0) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(400).json({
        message:
          "This practice session has no questions.",
      });
    }

    const totalQuestions =
      sessionQuestions.length;

    // Require an answer for every generated question.
    if (
      normalizedAnswers.length !== totalQuestions
    ) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(400).json({
        message:
          `You must answer all ${totalQuestions} questions before submitting.`,
      });
    }

    const questionMap = new Map();

    for (const question of sessionQuestions) {
      questionMap.set(
        Number(question.id),
        question
      );
    }

    // Make sure every submitted question belongs
    // to this exact practice session.
    for (const answer of normalizedAnswers) {
      if (!questionMap.has(answer.question_id)) {
        await connection.rollback();
        transactionStarted = false;

        return res.status(400).json({
          message:
            "One or more submitted questions do not belong to this practice session.",
        });
      }
    }

    let score = 0;
    let xpEarned = 0;

    const results = [];

    for (const answer of normalizedAnswers) {
      const question = questionMap.get(
        answer.question_id
      );

      const correctOption = String(
        question.correct_option
      )
        .trim()
        .toUpperCase();

      const isCorrect =
        answer.selected_option === correctOption;

      // One correct answer equals one XP.
      const earnedXp = isCorrect ? 1 : 0;

      if (isCorrect) {
        score += 1;
        xpEarned += 1;
      }

      await connection.query(
        `UPDATE practice_session_questions
         SET
           student_answer = ?,
           is_correct = ?
         WHERE id = ?
           AND session_id = ?`,
        [
          answer.selected_option,
          isCorrect ? 1 : 0,
          answer.question_id,
          sessionId,
        ]
      );

      results.push({
        question_id: answer.question_id,
        selected_option:
          answer.selected_option,
        correct_option: correctOption,
        is_correct: isCorrect,
        xp_earned: earnedXp,
      });
    }

    await connection.query(
      `UPDATE practice_sessions
       SET
         score = ?,
         xp_earned = ?,
         status = 'completed',
         completed_at = CURRENT_TIMESTAMP
       WHERE id = ?
         AND student_id = ?`,
      [
        score,
        xpEarned,
        sessionId,
        studentId,
      ]
    );

    await connection.query(
      `INSERT INTO student_progress (
        student_id,
        current_level,
        total_exp,
        total_practice_completed
      )
      VALUES (
        ?,
        FLOOR(? / 100) + 1,

      await connection.query(
        `INSERT IGNORE INTO student_badges (
          student_id,
          badge_id
        )
        SELECT
          ?,
          b.badge_id
        FROM badges b
        INNER JOIN student_progress sp
          ON sp.student_id = ?
        WHERE sp.total_exp >= b.exp_required`,
        [studentId, studentId],
      );
        ?,
        1
      )
      ON DUPLICATE KEY UPDATE
        total_exp =
          total_exp + VALUES(total_exp),
        total_practice_completed =
          total_practice_completed + 1,
        current_level =
          FLOOR(
            (
              total_exp +
              VALUES(total_exp)
            ) / 100
          ) + 1`,
      [
        studentId,
        xpEarned,
        xpEarned,
      ]
    );

    await connection.commit();
    transactionStarted = false;

    const accuracy = Number(
      (
        (score / totalQuestions) *
        100
      ).toFixed(2)
    );

    return res.status(201).json({
      message:
        "Practice submitted successfully.",
      session_id: sessionId,
      subject: session.subject,
      topic: session.topic,
      difficulty: session.difficulty,
      score,
      total_questions: totalQuestions,
      xp_earned: xpEarned,

      // Temporary compatibility with older Flutter code.
      exp_earned: xpEarned,

      accuracy,
      results,
    });
  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
    }

    console.error(
      "Submit generated practice error:",
      error
    );

    return res.status(500).json({
      message: "Failed to submit practice.",
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
exports.getMyProgress = async (req, res) => {
  try {
    const studentId = req.user.user_id;

    // -----------------------------------------------------
    // 1. Get student and overall stored progress
    // -----------------------------------------------------
    const [progressRows] = await db.query(
      `SELECT
        u.user_id,
        u.student_number,
        u.full_name,

        COALESCE(
          sp.current_level,
          1
        ) AS current_level,

        COALESCE(
          sp.total_exp,
          0
        ) AS total_exp,

        COALESCE(
          sp.total_practice_completed,
          0
        ) AS total_practice_completed,

        COALESCE(
          sp.total_quizzes_completed,
          0
        ) AS total_quizzes_completed

       FROM users u

       LEFT JOIN student_progress sp
         ON sp.student_id = u.user_id

       WHERE u.user_id = ?
         AND u.role = 'Student'
         AND u.status = 'Active'

       LIMIT 1`,
      [studentId]
    );

    if (progressRows.length === 0) {
      return res.status(404).json({
        message: "Active student not found.",
      });
    }

    const progress = progressRows[0];

    // -----------------------------------------------------
    // 2. Calculate overall question statistics
    //    from the new practice_sessions table
    // -----------------------------------------------------
    const [overallRows] = await db.query(
      `SELECT
        COALESCE(
          SUM(total_questions),
          0
        ) AS total_questions_answered,

        COALESCE(
          SUM(score),
          0
        ) AS correct_answers,

        COALESCE(
          SUM(total_questions - score),
          0
        ) AS wrong_answers

       FROM practice_sessions

       WHERE student_id = ?
         AND status = 'completed'`,
      [studentId]
    );

    const overall = overallRows[0];

    const totalAnswered =
      Number(overall.total_questions_answered) || 0;

    const correctAnswers =
      Number(overall.correct_answers) || 0;

    const wrongAnswers =
      Number(overall.wrong_answers) || 0;

    const accuracy =
      totalAnswered > 0
        ? Number(
            (
              (correctAnswers / totalAnswered) *
              100
            ).toFixed(2)
          )
        : 0;

    // -----------------------------------------------------
    // 3. Get progress grouped by subject
    // -----------------------------------------------------
    const [subjectRows] = await db.query(
      `SELECT
        subject,

        COALESCE(
          SUM(score),
          0
        ) AS completed,

        COALESCE(
          SUM(total_questions),
          0
        ) AS total,

        COALESCE(
          SUM(xp_earned),
          0
        ) AS xp,

        COUNT(id) AS practices_completed

       FROM practice_sessions

       WHERE student_id = ?
         AND status = 'completed'

       GROUP BY subject

       ORDER BY subject ASC`,
      [studentId]
    );

    // These default subjects ensure all four cards
    // always appear even when there is no activity yet.
    const defaultSubjects = [
      "Arithmetic",
      "Math Literacy",
      "Geometry",
      "Algebra",
    ];

    const subjects = defaultSubjects.map(
      (subjectName) => {
        const subjectRecord = subjectRows.find(
          (row) => row.subject === subjectName
        );

        const completed = subjectRecord
          ? Number(subjectRecord.completed) || 0
          : 0;

        const total = subjectRecord
          ? Number(subjectRecord.total) || 0
          : 0;

        const xp = subjectRecord
          ? Number(subjectRecord.xp) || 0
          : 0;

        const practicesCompleted = subjectRecord
          ? Number(
              subjectRecord.practices_completed
            ) || 0
          : 0;

        const subjectAccuracy =
          total > 0
            ? Number(
                (
                  (completed / total) *
                  100
                ).toFixed(2)
              )
            : 0;

        return {
          subject: subjectName,
          completed,
          total,
          xp,
          practices_completed:
            practicesCompleted,
          accuracy: subjectAccuracy,
        };
      }
    );

    // -----------------------------------------------------
    // 4. Get recent completed generated practices
    // -----------------------------------------------------
   const [recentAttempts] = await db.query(
  `SELECT
    id AS session_id,
    subject,
    topic,
    difficulty,
    score,
    total_questions,
    xp_earned,
    completed_at

   FROM practice_sessions

   WHERE student_id = ?
     AND status = 'completed'

   ORDER BY completed_at DESC

   LIMIT 10`,
  [studentId]
);

const [practiceCountRows] = await db.query(
  `SELECT
    COUNT(*) AS total_practice_completed
   FROM practice_sessions
   WHERE student_id = ?
     AND status = 'completed'`,
  [studentId]
);

const totalPracticeCompleted =
  Number(
    practiceCountRows[0].total_practice_completed
  ) || 0;

    return res.status(200).json({
      message:
        "Student progress retrieved successfully.",

      progress: {
        user_id: progress.user_id,
        student_number:
          progress.student_number,
        full_name: progress.full_name,

        current_level:
          Number(progress.current_level) || 1,

        total_exp:
          Number(progress.total_exp) || 0,

        total_practice_completed:
  totalPracticeCompleted,

        total_quizzes_completed:
          Number(
            progress.total_quizzes_completed
          ) || 0,

        total_questions_answered:
          totalAnswered,

        correct_answers:
          correctAnswers,

        wrong_answers:
          wrongAnswers,

        accuracy,
      },

      subjects,

      recent_attempts:
        recentAttempts.map((attempt) => ({
          session_id:
            Number(attempt.session_id),

          subject:
            attempt.subject,

          topic:
            attempt.topic,

          difficulty:
            attempt.difficulty,

          score:
            Number(attempt.score) || 0,

          total_questions:
            Number(
              attempt.total_questions
            ) || 0,

          xp_earned:
            Number(attempt.xp_earned) || 0,

          completed_at:
            attempt.completed_at,
        })),
    });
  } catch (error) {
    console.error(
      "Get progress error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to retrieve student progress.",
      error: error.message,
    });
  }
};

// =========================================================
// STUDENT: GET ALL-TIME XP LEADERBOARD
// =========================================================

exports.getLeaderboard = async (req, res) => {
  try {
    const studentId = Number(req.user.user_id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(401).json({
        message: "Invalid authenticated user.",
      });
    }

    const [rows] = await db.query(
      `WITH ranked_students AS (
        SELECT
          u.user_id,
          u.student_number,
          u.full_name,
          u.class_id,
          COALESCE(sp.total_exp, 0) AS total_exp,
          COALESCE(sp.current_level, 1) AS current_level,
          (
            SELECT JSON_ARRAYAGG(
              JSON_OBJECT(
                'badge_id', b.badge_id,
                'badge_name', b.badge_name,
                'description', b.description,
                'badge_icon', b.badge_icon,
                'earned_at', sb.earned_at
              )
            )
            FROM student_badges sb
            INNER JOIN badges b ON b.badge_id = sb.badge_id
            WHERE sb.student_id = u.user_id
          ) AS badges,
          ROW_NUMBER() OVER (
            ORDER BY
              COALESCE(sp.total_exp, 0) DESC,
              u.full_name ASC,
              u.user_id ASC
          ) AS student_rank
        FROM users u
        LEFT JOIN student_progress sp
          ON sp.student_id = u.user_id
        WHERE u.role = 'Student'
          AND u.status = 'Active'
      )
      SELECT
        user_id,
        student_number,
        full_name,
        class_id,
        total_exp,
        current_level,
        badges,
        student_rank
      FROM ranked_students
      WHERE student_rank <= 10
         OR user_id = ?
      ORDER BY student_rank ASC`,
      [studentId]
    );

    const formattedRows = rows.map((row) => {
      let badges = row.badges;

      if (typeof badges === "string") {
        try {
          badges = JSON.parse(badges);
        } catch (_) {
          badges = [];
        }
      }

      return {
        rank: Number(row.student_rank),
        user_id: Number(row.user_id),
        student_number: row.student_number,
        full_name: row.full_name,
        class_id:
          row.class_id === null
            ? null
            : Number(row.class_id),
        total_exp: Number(row.total_exp) || 0,
        current_level:
          Number(row.current_level) || 1,
        badges: Array.isArray(badges) ? badges : [],
        is_current_user:
          Number(row.user_id) === studentId,
      };
    });

    const leaderboard = formattedRows.filter(
      (student) => student.rank <= 10
    );

    const currentStudent = formattedRows.find(
      (student) => student.user_id === studentId
    );

    if (!currentStudent) {
      return res.status(404).json({
        message: "Active student not found.",
      });
    }

    return res.status(200).json({
      message: "Leaderboard retrieved successfully.",
      ranking_period: "all_time",
      total: leaderboard.length,
      leaderboard,
      current_student: currentStudent,
    });
  } catch (error) {
    console.error("Get leaderboard error:", error);

    return res.status(500).json({
      message: "Failed to retrieve leaderboard.",
      error: error.message,
    });
  }
};