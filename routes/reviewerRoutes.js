const express = require("express");

const reviewerController = require("../controllers/reviewerController");
const {
  verifyToken,
  requireTeacher,
} = require("../middleware/auth");
const requireTeacherClassAccess = require("../middleware/requireTeacherClassAccess");
const {
  reviewerImageUpload,
} = require("../config/reviewerUpload");

const router = express.Router();

router.get(
  "/",
  verifyToken,
  reviewerController.getReviewers
);

router.get(
  "/:id",
  verifyToken,
  reviewerController.getReviewerById
);

router.post(
  "/",
  verifyToken,
  requireTeacher,
  requireTeacherClassAccess(),
  reviewerController.createReviewer
);

router.put(
  "/:id",
  verifyToken,
  requireTeacher,
  requireTeacherClassAccess(),
  reviewerController.updateReviewer
);

router.delete(
  "/:id",
  verifyToken,
  requireTeacher,
  reviewerController.deleteReviewer
);

router.post(
  "/:id/images",
  verifyToken,
  requireTeacher,
  reviewerImageUpload.array("images", 5),
  reviewerController.uploadReviewerImages
);

router.delete(
  "/:id/images/:imageId",
  verifyToken,
  requireTeacher,
  reviewerController.deleteReviewerImage
);

module.exports = router;
