const express = require("express");
const router = express.Router();

const {
  getStudentQuestions,
  submitPractice,
  getMyProgress,
  generatePractice,
  getLeaderboard,
} = require("../controllers/practiceController");

const {
  verifyToken,
} = require("../middleware/auth");

// Generate a randomized practice session
router.post(
  "/generate",
  verifyToken,
  generatePractice
);

// Get teacher-created practice questions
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

// Get the logged-in student's progress
router.get(
  "/progress",
  verifyToken,
  getMyProgress
);

// Get the all-time XP leaderboard
router.get(
  "/leaderboard",
  verifyToken,
  getLeaderboard
);

module.exports = router;