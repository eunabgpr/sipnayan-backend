const express = require("express");

const router = express.Router();

const {
  verifyToken,
} = require("../middleware/auth");

const {
  getTeacherDashboard,
  getTeacherStudents,
  getStudentAssessments,
  getStudentAssessmentDetails,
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

router.get(
  "/assessments",
  verifyToken,
  getStudentAssessments
);

router.get(
  "/students/:studentId/assessment",
  verifyToken,
  getStudentAssessmentDetails
);

module.exports = router;
