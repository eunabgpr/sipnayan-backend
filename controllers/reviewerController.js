const fs = require("fs/promises");
const path = require("path");

const db = require("../config/database");
const {
  reviewerUploadDirectory,
} = require("../config/reviewerUpload");

const SUBJECT_TOPICS = {
  Arithmetic: [
    "Basic Operations",
    "Fractions",
    "Decimals",
    "Ratios",
    "Percentages",
  ],
  Algebra: [
    "Variables & Expressions",
    "Linear Equations",
    "Inequalities",
    "Quadratics",
    "Functions",
  ],
  Geometry: [
    "Basic Shapes",
    "Angles",
    "Perimeter",
    "Area",
    "Volume",
    "Coordinate Geometry",
  ],
  "Math Literacy": [
    "Money & Finance",
    "Graphs & Charts",
    "Measurement",
    "Data Interpretation",
    "Time & Schedules",
  ],
};

function parsePositiveInteger(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function parseBoolean(value, fallback = false) {
  if (value === undefined || value === null) return fallback;

  return !(
    value === false ||
    value === 0 ||
    value === "0" ||
    value === "false"
  );
}

function validateSubjectAndTopic(subject, topic) {
  if (!subject || !SUBJECT_TOPICS[subject]) {
    return "Invalid subject.";
  }

  if (!topic || !SUBJECT_TOPICS[subject].includes(topic)) {
    return "Invalid topic for the selected subject.";
  }

  return null;
}

async function teacherOwnsClass(teacherId, classId) {
  const [classes] = await db.query(
    `SELECT c.class_id
     FROM classes c
     INNER JOIN users teacher
       ON teacher.user_id = ?
      AND teacher.role = 'Teacher'
      AND teacher.status = 'Active'
     WHERE c.class_id = ?
       AND (
         c.teacher_id = ?
         OR teacher.class_id = c.class_id
       )`,
    [teacherId, classId, teacherId]
  );

  return classes.length > 0;
}

async function addImagesToReviewers(reviewers) {
  if (reviewers.length === 0) return reviewers;

  const reviewerIds = reviewers.map((reviewer) => reviewer.reviewer_id);
  const placeholders = reviewerIds.map(() => "?").join(", ");

  const [images] = await db.query(
    `SELECT
       image_id,
       reviewer_id,
       image_url,
       image_name,
       caption,
       display_order,
       created_at
     FROM topic_reviewer_images
     WHERE reviewer_id IN (${placeholders})
     ORDER BY display_order ASC, image_id ASC`,
    reviewerIds
  );

  const imagesByReviewer = new Map();

  for (const image of images) {
    if (!imagesByReviewer.has(image.reviewer_id)) {
      imagesByReviewer.set(image.reviewer_id, []);
    }

    imagesByReviewer.get(image.reviewer_id).push(image);
  }

  return reviewers.map((reviewer) => ({
    ...reviewer,
    images: imagesByReviewer.get(reviewer.reviewer_id) || [],
  }));
}

async function removeUploadedFiles(files = []) {
  await Promise.all(
    files.map((file) =>
      fs.unlink(file.path).catch((error) => {
        if (error.code !== "ENOENT") {
          console.error("Remove uploaded image error:", error);
        }
      })
    )
  );
}

async function removeStoredImage(imageUrl) {
  if (!imageUrl) return;

  const filename = path.basename(imageUrl);
  const filePath = path.join(reviewerUploadDirectory, filename);

  await fs.unlink(filePath).catch((error) => {
    if (error.code !== "ENOENT") {
      console.error("Remove reviewer image error:", error);
    }
  });
}

exports.getReviewers = async (req, res) => {
  try {
    const { role, user_id: userId, class_id: studentClassId } = req.user;
    const { class_id, subject, topic, is_published } = req.query;

    let sql = `
      SELECT
        r.reviewer_id,
        r.teacher_id,
        r.class_id,
        r.subject,
        r.topic,
        r.title,
        r.content,
        r.is_published,
        r.created_at,
        r.updated_at,
        u.full_name AS teacher_name,
        c.grade_level,
        c.section,
        c.school_year
      FROM topic_reviewers r
      INNER JOIN users u ON u.user_id = r.teacher_id
      INNER JOIN classes c ON c.class_id = r.class_id
      WHERE 1 = 1
    `;

    const values = [];

    if (role === "Teacher") {
      sql += " AND r.teacher_id = ?";
      values.push(userId);

      if (class_id) {
        const classId = parsePositiveInteger(class_id);

        if (!classId) {
          return res.status(400).json({ message: "Invalid class ID." });
        }

        sql += " AND r.class_id = ?";
        values.push(classId);
      }

      if (is_published !== undefined) {
        sql += " AND r.is_published = ?";
        values.push(parseBoolean(is_published) ? 1 : 0);
      }
    } else {
      if (!studentClassId) {
        return res.status(403).json({
          message: "Your account is not assigned to a class.",
        });
      }

      sql += " AND r.class_id = ? AND r.is_published = TRUE";
      values.push(studentClassId);
    }

    if (subject) {
      sql += " AND r.subject = ?";
      values.push(subject);
    }

    if (topic) {
      sql += " AND r.topic = ?";
      values.push(topic);
    }

    sql += " ORDER BY r.updated_at DESC, r.reviewer_id DESC";

    const [reviewers] = await db.query(sql, values);
    const reviewersWithImages = await addImagesToReviewers(reviewers);

    return res.status(200).json({
      message: "Reviewers retrieved successfully.",
      total: reviewersWithImages.length,
      reviewers: reviewersWithImages,
    });
  } catch (error) {
    console.error("Get reviewers error:", error);

    return res.status(500).json({
      message: "Failed to retrieve reviewers.",
      error: error.message,
    });
  }
};

exports.getReviewerById = async (req, res) => {
  try {
    const reviewerId = parsePositiveInteger(req.params.id);

    if (!reviewerId) {
      return res.status(400).json({ message: "Invalid reviewer ID." });
    }

    const { role, user_id: userId, class_id: studentClassId } = req.user;

    let accessSql = "r.reviewer_id = ?";
    const values = [reviewerId];

    if (role === "Teacher") {
      accessSql += " AND r.teacher_id = ?";
      values.push(userId);
    } else {
      accessSql += " AND r.class_id = ? AND r.is_published = TRUE";
      values.push(studentClassId || 0);
    }

    const [reviewers] = await db.query(
      `SELECT
         r.*,
         u.full_name AS teacher_name,
         c.grade_level,
         c.section,
         c.school_year
       FROM topic_reviewers r
       INNER JOIN users u ON u.user_id = r.teacher_id
       INNER JOIN classes c ON c.class_id = r.class_id
       WHERE ${accessSql}
       LIMIT 1`,
      values
    );

    if (reviewers.length === 0) {
      return res.status(404).json({
        message: "Reviewer not found or you do not have access to it.",
      });
    }

    const [reviewer] = await addImagesToReviewers(reviewers);

    return res.status(200).json({ reviewer });
  } catch (error) {
    console.error("Get reviewer error:", error);

    return res.status(500).json({
      message: "Failed to retrieve the reviewer.",
      error: error.message,
    });
  }
};

exports.createReviewer = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const {
      class_id,
      subject,
      topic,
      title,
      content,
      is_published = false,
    } = req.body;

    const classId = parsePositiveInteger(class_id);

    if (!classId || !title?.trim() || !content?.trim()) {
      return res.status(400).json({
        message: "Class, title, and content are required.",
      });
    }

    const validationError = validateSubjectAndTopic(subject, topic);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    if (!(await teacherOwnsClass(teacherId, classId))) {
      return res.status(403).json({
        message: "Class not found or you do not have access to it.",
      });
    }

    const [result] = await db.query(
      `INSERT INTO topic_reviewers (
         teacher_id,
         class_id,
         subject,
         topic,
         title,
         content,
         is_published
       ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        teacherId,
        classId,
        subject,
        topic,
        title.trim(),
        content.trim(),
        parseBoolean(is_published) ? 1 : 0,
      ]
    );

    return res.status(201).json({
      message: "Reviewer created successfully.",
      reviewer_id: result.insertId,
    });
  } catch (error) {
    console.error("Create reviewer error:", error);

    return res.status(500).json({
      message: "Failed to create the reviewer.",
      error: error.message,
    });
  }
};

exports.updateReviewer = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const reviewerId = parsePositiveInteger(req.params.id);

    if (!reviewerId) {
      return res.status(400).json({ message: "Invalid reviewer ID." });
    }

    const [existingRows] = await db.query(
      `SELECT *
       FROM topic_reviewers
       WHERE reviewer_id = ?
         AND teacher_id = ?`,
      [reviewerId, teacherId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({
        message: "Reviewer not found or you do not have access to it.",
      });
    }

    const existing = existingRows[0];
    const classId = parsePositiveInteger(
      req.body.class_id ?? existing.class_id
    );
    const subject = req.body.subject ?? existing.subject;
    const topic = req.body.topic ?? existing.topic;
    const title = req.body.title ?? existing.title;
    const content = req.body.content ?? existing.content;
    const isPublished = parseBoolean(
      req.body.is_published,
      Boolean(existing.is_published)
    );

    if (!classId || !String(title).trim() || !String(content).trim()) {
      return res.status(400).json({
        message: "Class, title, and content are required.",
      });
    }

    const validationError = validateSubjectAndTopic(subject, topic);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    if (!(await teacherOwnsClass(teacherId, classId))) {
      return res.status(403).json({
        message: "Class not found or you do not have access to it.",
      });
    }

    await db.query(
      `UPDATE topic_reviewers
       SET
         class_id = ?,
         subject = ?,
         topic = ?,
         title = ?,
         content = ?,
         is_published = ?
       WHERE reviewer_id = ?
         AND teacher_id = ?`,
      [
        classId,
        subject,
        topic,
        String(title).trim(),
        String(content).trim(),
        isPublished ? 1 : 0,
        reviewerId,
        teacherId,
      ]
    );

    return res.status(200).json({
      message: "Reviewer updated successfully.",
    });
  } catch (error) {
    console.error("Update reviewer error:", error);

    return res.status(500).json({
      message: "Failed to update the reviewer.",
      error: error.message,
    });
  }
};

exports.deleteReviewer = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const reviewerId = parsePositiveInteger(req.params.id);

    if (!reviewerId) {
      return res.status(400).json({ message: "Invalid reviewer ID." });
    }

    const [images] = await db.query(
      `SELECT i.image_url
       FROM topic_reviewer_images i
       INNER JOIN topic_reviewers r
         ON r.reviewer_id = i.reviewer_id
       WHERE r.reviewer_id = ?
         AND r.teacher_id = ?`,
      [reviewerId, teacherId]
    );

    const [result] = await db.query(
      `DELETE FROM topic_reviewers
       WHERE reviewer_id = ?
         AND teacher_id = ?`,
      [reviewerId, teacherId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Reviewer not found or you do not have access to it.",
      });
    }

    await Promise.all(
      images.map((image) => removeStoredImage(image.image_url))
    );

    return res.status(200).json({
      message: "Reviewer deleted successfully.",
    });
  } catch (error) {
    console.error("Delete reviewer error:", error);

    return res.status(500).json({
      message: "Failed to delete the reviewer.",
      error: error.message,
    });
  }
};

exports.uploadReviewerImages = async (req, res) => {
  const uploadedFiles = req.files || [];
  let connection;

  try {
    const teacherId = req.user.user_id;
    const reviewerId = parsePositiveInteger(req.params.id);

    if (!reviewerId) {
      await removeUploadedFiles(uploadedFiles);
      return res.status(400).json({ message: "Invalid reviewer ID." });
    }

    if (uploadedFiles.length === 0) {
      return res.status(400).json({
        message: "Select at least one image.",
      });
    }

    const [reviewers] = await db.query(
      `SELECT reviewer_id
       FROM topic_reviewers
       WHERE reviewer_id = ?
         AND teacher_id = ?`,
      [reviewerId, teacherId]
    );

    if (reviewers.length === 0) {
      await removeUploadedFiles(uploadedFiles);
      return res.status(404).json({
        message: "Reviewer not found or you do not have access to it.",
      });
    }

    const captionInput = req.body.caption;
    const captions = Array.isArray(captionInput)
      ? captionInput
      : captionInput
        ? [captionInput]
        : [];

    connection = await db.getConnection();
    await connection.beginTransaction();

    const [orderRows] = await connection.query(
      `SELECT COALESCE(MAX(display_order), -1) AS max_order
       FROM topic_reviewer_images
       WHERE reviewer_id = ?
       FOR UPDATE`,
      [reviewerId]
    );

    const firstOrder = Number(orderRows[0].max_order) + 1;
    const createdImages = [];

    for (let index = 0; index < uploadedFiles.length; index += 1) {
      const file = uploadedFiles[index];
      const imageUrl = `/uploads/reviewers/${file.filename}`;
      const caption = captions[index]?.trim() || null;
      const displayOrder = firstOrder + index;

      const [result] = await connection.query(
        `INSERT INTO topic_reviewer_images (
           reviewer_id,
           image_url,
           image_name,
           caption,
           display_order
         ) VALUES (?, ?, ?, ?, ?)`,
        [
          reviewerId,
          imageUrl,
          file.originalname,
          caption,
          displayOrder,
        ]
      );

      createdImages.push({
        image_id: result.insertId,
        image_url: imageUrl,
        image_name: file.originalname,
        caption,
        display_order: displayOrder,
      });
    }

    await connection.commit();
    connection.release();
    connection = null;

    return res.status(201).json({
      message: "Reviewer images uploaded successfully.",
      images: createdImages,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }

    await removeUploadedFiles(uploadedFiles);
    console.error("Upload reviewer images error:", error);

    return res.status(500).json({
      message: "Failed to upload reviewer images.",
      error: error.message,
    });
  }
};

exports.deleteReviewerImage = async (req, res) => {
  try {
    const teacherId = req.user.user_id;
    const reviewerId = parsePositiveInteger(req.params.id);
    const imageId = parsePositiveInteger(req.params.imageId);

    if (!reviewerId || !imageId) {
      return res.status(400).json({ message: "Invalid image request." });
    }

    const [images] = await db.query(
      `SELECT i.image_id, i.image_url
       FROM topic_reviewer_images i
       INNER JOIN topic_reviewers r
         ON r.reviewer_id = i.reviewer_id
       WHERE i.image_id = ?
         AND i.reviewer_id = ?
         AND r.teacher_id = ?`,
      [imageId, reviewerId, teacherId]
    );

    if (images.length === 0) {
      return res.status(404).json({
        message: "Image not found or you do not have access to it.",
      });
    }

    await db.query(
      `DELETE FROM topic_reviewer_images
       WHERE image_id = ?`,
      [imageId]
    );

    await removeStoredImage(images[0].image_url);

    return res.status(200).json({
      message: "Reviewer image deleted successfully.",
    });
  } catch (error) {
    console.error("Delete reviewer image error:", error);

    return res.status(500).json({
      message: "Failed to delete the reviewer image.",
      error: error.message,
    });
  }
};
