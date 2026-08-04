const express = require("express");

const router = express.Router();

const {
  verifyToken,
} = require("../middleware/auth");

const {
  getAvailableQuizzes,
  getStudentQuizQuestions,
  submitStudentQuiz,
} = require(
  "../controllers/studentQuizController"
);

router.get(
  "/",
  verifyToken,
  getAvailableQuizzes
);

router.get(
  "/:quizId/questions",
  verifyToken,
  getStudentQuizQuestions
);

router.post(
  "/:quizId/submit",
  verifyToken,
  submitStudentQuiz
);

module.exports = router;