const express = require("express");

const router = express.Router();

const {
  verifyToken,
} = require("../middleware/auth");

const {
  getTeacherQuizzes,
  createTeacherQuiz,
  updateTeacherQuiz,
  deleteTeacherQuiz,
  getQuizSubmissions,
} = require(
  "../controllers/teacherQuizController"
);

const {
  getQuizQuestions,
  createQuizQuestion,
  updateQuizQuestion,
  deleteQuizQuestion,
} = require(
  "../controllers/teacherQuizQuestionController"
);

const uploadQuizImage = require(
  "../middleware/uploadQuizImage"
);

// ======================================
// Teacher Quiz Questions
// ======================================

router.get(
  "/quizzes/:quizId/questions",
  verifyToken,
  getQuizQuestions
);

router.post(
  "/quizzes/:quizId/questions",
  verifyToken,
  uploadQuizImage.single("image"),
  createQuizQuestion
);

router.put(
  "/quizzes/:quizId/questions/:questionId",
  verifyToken,
  uploadQuizImage.single("image"),
  updateQuizQuestion
);

router.delete(
  "/quizzes/:quizId/questions/:questionId",
  verifyToken,
  deleteQuizQuestion
);

// ======================================
// Teacher Quiz CRUD
// ======================================

router.get(
  "/quizzes",
  verifyToken,
  getTeacherQuizzes
);

router.post(
  "/quizzes",
  verifyToken,
  createTeacherQuiz
);

router.put(
  "/quizzes/:quizId",
  verifyToken,
  updateTeacherQuiz
);

router.delete(
  "/quizzes/:quizId",
  verifyToken,
  deleteTeacherQuiz
);

router.get(
  "/quizzes/:quizId/submissions",
  verifyToken,
  getQuizSubmissions
);

module.exports = router;