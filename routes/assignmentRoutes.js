const express = require("express");

const assignmentController = require("../controllers/assignmentController");
const {
  verifyToken,
  requireTeacher,
} = require("../middleware/auth");
const requireTeacherClassAccess = require("../middleware/requireTeacherClassAccess");

const router = express.Router();

router.get(
  "/teacher",
  verifyToken,
  requireTeacher,
  assignmentController.getTeacherAssignments
);
router.get(
  "/teacher/:id",
  verifyToken,
  requireTeacher,
  assignmentController.getTeacherAssignment
);
router.get(
  "/teacher/:id/submissions",
  verifyToken,
  requireTeacher,
  assignmentController.getAssignmentSubmissions
);
router.post(
  "/teacher",
  verifyToken,
  requireTeacher,
  requireTeacherClassAccess(),
  assignmentController.createAssignment
);
router.put(
  "/teacher/:id",
  verifyToken,
  requireTeacher,
  requireTeacherClassAccess(),
  assignmentController.updateAssignment
);
router.patch(
  "/teacher/:id/status",
  verifyToken,
  requireTeacher,
  assignmentController.updateAssignmentStatus
);
router.delete(
  "/teacher/:id",
  verifyToken,
  requireTeacher,
  assignmentController.deleteAssignment
);

router.get(
  "/",
  verifyToken,
  assignmentController.getStudentAssignments
);
router.get(
  "/:id/result",
  verifyToken,
  assignmentController.getAssignmentResult
);
router.get(
  "/:id",
  verifyToken,
  assignmentController.getStudentAssignment
);
router.post(
  "/:id/start",
  verifyToken,
  assignmentController.startAssignment
);
router.post(
  "/:id/submit",
  verifyToken,
  assignmentController.submitAssignment
);

module.exports = router;
