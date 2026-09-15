const db = require("../config/database");

function round(value) {
  return Number(Number(value || 0).toFixed(2));
}

function percentage(correct, total) {
  const safeTotal = Number(total) || 0;
  return safeTotal > 0
    ? round((Number(correct || 0) / safeTotal) * 100)
    : 0;
}

function supportStatus(score, activities) {
  if (!activities) return "No Data";
  if (score < 60) return "Needs Help";
  if (score < 80) return "Needs Monitoring";
  return "Doing Well";
}

async function getAssignedClasses(teacherId) {
  try {
    const [classes] = await db.query(
      `SELECT
         c.class_id,
         c.grade_level,
         c.section,
         c.school_year
       FROM classes c
       INNER JOIN teacher_classes tc
         ON tc.class_id = c.class_id
        AND tc.teacher_id = ?
       ORDER BY c.school_year DESC, c.grade_level ASC, c.section ASC`,
      [teacherId]
    );

    return classes;
  } catch (error) {
    if (error.code !== "ER_NO_SUCH_TABLE") throw error;

    const [classes] = await db.query(
      `SELECT DISTINCT
         c.class_id,
         c.grade_level,
         c.section,
         c.school_year
       FROM classes c
       LEFT JOIN users teacher
         ON teacher.user_id = ?
        AND teacher.role = 'Teacher'
        AND teacher.status = 'Active'
       WHERE c.teacher_id = ?
          OR c.class_id = teacher.class_id
       ORDER BY c.school_year DESC, c.grade_level ASC, c.section ASC`,
      [teacherId, teacherId]
    );

    return classes;
  }
}

async function getTeacherContext(req) {
  const teacherId = Number(req.user.user_id);
  const requestedClassId = req.query.class_id
    ? Number(req.query.class_id)
    : null;

  const [rows] = await db.query(
    `SELECT user_id, full_name, class_id
     FROM users
     WHERE user_id = ?
       AND role = 'Teacher'
       AND status = 'Active'
     LIMIT 1`,
    [teacherId]
  );

  if (!rows.length) return null;

  const teacher = rows[0];
  if (
    requestedClassId !== null &&
    (!Number.isInteger(requestedClassId) || requestedClassId <= 0)
  ) {
    return { error: "Invalid class_id.", status: 400 };
  }

  const classes = await getAssignedClasses(teacherId);

  const selectedClass = requestedClassId === null
    ? classes[0] || null
    : classes.find(
        (item) => Number(item.class_id) === requestedClassId
      );

  if (requestedClassId !== null && !selectedClass) {
    return {
      error: "Teacher cannot access another class.",
      status: 403,
    };
  }

  return {
    teacherId,
    teacherName: teacher.full_name,
    classId: selectedClass ? Number(selectedClass.class_id) : null,
    classes,
  };
}

exports.getTeacherClasses = async (req, res) => {
  try {
    const teacherId = Number(req.user.user_id);

    let classes;

    try {
      [classes] = await db.query(
        `SELECT
           c.class_id,
           c.grade_level,
           c.section,
           c.school_year,
           c.created_at,
           COUNT(u.user_id) AS total_students
         FROM classes c
         INNER JOIN teacher_classes tc
           ON tc.class_id = c.class_id
          AND tc.teacher_id = ?
         LEFT JOIN users u
           ON u.class_id = c.class_id
          AND u.role = 'Student'
          AND u.status = 'Active'
         GROUP BY c.class_id, c.grade_level, c.section,
           c.school_year, c.created_at
         ORDER BY c.school_year DESC, c.grade_level ASC, c.section ASC`,
        [teacherId]
      );
    } catch (error) {
      if (error.code !== "ER_NO_SUCH_TABLE") throw error;

      [classes] = await db.query(
        `SELECT
           c.class_id,
           c.grade_level,
           c.section,
           c.school_year,
           c.created_at,
           COUNT(u.user_id) AS total_students
         FROM classes c
         LEFT JOIN users teacher
           ON teacher.user_id = ?
          AND teacher.role = 'Teacher'
          AND teacher.status = 'Active'
         LEFT JOIN users u
           ON u.class_id = c.class_id
          AND u.role = 'Student'
          AND u.status = 'Active'
         WHERE c.teacher_id = ? OR c.class_id = teacher.class_id
         GROUP BY c.class_id, c.grade_level, c.section,
           c.school_year, c.created_at
         ORDER BY c.school_year DESC, c.grade_level ASC, c.section ASC`,
        [teacherId, teacherId]
      );
    }

    return res.status(200).json({
      message: "Teacher classes retrieved successfully.",
      total: classes.length,
      classes: classes.map((item) => ({
        ...item,
        class_id: Number(item.class_id),
        total_students: Number(item.total_students) || 0,
      })),
    });
  } catch (error) {
    console.error("Get teacher classes error:", error);

    return res.status(500).json({
      message: "Failed to retrieve teacher classes.",
      error: error.message,
    });
  }
};

