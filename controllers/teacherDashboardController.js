const db = require("../config/database");

exports.getTeacherDashboard = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const requestedClassId = req.query.class_id
      ? Number(req.query.class_id)
      : null;

    const [teacherRows] = await db.query(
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

    if (teacherRows.length === 0) {
      return res.status(404).json({
        message: "Active teacher not found.",
      });
    }

    const teacher = teacherRows[0];

    const classId =
      requestedClassId ?? teacher.class_id ?? null;

    let totalStudents = 0;
    let activeQuestions = 0;
    let completedPractices = 0;
    let classAverage = 0;

    if (classId !== null) {
      const [studentRows] = await db.query(
        `SELECT COUNT(*) AS total_students
         FROM users
         WHERE role = 'Student'
           AND status = 'Active'
           AND class_id = ?`,
        [classId]
      );

      totalStudents =
        Number(studentRows[0].total_students) || 0;

      const [questionRows] = await db.query(
        `SELECT COUNT(*) AS active_questions
         FROM practice_questions
         WHERE is_active = TRUE
           AND (
             class_id IS NULL
             OR class_id = ?
           )`,
        [classId]
      );

      activeQuestions =
        Number(questionRows[0].active_questions) || 0;

      const [practiceRows] = await db.query(
        `SELECT
          COUNT(ps.id) AS completed_practices,
          COALESCE(
            AVG(
              CASE
                WHEN ps.total_questions > 0
                THEN (ps.score / ps.total_questions) * 100
                ELSE 0
              END
            ),
            0
          ) AS class_average
         FROM practice_sessions ps
         INNER JOIN users u
           ON u.user_id = ps.student_id
         WHERE u.class_id = ?
           AND ps.status = 'completed'`,
        [classId]
      );

      completedPractices =
        Number(
          practiceRows[0].completed_practices
        ) || 0;

      classAverage = Number(
        Number(
          practiceRows[0].class_average
        ).toFixed(2)
      );
    } else {
      const [questionRows] = await db.query(
        `SELECT COUNT(*) AS active_questions
         FROM practice_questions
         WHERE is_active = TRUE
           AND class_id IS NULL`
      );

      activeQuestions =
        Number(questionRows[0].active_questions) || 0;
    }

    return res.status(200).json({
      message:
        "Teacher dashboard retrieved successfully.",
      dashboard: {
        teacher_id: teacher.user_id,
        teacher_name: teacher.full_name,
        class_id: classId,
        total_students: totalStudents,
        active_questions: activeQuestions,
        completed_practices: completedPractices,
        class_average: classAverage,
      },
      recent_activities: [],
      needs_attention: [],
    });
  } catch (error) {
    console.error(
      "Get teacher dashboard error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to retrieve teacher dashboard.",
      error: error.message,
    });
  }
};

exports.getTeacherStudents = async (req, res) => {
  try {
    const teacherId = req.user.user_id;

    const requestedClassId = req.query.class_id
      ? Number(req.query.class_id)
      : null;

    const [teacherRows] = await db.query(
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

    if (teacherRows.length === 0) {
      return res.status(404).json({
        message: "Active teacher not found.",
      });
    }

    const teacher = teacherRows[0];

    const classId =
      requestedClassId ?? teacher.class_id ?? null;

    if (classId === null) {
      return res.status(200).json({
        message:
          "Teacher has no assigned class.",
        class_id: null,
        total: 0,
        students: [],
      });
    }

    const [studentRows] = await db.query(
      `SELECT
        u.user_id,
        u.student_number,
        u.full_name,
        u.status,
        u.class_id,

        COALESCE(
          sp.current_level,
          1
        ) AS current_level,

        COALESCE(
          sp.total_exp,
          0
        ) AS total_exp,

        (
          SELECT COUNT(*)
          FROM practice_sessions ps_count
          WHERE ps_count.student_id = u.user_id
            AND ps_count.status = 'completed'
        ) AS completed_practices,

        COALESCE(
          (
            SELECT SUM(ps_questions.total_questions)
            FROM practice_sessions ps_questions
            WHERE ps_questions.student_id = u.user_id
              AND ps_questions.status = 'completed'
          ),
          0
        ) AS total_questions_answered,

        COALESCE(
          (
            SELECT SUM(ps_correct.score)
            FROM practice_sessions ps_correct
            WHERE ps_correct.student_id = u.user_id
              AND ps_correct.status = 'completed'
          ),
          0
        ) AS correct_answers

       FROM users u

       LEFT JOIN student_progress sp
         ON sp.student_id = u.user_id

       WHERE u.role = 'Student'
         AND u.class_id = ?

       ORDER BY u.full_name ASC`,
      [classId]
    );

    const students = studentRows.map((student) => {
      const totalQuestions =
        Number(student.total_questions_answered) || 0;

      const correctAnswers =
        Number(student.correct_answers) || 0;

      const accuracy =
        totalQuestions > 0
          ? Number(
              (
                (correctAnswers / totalQuestions) *
                100
              ).toFixed(2)
            )
          : 0;

      return {
        user_id: Number(student.user_id),
        student_number:
          student.student_number,
        full_name: student.full_name,
        status: student.status,
        class_id:
          student.class_id === null
            ? null
            : Number(student.class_id),
        current_level:
          Number(student.current_level) || 1,
        total_exp:
          Number(student.total_exp) || 0,
        completed_practices:
          Number(student.completed_practices) || 0,
        total_questions_answered:
          totalQuestions,
        correct_answers:
          correctAnswers,
        accuracy,
      };
    });

    return res.status(200).json({
      message:
        "Teacher students retrieved successfully.",
      class_id: classId,
      total: students.length,
      students,
    });
  } catch (error) {
    console.error(
      "Get teacher students error:",
      error
    );

    return res.status(500).json({
      message:
        "Failed to retrieve teacher students.",
      error: error.message,
    });
  }
};