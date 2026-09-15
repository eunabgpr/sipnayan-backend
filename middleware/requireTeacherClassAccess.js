const { isTeacherAssignedToClass } = require("../services/teacherClassService");

// Reads class_id from params, query, or body (in that order) and confirms the
// logged-in teacher (from the verified JWT) is actually assigned to that class.
// Never trust class_id sent by the client without this check.
function requireTeacherClassAccess(options = {}) {
  const paramName = options.paramName || "classId";

  return async (req, res, next) => {
    try {
      if (!req.user || req.user.role !== "Teacher") {
        return res.status(403).json({
          message: "Teacher access only.",
        });
      }

      const rawClassId =
        req.params[paramName] ??
        req.query.class_id ??
        req.body?.class_id;

      // No class specified: allow the handler to decide (e.g. "all my classes").
      if (rawClassId === undefined || rawClassId === null || rawClassId === "") {
        return next();
      }

      const classId = Number(rawClassId);

      if (!Number.isInteger(classId) || classId <= 0) {
        return res.status(400).json({
          message: "Invalid class_id.",
        });
      }

      const teacherId = Number(req.user.user_id);
      const assigned = await isTeacherAssignedToClass(
        require("../config/database"),
        teacherId,
        classId
      );

      if (!assigned) {
        return res.status(403).json({
          message: "You are not assigned to this class.",
        });
      }

      req.verifiedClassId = classId;
      return next();
    } catch (error) {
      console.error("requireTeacherClassAccess error:", error);
      return res.status(500).json({
        message: "Failed to verify class access.",
      });
    }
  };
}

module.exports = requireTeacherClassAccess;