async function getClassAssessmentRows(teacherId, classId) {
  const [rows] = await db.query(
    `SELECT
       u.user_id,
       u.student_number,
       u.full_name,
       u.status,
       u.class_id,
       COALESCE(sp.current_level, 1) AS current_level,
       COALESCE(sp.total_exp, 0) AS total_exp,
       COALESCE(p.completed_practices, 0) AS completed_practices,
       COALESCE(p.practice_correct, 0) AS practice_correct,
       COALESCE(p.practice_questions, 0) AS practice_questions,
       p.last_practice_at,
       COALESCE(qa.completed_quizzes, 0) AS completed_quizzes,
       COALESCE(qa.quiz_correct, 0) AS quiz_correct,
       COALESCE(qa.quiz_questions, 0) AS quiz_questions,
       qa.last_quiz_at
     FROM users u
     LEFT JOIN student_progress sp
       ON sp.student_id = u.user_id
     LEFT JOIN (
       SELECT
         student_id,
         COUNT(*) AS completed_practices,
         SUM(score) AS practice_correct,
         SUM(total_questions) AS practice_questions,
         MAX(completed_at) AS last_practice_at
       FROM practice_sessions
       WHERE status = 'completed'
       GROUP BY student_id
     ) p ON p.student_id = u.user_id
     LEFT JOIN (
       SELECT
         a.student_id,
         COUNT(*) AS completed_quizzes,
         SUM(a.score) AS quiz_correct,
         SUM(a.total_questions) AS quiz_questions,
         MAX(COALESCE(a.submitted_at, a.completed_at)) AS last_quiz_at
       FROM quiz_attempts a
       INNER JOIN quizzes q
         ON q.quiz_id = a.quiz_id
        AND q.created_by = ?
       WHERE a.status IN ('submitted', 'returned')
       GROUP BY a.student_id
     ) qa ON qa.student_id = u.user_id
     WHERE u.role = 'Student'
       AND u.status = 'Active'
       AND u.class_id = ?
     ORDER BY u.full_name ASC`,
    [teacherId, classId]
  );

  return rows;
}

