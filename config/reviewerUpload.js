const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploadsRoot = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, "..", "uploads");

const reviewerUploadDirectory = path.join(uploadsRoot, "reviewers");

fs.mkdirSync(reviewerUploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, reviewerUploadDirectory);
  },
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const originalBaseName = path
      .basename(file.originalname, extension)
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60);

    const uniquePart = `${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}`;

    callback(
      null,
      `${uniquePart}-${originalBaseName || "reviewer-image"}${extension}`
    );
  },
});

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const reviewerImageUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
  },
  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return callback(
        new Error("Only JPG, PNG, WEBP, and GIF images are allowed.")
      );
    }

    callback(null, true);
  },
});

module.exports = {
  reviewerImageUpload,
  reviewerUploadDirectory,
  uploadsRoot,
};
