const express = require("express");

const router = express.Router();

const {
  verifyToken,
  requireTeacher,
} = require("../middleware/auth");
const requireTeacherClassAccess = require("../middleware/requireTeacherClassAccess");

const {
  getTeacherClasses,
  getTeacherDashboard,
  getTeacherStudents,
  getStudentAssessments,
  getStudentAssessmentDetails,
} = require("../controllers/teacherDashboardController");

router.use(verifyToken, requireTeacher);

router.get("/classes", getTeacherClasses);
router.get("/dashboard", requireTeacherClassAccess(), getTeacherDashboard);
router.get("/students", requireTeacherClassAccess(), getTeacherStudents);
router.get(
  "/assessments",
  requireTeacherClassAccess(),
  getStudentAssessments
);
router.get(
  "/students/:studentId/assessment",
  requireTeacherClassAccess(),
  getStudentAssessmentDetails
);

module.exports = router;