async function getWeakAreas(teacherId, classId) {
  const [practiceRows] = await db.query(
    `SELECT
       ps.student_id,
       ps.subject,
       ps.topic,
       SUM(ps.score) AS correct_answers,
       SUM(ps.total_questions) AS total_questions
     FROM practice_sessions ps
     INNER JOIN users u
       ON u.user_id = ps.student_id
      AND u.class_id = ?
      AND u.role = 'Student'
     WHERE ps.status = 'completed'
     GROUP BY ps.student_id, ps.subject, ps.topic`,
    [classId]
  );

  const [quizRows] = await db.query(
    `SELECT
       qa.student_id,
       q.subject,
       q.topic,
       SUM(qa.score) AS correct_answers,
       SUM(qa.total_questions) AS total_questions
     FROM quiz_attempts qa
     INNER JOIN quizzes q
       ON q.quiz_id = qa.quiz_id
      AND q.created_by = ?
     INNER JOIN users u
       ON u.user_id = qa.student_id
      AND u.class_id = ?
      AND u.role = 'Student'
     WHERE qa.status IN ('submitted', 'returned')
     GROUP BY qa.student_id, q.subject, q.topic`,
    [teacherId, classId]
  );

  const performance = new Map();

  for (const row of [...practiceRows, ...quizRows]) {
    const studentId = Number(row.student_id);
    const key = `${studentId}|${row.subject}|${row.topic}`;
    const current = performance.get(key) || {
      student_id: studentId,
      subject: row.subject,
      topic: row.topic,
      correct_answers: 0,
      total_questions: 0,
    };
    current.correct_answers += Number(row.correct_answers) || 0;
    current.total_questions += Number(row.total_questions) || 0;
    performance.set(key, current);
  }

  const byStudent = new Map();

  for (const area of performance.values()) {
    area.accuracy = percentage(
      area.correct_answers,
      area.total_questions
    );
    const existing = byStudent.get(area.student_id);
    if (!existing || area.accuracy < existing.accuracy) {
      byStudent.set(area.student_id, area);
    }
  }

  return byStudent;
}

function mapAssessmentStudent(row, weakestArea) {
  const practiceCorrect = Number(row.practice_correct) || 0;
  const practiceQuestions = Number(row.practice_questions) || 0;
  const quizCorrect = Number(row.quiz_correct) || 0;
  const quizQuestions = Number(row.quiz_questions) || 0;
  const completedPractices = Number(row.completed_practices) || 0;
  const completedQuizzes = Number(row.completed_quizzes) || 0;
  const activities = completedPractices + completedQuizzes;
  const overallCorrect = practiceCorrect + quizCorrect;
  const overallQuestions = practiceQuestions + quizQuestions;
  const overallScore = percentage(overallCorrect, overallQuestions);
  const dates = [row.last_practice_at, row.last_quiz_at]
    .filter(Boolean)
    .map((date) => new Date(date));

  return {
    user_id: Number(row.user_id),
    student_number: row.student_number,
    full_name: row.full_name,
    class_id: Number(row.class_id),
    current_level: Number(row.current_level) || 1,
    total_exp: Number(row.total_exp) || 0,
    completed_practices: completedPractices,
    total_questions_answered: practiceQuestions,
    correct_answers: practiceCorrect,
    accuracy: percentage(practiceCorrect, practiceQuestions),
    practice_accuracy: percentage(practiceCorrect, practiceQuestions),
    completed_quizzes: completedQuizzes,
    quiz_average: percentage(quizCorrect, quizQuestions),
    overall_performance: overallScore,
    support_status: supportStatus(overallScore, activities),
    weakest_area: weakestArea
      ? {
          subject: weakestArea.subject,
          topic: weakestArea.topic,
          accuracy: weakestArea.accuracy,
        }
      : null,
    last_activity_at: dates.length
      ? new Date(Math.max(...dates.map((date) => date.getTime())))
      : null,
  };
}

