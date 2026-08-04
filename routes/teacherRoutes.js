const express = require("express");

const router = express.Router();

const {
  verifyToken,
} = require("../middleware/auth");

const {
  getTeacherDashboard,
  getTeacherStudents,
} = require(
  "../controllers/teacherDashboardController"
);

router.get(
  "/dashboard",
  verifyToken,
  getTeacherDashboard
);

router.get(
  "/students",
  verifyToken,
  getTeacherStudents
);

module.exports = router;