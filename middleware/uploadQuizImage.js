const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDirectory = path.join(
  __dirname,
  "../uploads/quiz-images"
);

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}

const allowedExtensions = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
];

const allowedMimeTypes = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",

  // Flutter Web may send this.
  "application/octet-stream",
];

const storage = multer.diskStorage({
  destination: (
    req,
    file,
    callback
  ) => {
    callback(null, uploadDirectory);
  },

  filename: (
    req,
    file,
    callback
  ) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    const uniqueName =
      `${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}${extension}`;

    callback(null, uniqueName);
  },
});

const fileFilter = (
  req,
  file,
  callback
) => {
  const extension = path
    .extname(file.originalname)
    .toLowerCase();

  const hasAllowedExtension =
    allowedExtensions.includes(extension);

  const hasAllowedMimeType =
    allowedMimeTypes.includes(
      file.mimetype
    );

  if (
    hasAllowedExtension &&
    hasAllowedMimeType
  ) {
    callback(null, true);
    return;
  }

  callback(
    new Error(
      "Only JPG, JPEG, PNG, and WebP images are allowed."
    )
  );
};

const uploadQuizImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = uploadQuizImage;