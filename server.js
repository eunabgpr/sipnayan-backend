process.env.UV_THREADPOOL_SIZE = process.env.UV_THREADPOOL_SIZE || "16";

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");

const adminRoutes = require("./routes/adminRoutes");

const db = require("./config/database");
const { uploadsRoot } = require("./config/reviewerUpload");

const teacherRoutes = require("./routes/teacherRoutes");
const authRoutes = require("./routes/authRoutes");
const practiceRoutes = require("./routes/practiceRoutes");
const practiceQuestionRoutes = require("./routes/practiceQuestionRoutes");
const teacherQuizRoutes = require("./routes/teacherQuizRoutes");
const studentQuizRoutes = require("./routes/studentQuizRoutes");
const reviewerRoutes = require("./routes/reviewerRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const studentBadgeRoutes = require("./routes/studentBadgeRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth/login", (req, res, next) => {
  res.setTimeout(15000, () => {
    if (!res.headersSent) {
      res.status(503).json({ message: "Server is busy. Please try again." });
    }
  });
  next();
});

app.use("/uploads", express.static(uploadsRoot));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/practice", practiceRoutes);
app.use("/api/practice-questions", practiceQuestionRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/teacher", teacherQuizRoutes);
app.use("/api/quizzes", studentQuizRoutes);
app.use("/api/reviewers", reviewerRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/students", studentBadgeRoutes);

app.get("/", (req, res) => {
  res.send("XNLS API Running 🚀");
});

app.get("/healthz", (req, res) => {
  res.status(200).json({
    message: "XNLS backend is alive.",
  });
});


app.get("/health", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT 1 AS status");

    return res.status(200).json({
      message: "Database connected successfully!",
      database: rows,
    });
  } catch (error) {
    console.error("Database health-check error:", error);

    return res.status(500).json({
      message: "Database connection failed.",
      error: error.message,
    });
  }
});

app.use((error, req, res, next) => {
  console.error("Unhandled server error:", error);

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message: "Image upload failed.",
      error:
        error.code === "LIMIT_FILE_SIZE"
          ? "Each image must not exceed 5 MB."
          : error.code === "LIMIT_FILE_COUNT"
            ? "A reviewer accepts up to 5 images per upload."
            : error.message,
    });
  }

  if (error) {
    return res.status(400).json({
      message: "The request could not be processed.",
      error: error.message,
    });
  }

  next();
});

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  process.exit(1);
});
