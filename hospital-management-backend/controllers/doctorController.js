const db = require("../config/db");

exports.getDoctors = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const { specialization } = req.query;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 100; // Increased default limit for convenience
    const offset = (page - 1) * limit;

    let sql = "SELECT * FROM doctors WHERE hospital_id = ?";
    const value = [hospitalId];

    if (specialization) {
      sql += " AND specialization LIKE ?";
      value.push(`%${specialization}%`);
    }
    sql += " ORDER BY id DESC LIMIT ? OFFSET ?";
    value.push(limit, offset);

    const [rows] = await db.query(sql, value);
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getDoctorById = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      "SELECT * FROM doctors WHERE id = ? AND hospital_id = ?",
      [req.params.id, hospitalId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "No doctor found with this ID" });
    }
    return res.status(200).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.addDoctor = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const {
      name,
      specialization,
      qualification,
      experience,
      phone,
      email,
      consultation_fee,
    } = req.body;

    const [result] = await db.query(
      `INSERT INTO doctors
      (name, specialization, qualification, experience, phone, email, consultation_fee, hospital_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        specialization,
        qualification,
        experience,
        phone,
        email,
        consultation_fee || 500.0,
        hospitalId,
      ]
    );

    return res.status(201).json({
      message: "Doctor added successfully",
      doctorId: result.insertId,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.updateDoctor = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const {
      name,
      specialization,
      qualification,
      experience,
      phone,
      email,
      consultation_fee,
    } = req.body;

    const [result] = await db.query(
      `UPDATE doctors SET
       name = ?,
       specialization = ?,
       qualification = ?,
       experience = ?,
       phone = ?,
       email = ?,
       consultation_fee = ?
       WHERE id = ? AND hospital_id = ?`,
      [
        name,
        specialization,
        qualification,
        experience,
        phone,
        email,
        consultation_fee,
        req.params.id,
        hospitalId,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    return res.status(200).json({
      message: "Doctor updated successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.deleteDoctor = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [result] = await db.query(
      "DELETE FROM doctors WHERE id = ? AND hospital_id = ?",
      [req.params.id, hospitalId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    return res.status(200).json({
      message: "Doctor deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};