exports.getTeacherDashboard = async (req, res) => {
  try {
    const context = await getTeacherContext(req);
    if (!context) {
      return res.status(404).json({ message: "Active teacher not found." });
    }
    if (context.error) {
      return res.status(context.status).json({ message: context.error });
    }
    if (context.classId === null) {
      return res.status(200).json({
        message: "Teacher has no assigned class.",
        dashboard: {
          teacher_id: context.teacherId,
          teacher_name: context.teacherName,
          class_id: null,
          total_students: 0,
          active_questions: 0,
          completed_practices: 0,
          completed_quizzes: 0,
          class_average: 0,
          students_needing_help: 0,
        },
        recent_activities: [],
        needs_attention: [],
      });
    }

    const rows = await getClassAssessmentRows(
      context.teacherId,
      context.classId
    );
    const weakAreas = await getWeakAreas(
      context.teacherId,
      context.classId
    );
    const students = rows.map((row) =>
      mapAssessmentStudent(row, weakAreas.get(Number(row.user_id)))
    );
    const [questionRows] = await db.query(
      `SELECT COUNT(*) AS active_questions
       FROM practice_questions
       WHERE is_active = TRUE
         AND (class_id IS NULL OR class_id = ?)`,
      [context.classId]
    );
    const studentsWithData = students.filter(
      (student) => student.support_status !== "No Data"
    );
    const classAverage = studentsWithData.length
      ? round(
          studentsWithData.reduce(
            (sum, student) => sum + student.overall_performance,
            0
          ) / studentsWithData.length
        )
      : 0;
    const needsAttention = students
      .filter((student) => student.support_status === "Needs Help")
      .sort((a, b) => a.overall_performance - b.overall_performance);

    return res.status(200).json({
      message: "Teacher dashboard retrieved successfully.",
      dashboard: {
        teacher_id: context.teacherId,
        teacher_name: context.teacherName,
        class_id: context.classId,
        total_students: students.length,
        active_questions:
          Number(questionRows[0].active_questions) || 0,
        completed_practices: students.reduce(
          (sum, student) => sum + student.completed_practices,
          0
        ),
        completed_quizzes: students.reduce(
          (sum, student) => sum + student.completed_quizzes,
          0
        ),
        class_average: classAverage,
        students_needing_help: needsAttention.length,
      },
      recent_activities: students
        .filter((student) => student.last_activity_at)
        .sort(
          (a, b) =>
            new Date(b.last_activity_at) - new Date(a.last_activity_at)
        )
        .slice(0, 5),
      needs_attention: needsAttention.slice(0, 5),
    });
  } catch (error) {
    console.error("Get teacher dashboard error:", error);
    return res.status(500).json({
      message: "Failed to retrieve teacher dashboard.",
      error: error.message,
    });
  }
};

exports.getTeacherStudents = async (req, res) => {
  try {
    const context = await getTeacherContext(req);
    if (!context) {
      return res.status(404).json({ message: "Active teacher not found." });
    }
    if (context.error) {
      return res.status(context.status).json({ message: context.error });
    }
    if (context.classId === null) {
      return res.status(200).json({
        message: "Teacher has no assigned class.",
        class_id: null,
        total: 0,
        students: [],
      });
    }

    const rows = await getClassAssessmentRows(
      context.teacherId,
      context.classId
    );
    const weakAreas = await getWeakAreas(
      context.teacherId,
      context.classId
    );
    const students = rows.map((row) =>
      mapAssessmentStudent(row, weakAreas.get(Number(row.user_id)))
    );

    return res.status(200).json({
      message: "Teacher students retrieved successfully.",
      class_id: context.classId,
      total: students.length,
      students,
    });
  } catch (error) {
    console.error("Get teacher students error:", error);
    return res.status(500).json({
      message: "Failed to retrieve teacher students.",
      error: error.message,
    });
  }
};

exports.getStudentAssessments = async (req, res) => {
  try {
    const context = await getTeacherContext(req);
    if (!context) {
      return res.status(404).json({ message: "Active teacher not found." });
    }
    if (context.error) {
      return res.status(context.status).json({ message: context.error });
    }
    if (context.classId === null) {
      return res.status(200).json({
        message: "Teacher has no assigned class.",
        class_id: null,
        summary: {
          total_students: 0,
          doing_well: 0,
          needs_monitoring: 0,
          needs_help: 0,
          no_data: 0,
          class_average: 0,
        },
        students: [],
      });
    }

    const rows = await getClassAssessmentRows(
      context.teacherId,
      context.classId
    );
    const weakAreas = await getWeakAreas(
      context.teacherId,
      context.classId
    );
    const students = rows
      .map((row) =>
        mapAssessmentStudent(row, weakAreas.get(Number(row.user_id)))
      )
      .sort((a, b) => {
        const priority = {
          "Needs Help": 0,
          "Needs Monitoring": 1,
          "No Data": 2,
          "Doing Well": 3,
        };
        return (
          priority[a.support_status] - priority[b.support_status] ||
          a.overall_performance - b.overall_performance
        );
      });
    const withData = students.filter(
      (student) => student.support_status !== "No Data"
    );

    return res.status(200).json({
      message: "Student assessments retrieved successfully.",
      class_id: context.classId,
      summary: {
        total_students: students.length,
        doing_well: students.filter(
          (student) => student.support_status === "Doing Well"
        ).length,
        needs_monitoring: students.filter(
          (student) => student.support_status === "Needs Monitoring"
        ).length,
        needs_help: students.filter(
          (student) => student.support_status === "Needs Help"
        ).length,
        no_data: students.filter(
          (student) => student.support_status === "No Data"
        ).length,
        class_average: withData.length
          ? round(
              withData.reduce(
                (sum, student) => sum + student.overall_performance,
                0
              ) / withData.length
            )
          : 0,
      },
      students,
    });
  } catch (error) {
    console.error("Get student assessments error:", error);
    return res.status(500).json({
      message: "Failed to retrieve student assessments.",
      error: error.message,
    });
  }
};

