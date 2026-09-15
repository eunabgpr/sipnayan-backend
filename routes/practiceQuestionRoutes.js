const express = require("express");
const router = express.Router();

const practiceQuestionController = require(
  "../controllers/practiceQuestionController"
);

const {
  verifyToken,
  requireTeacher,
} = require("../middleware/auth");
const requireTeacherClassAccess = require("../middleware/requireTeacherClassAccess");

console.log({
  verifyToken: typeof verifyToken,
  requireTeacher: typeof requireTeacher,
  getQuestions:
    typeof practiceQuestionController.getQuestions,
  createQuestion:
    typeof practiceQuestionController.createQuestion,
  updateQuestion:
    typeof practiceQuestionController.updateQuestion,
  deleteQuestion:
    typeof practiceQuestionController.deleteQuestion,
});

router.get(
  "/",
  verifyToken,
  practiceQuestionController.getQuestions
);

router.post(
  "/",
  verifyToken,
  requireTeacher,
  requireTeacherClassAccess(),
  practiceQuestionController.createQuestion
);

router.put(
  "/:id",
  verifyToken,
  requireTeacher,
  requireTeacherClassAccess(),
  practiceQuestionController.updateQuestion
);

router.delete(
  "/:id",
  verifyToken,
  requireTeacher,
  practiceQuestionController.deleteQuestion
);

module.exports = router;