require("dotenv").config();

const express = require("express");
const cors = require("cors");

const db = require("./config/database");
const path = require("path");

const teacherRoutes = require("./routes/teacherRoutes");

const authRoutes = require("./routes/authRoutes");
const practiceRoutes = require("./routes/practiceRoutes");
const practiceQuestionRoutes = require(
  "./routes/practiceQuestionRoutes"
);

const teacherQuizRoutes = require(
  "./routes/teacherQuizRoutes"
);

const studentQuizRoutes = require(
  "./routes/studentQuizRoutes"
);

const app = express();



app.use(cors());
app.use(express.json());

app.use(
  "/uploads",
  express.static(
    path.join(
      __dirname,
      "uploads"
    )
  )
);

app.use("/api/auth", authRoutes);

// Student practice routes
app.use("/api/practice", practiceRoutes);

// Teacher practice-question CRUD routes
app.use(
  "/api/practice-questions",
  practiceQuestionRoutes
);

app.use("/api/teacher", teacherRoutes);

app.use(
  "/api/teacher",
  teacherQuizRoutes
);

app.use(
  "/api/quizzes",
  studentQuizRoutes
);

app.get("/", (req, res) => {
  res.send("Sipnayan API Running 🚀");
});



app.get("/health", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT 1 AS status"
    );

    return res.status(200).json({
      message: "Database connected successfully!",
      database: rows,
    });
  } catch (error) {
    console.error(
      "Database health-check error:",
      error
    );

    return res.status(500).json({
      message: "Database connection failed.",
      error: error.message,
    });
  }
});

const PORT = process.env.PORT || 3000;

app.use(
  (
    error,
    req,
    res,
    next
  ) => {
    console.error(
      "Unhandled server error:",
      error
    );

    if (
      error instanceof
      require("multer").MulterError
    ) {
      return res.status(400).json({
        message:
          "Image upload failed.",
        error:
          error.code ===
          "LIMIT_FILE_SIZE"
            ? "The image must not exceed 5 MB."
            : error.message,
      });
    }

    if (error) {
      return res.status(400).json({
        message:
          "The request could not be processed.",
        error: error.message,
      });
    }

    next();
  }
);

app.listen(PORT, () => {
  console.log(
    `🚀 Server running on http://localhost:${PORT}`
  );
});