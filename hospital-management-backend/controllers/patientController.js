const db = require("../config/db");

exports.getPatients = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      "SELECT * FROM patients WHERE hospital_id = ? ORDER BY id DESC",
      [hospitalId]
    );

    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.getPatientById = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      "SELECT * FROM patients WHERE id = ? AND hospital_id = ?",
      [req.params.id, hospitalId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Patient not found",
      });
    }

    return res.status(200).json(rows[0]);
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.addPatient = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const {
      name,
      age,
      gender,
      phone,
      email,
      blood_group,
      address,
    } = req.body;

    const [result] = await db.query(
      `INSERT INTO patients
      (name, age, gender, phone, email, blood_group, address, hospital_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, age, gender, phone, email, blood_group, address, hospitalId]
    );

    return res.status(201).json({
      message: "Patient added successfully",
      patientId: result.insertId,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.updatePatient = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const {
      name,
      age,
      gender,
      phone,
      email,
      blood_group,
      address,
    } = req.body;

    const [result] = await db.query(
      `UPDATE patients
       SET
       name = ?,
       age = ?,
       gender = ?,
       phone = ?,
       email = ?,
       blood_group = ?,
       address = ?
       WHERE id = ? AND hospital_id = ?`,
      [
        name,
        age,
        gender,
        phone,
        email,
        blood_group,
        address,
        req.params.id,
        hospitalId,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Patient not found",
      });
    }

    return res.status(200).json({
      message: "Patient updated successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.deletePatient = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [result] = await db.query(
      "DELETE FROM patients WHERE id = ? AND hospital_id = ?",
      [req.params.id, hospitalId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Patient not found",
      });
    }

    return res.status(200).json({
      message: "Patient deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};