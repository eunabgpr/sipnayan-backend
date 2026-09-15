-- Migration: many-to-many teacher-to-class assignments
-- Run against the sipnayan_db database used by sipnayan-backend.
-- Safe to re-run: uses IF NOT EXISTS / INSERT IGNORE so it will not duplicate data.

CREATE TABLE IF NOT EXISTS teacher_classes (
  teacher_class_id INT AUTO_INCREMENT PRIMARY KEY,
  teacher_id INT NOT NULL,
  class_id INT NOT NULL,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_teacher_class (teacher_id, class_id),
  FOREIGN KEY (teacher_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (class_id) REFERENCES classes(class_id) ON DELETE CASCADE
);

-- Backfill from classes.teacher_id (the previous single-teacher-per-class column).
INSERT IGNORE INTO teacher_classes (teacher_id, class_id)
SELECT c.teacher_id, c.class_id
FROM classes c
WHERE c.teacher_id IS NOT NULL;

-- Backfill from users.class_id for any teacher whose single class assignment
-- was stored on the user record instead of (or in addition to) classes.teacher_id.
INSERT IGNORE INTO teacher_classes (teacher_id, class_id)
SELECT u.user_id, u.class_id
FROM users u
WHERE u.role = 'Teacher'
  AND u.class_id IS NOT NULL;

-- No columns are dropped. classes.teacher_id and users.class_id are left in place
-- for backward compatibility with any code that has not migrated yet; the
-- application now treats teacher_classes as the source of truth for teacher
-- assignments and only uses users.class_id for students.
