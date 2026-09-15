const express = require("express");

const { verifyToken } = require("../middleware/auth");
const { getStudentBadges } = require("../controllers/badgeController");

const router = express.Router();

router.get(
  "/:studentId/badges",
  verifyToken,
  getStudentBadges
);

module.exports = router;