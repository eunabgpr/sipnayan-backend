const express = require("express");
const router = express.Router();

const {
  getStudentQuestions,
  submitPractice,
  getMyProgress,
  generatePractice,
} = require("../controllers/practiceController");

const {
  verifyToken,
} = require("../middleware/auth");

console.log({
  verifyToken: typeof verifyToken,
  getStudentQuestions: typeof getStudentQuestions,
  submitPractice: typeof submitPractice,
  getMyProgress: typeof getMyProgress,
  generatePractice: typeof generatePractice,
});

// Generate a new randomized practice session
router.post(
  "/generate",
  verifyToken,
  generatePractice
);

// Old teacher-created question endpoint
router.get(
  "/questions",
  verifyToken,
  getStudentQuestions
);

// Submit practice answers
router.post(
  "/submit",
  verifyToken,
  submitPractice
);

// Get student progress
router.get(
  "/progress",
  verifyToken,
  getMyProgress
);

module.exports = router;