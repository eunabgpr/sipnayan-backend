const express = require("express");

const router = express.Router();

const {
  verifyToken,
} = require("../middleware/auth");
const requireTeacherClassAccess = require("../middleware/requireTeacherClassAccess");

const {
  getTeacherQuizzes,
  createTeacherQuiz,
  updateTeacherQuiz,
  deleteTeacherQuiz,
  getQuizSubmissions,
  getQuizSubmissionDetails,
  reviewQuizSubmission,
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
// Teacher Assessment CRUD
// ======================================

router.get(
  "/quizzes",
  verifyToken,
  requireTeacherClassAccess(),
  getTeacherQuizzes
);

router.post(
  "/quizzes",
  verifyToken,
  requireTeacherClassAccess(),
  createTeacherQuiz
);

router.put(
  "/quizzes/:quizId",
  verifyToken,
  requireTeacherClassAccess(),
  updateTeacherQuiz
);

router.delete(
  "/quizzes/:quizId",
  verifyToken,
  deleteTeacherQuiz
);

// ======================================
// Teacher Assessment Results and Review
// ======================================

router.get(
  "/quizzes/:quizId/submissions",
  verifyToken,
  getQuizSubmissions
);

router.get(
  "/quizzes/:quizId/submissions/:attemptId",
  verifyToken,
  getQuizSubmissionDetails
);

router.put(
  "/quizzes/:quizId/submissions/:attemptId/review",
  verifyToken,
  reviewQuizSubmission
);

module.exports = router;
