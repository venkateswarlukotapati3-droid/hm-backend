const db = require("../config/db");

exports.getDashboard = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;

    const [doctorRows] = await db.query(
      "SELECT COUNT(*) AS totalDoctors FROM doctors WHERE hospital_id = ?",
      [hospitalId]
    );

    const [patientRows] = await db.query(
      "SELECT COUNT(*) AS totalPatients FROM patients WHERE hospital_id = ?",
      [hospitalId]
    );

    const [appointmentRows] = await db.query(
      "SELECT COUNT(*) AS totalAppointments FROM appointments WHERE hospital_id = ?",
      [hospitalId]
    );

    const [completedRows] = await db.query(
      "SELECT COUNT(*) AS completedAppointments FROM appointments WHERE status='Completed' AND hospital_id = ?",
      [hospitalId]
    );

    const [pendingRows] = await db.query(
      "SELECT COUNT(*) AS pendingAppointments FROM appointments WHERE status='Pending' AND hospital_id = ?",
      [hospitalId]
    );

    const [revenueRows] = await db.query(
      "SELECT IFNULL(SUM(total_amount),0) AS totalRevenue FROM bills WHERE payment_status='Paid' AND hospital_id = ?",
      [hospitalId]
    );

    res.status(200).json({
      totalDoctors: doctorRows[0].totalDoctors,
      totalPatients: patientRows[0].totalPatients,
      totalAppointments: appointmentRows[0].totalAppointments,
      completedAppointments: completedRows[0].completedAppointments,
      pendingAppointments: pendingRows[0].pendingAppointments,
      totalRevenue: revenueRows[0].totalRevenue,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// Doctor Dashboard
exports.getDoctorDashboard = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const doctorId = req.params.doctorId;

    const [doctor] = await db.query(
      "SELECT name, specialization FROM doctors WHERE id = ? AND hospital_id = ?",
      [doctorId, hospitalId]
    );

    if (doctor.length === 0) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    const [today] = await db.query(
      `SELECT COUNT(*) AS todayAppointments
       FROM appointments
       WHERE doctor_id = ? AND hospital_id = ? AND appointment_date = CURDATE()`,
      [doctorId, hospitalId]
    );

    const [completed] = await db.query(
      `SELECT COUNT(*) AS completedAppointments
       FROM appointments
       WHERE doctor_id = ? AND hospital_id = ? AND status='Completed'`,
      [doctorId, hospitalId]
    );

    const [pending] = await db.query(
      `SELECT COUNT(*) AS pendingAppointments
       FROM appointments
       WHERE doctor_id = ? AND hospital_id = ? AND status='Pending'`,
      [doctorId, hospitalId]
    );

    res.status(200).json({
      doctor: doctor[0],
      todayAppointments: today[0].todayAppointments,
      completedAppointments: completed[0].completedAppointments,
      pendingAppointments: pending[0].pendingAppointments,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.getRevenue = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `SELECT IFNULL(SUM(total_amount),0) AS totalRevenue
       FROM bills
       WHERE payment_status='Paid' AND hospital_id = ?`,
      [hospitalId]
    );

    res.status(200).json(rows[0]);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.getAppointmentStatus = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `SELECT status, COUNT(*) AS total
       FROM appointments
       WHERE hospital_id = ?
       GROUP BY status`,
      [hospitalId]
    );

    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.getRecentAppointments = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `
      SELECT
        a.id,
        p.name AS patient_name,
        d.name AS doctor_name,
        a.appointment_date,
        a.appointment_time,
        a.status
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      WHERE a.hospital_id = ?
      ORDER BY a.created_at DESC
      LIMIT 10
      `,
      [hospitalId]
    );

    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};