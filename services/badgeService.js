const db = require("../config/database");

async function awardBadgesForStudent(executor, studentId) {
  const [result] = await executor.query(
    `INSERT IGNORE INTO student_badges (
       student_id,
       badge_id
     )
     SELECT
       sp.student_id,
       b.badge_id
     FROM student_progress sp
     INNER JOIN badges b
      ON b.required_value <= sp.total_exp
     WHERE sp.student_id = ?`,
    [studentId]
  );

  return result.affectedRows || 0;
}

async function getStudentBadgeData(executor, studentId) {
  const [studentRows] = await executor.query(
    `SELECT
       u.user_id,
       COALESCE(sp.total_exp, 0) AS total_xp
     FROM users u
     LEFT JOIN student_progress sp
       ON sp.student_id = u.user_id
     WHERE u.user_id = ?
       AND u.role = 'Student'
       AND u.status = 'Active'
     LIMIT 1`,
    [studentId]
  );

  if (studentRows.length === 0) {
    return null;
  }

  const totalXp = Number(studentRows[0].total_xp) || 0;

  const [badgeRows] = await executor.query(
    `SELECT
       b.badge_id,
      b.badge_name AS name,
       b.description,
      b.required_value AS required_xp,
      b.badge_icon AS icon,
      b.badge_color AS color,
       b.display_order,
       sb.earned_at
     FROM badges b
     LEFT JOIN student_badges sb
       ON sb.badge_id = b.badge_id
      AND sb.student_id = ?
     ORDER BY b.display_order ASC`,
    [studentId]
  );

  const badges = badgeRows.map((badge) => ({
    badge_id: Number(badge.badge_id),
    name: badge.name,
    description: badge.description,
    required_xp: Number(badge.required_xp) || 0,
    icon: badge.icon,
    color: badge.color,
    display_order: Number(badge.display_order) || 0,
    earned: Number(badge.required_xp) <= totalXp,
    earned_at: Number(badge.required_xp) <= totalXp
      ? badge.earned_at
      : null,
  }));

  const earnedBadges = badges.filter((badge) => badge.earned);
  const lockedBadges = badges.filter((badge) => !badge.earned);
  const currentBadge = earnedBadges.length > 0
    ? earnedBadges[earnedBadges.length - 1]
    : null;
  const nextBadge = lockedBadges.length > 0 ? lockedBadges[0] : null;

  return {
    student_id: Number(studentRows[0].user_id),
    total_xp: totalXp,
    earned_badges: earnedBadges,
    locked_badges: lockedBadges,
    current_badge: currentBadge,
    next_badge: nextBadge,
    xp_needed_for_next_badge: nextBadge
      ? Math.max(Number(nextBadge.required_xp) - totalXp, 0)
      : 0,
  };
}

async function synchronizeStudentBadges(studentId) {
  await awardBadgesForStudent(db, studentId);
  return getStudentBadgeData(db, studentId);
}

module.exports = {
  awardBadgesForStudent,
  getStudentBadgeData,
  synchronizeStudentBadges,
};