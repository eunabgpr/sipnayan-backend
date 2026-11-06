const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const db = require("../config/database");

const LOGIN_DATABASE_TIMEOUT_MS = 10000;

function createDatabaseTimeoutError() {
  const error = new Error("Database request timed out.");
  error.code = "DB_TIMEOUT";
  return error;
}

async function getConnectionWithTimeout() {
  let timedOut = false;
  let timer;

  const acquisition = db.getConnection().then((connection) => {
    if (timedOut) {
      connection.destroy();
      throw createDatabaseTimeoutError();
    }

    return connection;
  });

  try {
    return await Promise.race([
      acquisition,
      new Promise((resolve, reject) => {
        timer = setTimeout(() => {
          timedOut = true;
          reject(createDatabaseTimeoutError());
        }, LOGIN_DATABASE_TIMEOUT_MS);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function queryWithTimeout(connection, sql, values) {
  let timer;

  try {
    return await Promise.race([
      connection.query(sql, values),
      new Promise((resolve, reject) => {
        timer = setTimeout(() => {
          reject(createDatabaseTimeoutError());
        }, LOGIN_DATABASE_TIMEOUT_MS);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

exports.login = async (req, res) => {
  let connection;

  try {
    const { student_number, password } = req.body;

    if (!student_number || !password) {
      return res.status(400).json({
        message: "Student number and password are required.",
      });
    }

    connection = await getConnectionWithTimeout();

    const [rows] = await queryWithTimeout(
      connection,
      "SELECT * FROM users WHERE student_number = ?",
      [student_number]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        message: "Invalid credentials.",
      });
    }

    const user = rows[0];

    if (user.status !== "Active") {
  return res.status(403).json({
    message: "This account is inactive.",
  });
}

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid credentials.",
      });
    }

    let classes = [];

    if (user.role === "Teacher") {
      const [classRows] = await queryWithTimeout(
        connection,
        `SELECT c.class_id, c.grade_level, c.section, c.school_year
         FROM teacher_classes tc
         INNER JOIN classes c ON c.class_id = tc.class_id
         WHERE tc.teacher_id = ?
         ORDER BY c.school_year DESC, c.grade_level ASC, c.section ASC`,
        [user.user_id]
      );

      classes = classRows.map((row) => ({
        class_id: Number(row.class_id),
        class_name: `${row.grade_level}${
          row.section ? ` - ${row.section}` : ""
        }`,
        grade_level: row.grade_level,
        section: row.section,
        school_year: row.school_year,
      }));
    }

    // 👇 THIS IS WHERE THE TOKEN IS CREATED
    const token = jwt.sign(
      {
        user_id: user.user_id,
        role: user.role,
        class_id: user.class_id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        user_id: user.user_id,
        student_number: user.student_number,
        full_name: user.full_name,
        role: user.role,
        class_id: user.class_id,
        classes,
      },
    });
  } catch (error) {
    console.error(error);

    if (error.code === "DB_TIMEOUT" || error.code === "ETIMEDOUT") {
      if (connection && error.code === "DB_TIMEOUT") {
        connection.destroy();
        connection = null;
      }

      return res.status(503).json({
        message: "The database is temporarily unavailable. Please try again.",
      });
    }

    return res.status(500).json({
      message: "Server error.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};