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

module.exports = router;