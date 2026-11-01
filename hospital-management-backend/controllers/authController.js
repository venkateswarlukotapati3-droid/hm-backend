const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
  const { name, email, password, role, adminSecret } = req.body;
  let userRole = (role || "receptionist").toLowerCase();

  // Security Protection: Restrict Administrator Registration
  if (userRole === "admin") {
    const validAdminKey = process.env.ADMIN_SECRET_KEY || "hospital_admin_secret_2025";
    if (!adminSecret || adminSecret !== validAdminKey) {
      return res.status(403).json({
        message: "Unauthorized: Invalid or missing Admin Security Passcode. Unauthorized users cannot register as an Administrator.",
      });
    }
  }

  try {
    // Automatically alter column type if it was defined as a narrow ENUM or small VARCHAR
    try {
      await db.query("ALTER TABLE users MODIFY COLUMN role VARCHAR(50) NOT NULL DEFAULT 'receptionist'");
    } catch (alterErr) {
      console.log("Note on ALTER TABLE role:", alterErr.message);
    }

    const hash = await bcrypt.hash(password, 10);
    const [rows] = await db.query("SELECT * FROM users WHERE email=?", [email]);

    if (rows.length > 0) {
      return res.status(400).json({
        message: "User with this email already exists. Please login instead.",
      });
    }

    try {
      await db.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [name, email, hash, userRole]
      );
    } catch (insertErr) {
      // Fallback if DB table strictly restricts ENUM values
      if (insertErr.code === "WARN_DATA_TRUNCATED" || insertErr.message.includes("Data truncated")) {
        userRole = "receptionist";
        await db.query(
          "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
          [name, email, hash, userRole]
        );
      } else {
        throw insertErr;
      }
    }

    return res.status(201).json({
      message: "User registered successfully! Please login.",
    });
  } catch (err) {
    console.error("Register Error:", err);
    return res.status(500).json({
      message: err.message || "Registration failed due to a server error.",
    });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET || "default_jwt_secret",
      {
        expiresIn: "30d",
      }
    );

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login Error:", err);
    return res.status(500).json({
      message: err.message || "Login failed due to a server error.",
    });
  }
};