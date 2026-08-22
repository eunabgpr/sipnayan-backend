const express = require("express");

const router = express.Router();

const {
  verifyToken,
  requireTeacher,
} = require("../middleware/auth");

const {
  getTeacherClasses,
  getTeacherDashboard,
  getTeacherStudents,
  getStudentAssessments,
  getStudentAssessmentDetails,
} = require("../controllers/teacherDashboardController");

router.use(verifyToken, requireTeacher);

router.get("/classes", getTeacherClasses);
router.get("/dashboard", getTeacherDashboard);
router.get("/students", getTeacherStudents);
router.get("/assessments", getStudentAssessments);
router.get(
  "/students/:studentId/assessment",
  getStudentAssessmentDetails
);

module.exports = router;