exports.getStudentAssessmentDetails = async (req, res) => {
  try {
    const context = await getTeacherContext(req);
    if (!context) {
      return res.status(404).json({ message: "Active teacher not found." });
    }
    if (context.error) {
      return res.status(context.status).json({ message: context.error });
    }

    const studentId = Number(req.params.studentId);
    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: "Invalid student ID." });
    }

    const [studentRows] = await db.query(
      `SELECT
         u.user_id,
         u.student_number,
         u.full_name,
         u.class_id,
         COALESCE(sp.current_level, 1) AS current_level,
         COALESCE(sp.total_exp, 0) AS total_exp
       FROM users u
       LEFT JOIN student_progress sp
         ON sp.student_id = u.user_id
       WHERE u.user_id = ?
         AND u.class_id = ?
         AND u.role = 'Student'
         AND u.status = 'Active'
       LIMIT 1`,
      [studentId, context.classId]
    );

    if (!studentRows.length) {
      return res.status(404).json({
        message: "Student not found in the teacher's class.",
      });
    }

    const [practiceHistory] = await db.query(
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
       LIMIT 50`,
      [studentId]
    );

    const [quizHistory] = await db.query(
      `SELECT
         qa.attempt_id,
         qa.quiz_id,
         q.title,
         q.subject,
         q.topic,
         q.difficulty,
         qa.score,
         qa.total_questions,
         qa.status,
         qa.teacher_feedback,
         qa.submitted_at,
         qa.returned_at
       FROM quiz_attempts qa
       INNER JOIN quizzes q
         ON q.quiz_id = qa.quiz_id
        AND q.created_by = ?
       WHERE qa.student_id = ?
         AND qa.status IN ('submitted', 'returned')
       ORDER BY COALESCE(qa.submitted_at, qa.completed_at) DESC
       LIMIT 50`,
      [context.teacherId, studentId]
    );

    const [practiceAreas] = await db.query(
      `SELECT
         subject,
         topic,
         SUM(score) AS correct_answers,
         SUM(total_questions) AS total_questions
       FROM practice_sessions
       WHERE student_id = ?
         AND status = 'completed'
       GROUP BY subject, topic`,
      [studentId]
    );

    const [quizAreas] = await db.query(
      `SELECT
         q.subject,
         q.topic,
         SUM(qa.score) AS correct_answers,
         SUM(qa.total_questions) AS total_questions
       FROM quiz_attempts qa
       INNER JOIN quizzes q
         ON q.quiz_id = qa.quiz_id
        AND q.created_by = ?
       WHERE qa.student_id = ?
         AND qa.status IN ('submitted', 'returned')
       GROUP BY q.subject, q.topic`,
      [context.teacherId, studentId]
    );

    const areaMap = new Map();
    for (const row of [...practiceAreas, ...quizAreas]) {
      const key = `${row.subject}|${row.topic}`;
      const current = areaMap.get(key) || {
        subject: row.subject,
        topic: row.topic,
        correct_answers: 0,
        total_questions: 0,
      };
      current.correct_answers += Number(row.correct_answers) || 0;
      current.total_questions += Number(row.total_questions) || 0;
      areaMap.set(key, current);
    }

    const topicPerformance = [...areaMap.values()]
      .map((area) => ({
        ...area,
        accuracy: percentage(area.correct_answers, area.total_questions),
      }))
      .sort((a, b) => a.accuracy - b.accuracy);

    const [incorrectAnswers] = await db.query(
      `SELECT
         qa.attempt_id,
         q.title AS quiz_title,
         qq.question_id,
         qq.question_text,
         qaa.selected_answer,
         qq.correct_answer,
         qq.explanation,
         qaa.teacher_feedback
       FROM quiz_attempt_answers qaa
       INNER JOIN quiz_attempts qa
         ON qa.attempt_id = qaa.attempt_id
        AND qa.student_id = ?
       INNER JOIN quizzes q
         ON q.quiz_id = qa.quiz_id
        AND q.created_by = ?
       INNER JOIN quiz_questions qq
         ON qq.question_id = qaa.question_id
       WHERE qaa.is_correct = 0
       ORDER BY qa.submitted_at DESC
       LIMIT 100`,
      [studentId, context.teacherId]
    );

    const practiceCorrect = practiceAreas.reduce(
      (sum, item) => sum + Number(item.correct_answers || 0),
      0
    );
    const practiceQuestions = practiceAreas.reduce(
      (sum, item) => sum + Number(item.total_questions || 0),
      0
    );
    const quizCorrect = quizAreas.reduce(
      (sum, item) => sum + Number(item.correct_answers || 0),
      0
    );
    const quizQuestions = quizAreas.reduce(
      (sum, item) => sum + Number(item.total_questions || 0),
      0
    );
    const activities = practiceHistory.length + quizHistory.length;
    const overall = percentage(
      practiceCorrect + quizCorrect,
      practiceQuestions + quizQuestions
    );
    const weakestAreas = topicPerformance.slice(0, 3);

    return res.status(200).json({
      message: "Student assessment retrieved successfully.",
      student: {
        user_id: Number(studentRows[0].user_id),
        student_number: studentRows[0].student_number,
        full_name: studentRows[0].full_name,
        class_id: Number(studentRows[0].class_id),
        current_level: Number(studentRows[0].current_level) || 1,
        total_exp: Number(studentRows[0].total_exp) || 0,
      },
      assessment: {
        completed_practices: practiceHistory.length,
        practice_accuracy: percentage(practiceCorrect, practiceQuestions),
        completed_quizzes: quizHistory.length,
        quiz_average: percentage(quizCorrect, quizQuestions),
        overall_performance: overall,
        support_status: supportStatus(overall, activities),
        weakest_areas: weakestAreas,
        strongest_areas: [...topicPerformance]
          .sort((a, b) => b.accuracy - a.accuracy)
          .slice(0, 3),
        recommendations:
          activities === 0
            ? ["No completed activity yet. Encourage the student to begin practice."]
            : weakestAreas
                .filter((area) => area.accuracy < 80)
                .map(
                  (area) =>
                    `Provide support in ${area.subject}: ${area.topic} (${area.accuracy}% accuracy).`
                ),
      },
      topic_performance: topicPerformance,
      practice_history: practiceHistory.map((item) => ({
        ...item,
        score: Number(item.score) || 0,
        total_questions: Number(item.total_questions) || 0,
        accuracy: percentage(item.score, item.total_questions),
      })),
      quiz_history: quizHistory.map((item) => ({
        ...item,
        score: Number(item.score) || 0,
        total_questions: Number(item.total_questions) || 0,
        percentage: percentage(item.score, item.total_questions),
      })),
      incorrect_quiz_answers: incorrectAnswers,
    });
  } catch (error) {
    console.error("Get student assessment details error:", error);
    return res.status(500).json({
      message: "Failed to retrieve student assessment.",
      error: error.message,
    });
  }
};
