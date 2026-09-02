const express = require("express");

const router = express.Router();

const verifyToken = require("../middleware/verifyToken");
const requireAdmin = require("../middleware/requireAdmin");

const {
  getAdminDashboard,
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,

  getClasses,
  getClassById,
  createClass,
  updateClass,
  assignTeacherToClass,
  removeTeacherFromClass,
  assignStudentToClass,
  removeStudentFromClass,
  deleteClass,
} = require("../controllers/adminController");

// Admin dashboard
router.get(
  "/dashboard",
  verifyToken,
  requireAdmin,
  getAdminDashboard
);

// Get all students and teachers
router.get(
  "/users",
  verifyToken,
  requireAdmin,
  getUsers
);

// Get one user
router.get(
  "/users/:userId",
  verifyToken,
  requireAdmin,
  getUserById
);

// Create student or teacher
router.post(
  "/users",
  verifyToken,
  requireAdmin,
  createUser
);

// Update student or teacher
router.put(
  "/users/:userId",
  verifyToken,
  requireAdmin,
  updateUser
);

// Activate / deactivate user
router.patch(
  "/users/:userId/status",
  verifyToken,
  requireAdmin,
  updateUserStatus
);

// Permanently delete user
router.delete(
  "/users/:userId",
  verifyToken,
  requireAdmin,
  deleteUser
);

// =============================
// CLASS MANAGEMENT
// =============================

// Get all classes
router.get(
  "/classes",
  verifyToken,
  requireAdmin,
  getClasses
);

// Get one class + roster
router.get(
  "/classes/:classId",
  verifyToken,
  requireAdmin,
  getClassById
);

// Create class
router.post(
  "/classes",
  verifyToken,
  requireAdmin,
  createClass
);

// Update class
router.put(
  "/classes/:classId",
  verifyToken,
  requireAdmin,
  updateClass
);

// Assign teacher
router.put(
  "/classes/:classId/teacher",
  verifyToken,
  requireAdmin,
  assignTeacherToClass
);

// Remove teacher
router.delete(
  "/classes/:classId/teacher",
  verifyToken,
  requireAdmin,
  removeTeacherFromClass
);

// Assign / move student to class
router.put(
  "/classes/:classId/students/:studentId",
  verifyToken,
  requireAdmin,
  assignStudentToClass
);

// Remove student from class
router.delete(
  "/classes/:classId/students/:studentId",
  verifyToken,
  requireAdmin,
  removeStudentFromClass
);

// Delete class
router.delete(
  "/classes/:classId",
  verifyToken,
  requireAdmin,
  deleteClass
);

module.exports = router;