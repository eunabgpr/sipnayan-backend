require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

const db = require("./config/database");

const authRoutes = require("./routes/authRoutes");
const practiceQuestionRoutes = require(
  "./routes/practiceQuestionRoutes"
);
const practiceRoutes = require(
  "./routes/practiceRoutes"
);

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

// Teacher question CRUD
app.use(
  "/api/practice-questions",
  practiceQuestionRoutes
);

// Student practice, submission, and progress
app.use(
  "/api/practice",
  practiceRoutes
);

app.get("/", (req, res) => {
  res.send("Sipnayan API Running 🚀");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});