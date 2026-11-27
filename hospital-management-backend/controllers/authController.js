const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

/**
 * Generate a unique, human-friendly hospital code (e.g. CITY-4821)
 */
function generateHospitalCode(name) {
  const prefix = (name || "HOSP")
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 4)
    .toUpperCase() || "HOSP";
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${randomSuffix}`;
}

exports.register = async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    adminSecret,
    hospitalName,
    hospitalAddress,
    hospitalPhone,
    hospitalCode,
  } = req.body;

  let userRole = (role || "receptionist").toLowerCase();

  // Security Protection: Restrict Administrator Registration
  if (userRole === "admin") {
    const validAdminKey = process.env.ADMIN_SECRET_KEY || "hospital_admin_secret_2025";
    if (!adminSecret || adminSecret !== validAdminKey) {
      return res.status(403).json({
        message:
          "Unauthorized: Invalid or missing Admin Security Passcode. Unauthorized users cannot register as an Administrator.",
      });
    }
  }

  try {
    const [existingUsers] = await db.query("SELECT id FROM users WHERE email=?", [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({
        message: "User with this email already exists. Please login instead.",
      });
    }

    let assignedHospitalId = 1;
    let assignedHospitalName = "City General Hospital";
    let assignedHospitalCode = "CITY-HOSP-001";

    if (userRole === "admin") {
      // Admin is registering: either creating a new hospital or joining default
      if (hospitalName && hospitalName.trim()) {
        const cleanName = hospitalName.trim();
        const code = generateHospitalCode(cleanName);

        const [hospResult] = await db.query(
          "INSERT INTO hospitals (name, code, address, phone) VALUES (?, ?, ?, ?)",
          [cleanName, code, hospitalAddress || "", hospitalPhone || ""]
        );

        assignedHospitalId = hospResult.insertId;
        assignedHospitalName = cleanName;
        assignedHospitalCode = code;
      } else {
        // Fallback to first existing hospital
        const [defaultHosp] = await db.query("SELECT id, name, code FROM hospitals ORDER BY id ASC LIMIT 1");
        if (defaultHosp.length > 0) {
          assignedHospitalId = defaultHosp[0].id;
          assignedHospitalName = defaultHosp[0].name;
          assignedHospitalCode = defaultHosp[0].code;
        }
      }
    } else {
      // Staff member registering (doctor, receptionist)
      if (hospitalCode && hospitalCode.trim()) {
        const cleanCode = hospitalCode.trim().toUpperCase();
        const [foundHosp] = await db.query(
          "SELECT id, name, code FROM hospitals WHERE UPPER(code) = ? OR UPPER(name) = ?",
          [cleanCode, cleanCode]
        );

        if (foundHosp.length === 0) {
          return res.status(400).json({
            message: `Hospital with code "${hospitalCode}" was not found. Please contact your Hospital Administrator for the exact code.`,
          });
        }

        assignedHospitalId = foundHosp[0].id;
        assignedHospitalName = foundHosp[0].name;
        assignedHospitalCode = foundHosp[0].code;
      } else {
        // Fallback to primary hospital
        const [defaultHosp] = await db.query("SELECT id, name, code FROM hospitals ORDER BY id ASC LIMIT 1");
        if (defaultHosp.length > 0) {
          assignedHospitalId = defaultHosp[0].id;
          assignedHospitalName = defaultHosp[0].name;
          assignedHospitalCode = defaultHosp[0].code;
        }
      }
    }

    const hash = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO users (name, email, password, role, hospital_id) VALUES (?, ?, ?, ?, ?)",
      [name, email, hash, userRole, assignedHospitalId]
    );

    return res.status(201).json({
      message: `Registration successful for ${assignedHospitalName}! Please sign in.`,
      hospitalName: assignedHospitalName,
      hospitalCode: assignedHospitalCode,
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
      `SELECT u.*, h.name AS hospital_name, h.code AS hospital_code, h.address AS hospital_address, h.phone AS hospital_phone
       FROM users u
       LEFT JOIN hospitals h ON u.hospital_id = h.id
       WHERE u.email = ?`,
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

    const hospitalId = user.hospital_id || 1;
    const hospitalName = user.hospital_name || "General Hospital";
    const hospitalCode = user.hospital_code || "";

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        hospital_id: hospitalId,
        hospital_name: hospitalName,
        hospital_code: hospitalCode,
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
        hospital_id: hospitalId,
        hospital_name: hospitalName,
        hospital_code: hospitalCode,
        hospital_address: user.hospital_address || "",
        hospital_phone: user.hospital_phone || "",
      },
    });
  } catch (err) {
    console.error("Login Error:", err);
    return res.status(500).json({
      message: err.message || "Login failed due to a server error.",
    });
  }
};

// Public endpoint to verify a hospital code during staff registration
exports.verifyHospitalCode = async (req, res) => {
  try {
    const { code } = req.params;
    const cleanCode = (code || "").trim().toUpperCase();

    const [rows] = await db.query(
      "SELECT id, name, code, address FROM hospitals WHERE UPPER(code) = ?",
      [cleanCode]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        valid: false,
        message: `No hospital found with code "${code}".`,
      });
    }

    return res.status(200).json({
      valid: true,
      hospital: rows[0],
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};