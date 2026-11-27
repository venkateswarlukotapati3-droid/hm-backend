const db = require("../config/db");

exports.getAppointments = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `
      SELECT 
        a.id,
        a.patient_id,
        a.doctor_id,
        p.name AS patient_name,
        d.name AS doctor_name,
        d.specialization,
        a.appointment_date,
        a.appointment_time,
        a.status,
        a.notes
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      WHERE a.hospital_id = ?
      ORDER BY a.appointment_date DESC, a.appointment_time DESC
      `,
      [hospitalId]
    );

    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.getAppointmentById = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `
      SELECT 
        a.id,
        a.patient_id,
        a.doctor_id,
        p.name AS patient_name,
        d.name AS doctor_name,
        d.specialization,
        a.appointment_date,
        a.appointment_time,
        a.status,
        a.notes
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      WHERE a.id = ? AND a.hospital_id = ?
      ORDER BY a.appointment_date, a.appointment_time
      `,
      [req.params.id, hospitalId]
    );
    if (rows.length === 0) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    return res.status(200).json(rows[0]);
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.getAppointmentsByDoctor = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `SELECT 
        a.id,
        p.name AS patient_name,
        a.appointment_date,
        a.appointment_time,
        a.status,
        a.notes
      FROM appointments a 
      JOIN patients p ON a.patient_id = p.id
      WHERE a.doctor_id = ? AND a.hospital_id = ?
      ORDER BY a.appointment_date, a.appointment_time
      `,
      [req.params.doctorId, hospitalId]
    );
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.getAppointmentsByPatient = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `
      SELECT 
        a.id,
        d.name AS doctor_name,
        d.specialization,
        a.appointment_date,
        a.appointment_time,
        a.status,
        a.notes
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      WHERE a.patient_id = ? AND a.hospital_id = ?
      ORDER BY a.appointment_date, a.appointment_time
      `,
      [req.params.patientId, hospitalId]
    );
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.addAppointment = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const { patient_id, doctor_id, appointment_date, appointment_time, notes } =
      req.body;

    const [result] = await db.query(
      `
      INSERT INTO appointments
      (patient_id, doctor_id, appointment_date, appointment_time, notes, hospital_id)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [patient_id, doctor_id, appointment_date, appointment_time, notes, hospitalId]
    );

    return res.status(201).json({
      message: "Appointment booked successfully",
      appointmentId: result.insertId,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.updateAppointment = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const {
      patient_id,
      doctor_id,
      appointment_date,
      appointment_time,
      status,
      notes,
    } = req.body;

    const [result] = await db.query(
      `
      UPDATE appointments
      SET 
        patient_id = ?,
        doctor_id = ?,
        appointment_date = ?,
        appointment_time = ?,
        status = ?,
        notes = ?
      WHERE id = ? AND hospital_id = ?
      `,
      [
        patient_id,
        doctor_id,
        appointment_date,
        appointment_time,
        status,
        notes,
        req.params.id,
        hospitalId,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    return res.status(200).json({
      message: "Appointment updated successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.deleteAppointment = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [result] = await db.query(
      "DELETE FROM appointments WHERE id = ? AND hospital_id = ?",
      [req.params.id, hospitalId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    return res.status(200).json({
      message: "Appointment deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};