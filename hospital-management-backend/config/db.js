const mysql = require("mysql2");
require("dotenv").config();

let pool;

if (process.env.DATABASE_URL) {
  // Support cloud database connection URLs (e.g., Railway, Render, TiDB)
  const isSsl = process.env.DB_SSL !== "false";
  pool = mysql.createPool({
    uri: process.env.DATABASE_URL,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ...(isSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
} else {
  // Support individual host/port/credentials
  const poolConfig = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "hospital_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };

  if (process.env.DB_SSL === "true") {
    poolConfig.ssl = { rejectUnauthorized: false };
  }

  pool = mysql.createPool(poolConfig);
}

pool.getConnection((err, conn) => {
  if (err) {
    console.error("❌ MySQL Connection Failed:", err.message);
  } else {
    console.log("✅ MySQL Connected successfully via Connection Pool");
    conn.release();
  }
});

module.exports = pool.promise();