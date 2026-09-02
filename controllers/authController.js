const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const db = require("../config/database");

exports.login = async (req, res) => {
  try {
    const { student_number, password } = req.body;

    const [rows] = await db.query(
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
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Server error.",
    });
  }
};