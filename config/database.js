const mysql = require("mysql2/promise");
require("dotenv").config();

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "sipnayan_db",
  port: Number(process.env.DB_PORT) || 3306,

  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 25,
  queueLimit: 100,
  connectTimeout: 10000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  maxIdle: 5,
  idleTimeout: 60000,
});

db.on("connection", (conn) => {
  // Kill queries stuck on locks instead of holding a pool slot forever
  conn.query("SET SESSION innodb_lock_wait_timeout = 15, SESSION wait_timeout = 600");
});

db.on("error", (error) => {
  console.error("Database pool error:", error);
});

module.exports = db;