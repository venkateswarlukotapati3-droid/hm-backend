const db = require("../config/db");

exports.getDashboard = async (req, res) => {
  try {
    const [doctorRows] = await db.query(
      "SELECT COUNT(*) AS totalDoctors FROM doctors"
    );

    const [patientRows] = await db.query(
      "SELECT COUNT(*) AS totalPatients FROM patients"
    );

    const [appointmentRows] = await db.query(
      "SELECT COUNT(*) AS totalAppointments FROM appointments"
    );

    const [completedRows] = await db.query(
      "SELECT COUNT(*) AS completedAppointments FROM appointments WHERE status='Completed'"
    );

    const [pendingRows] = await db.query(
      "SELECT COUNT(*) AS pendingAppointments FROM appointments WHERE status='Pending'"
    );

    const [revenueRows] = await db.query(
      "SELECT IFNULL(SUM(total_amount),0) AS totalRevenue FROM bills WHERE payment_status='Paid'"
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
    const doctorId = req.params.doctorId;

    const [doctor] = await db.query(
      "SELECT name,specialization FROM doctors WHERE id=?",
      [doctorId]
    );

    if (doctor.length === 0) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    const [today] = await db.query(
      `SELECT COUNT(*) AS todayAppointments
       FROM appointments
       WHERE doctor_id=? AND appointment_date=CURDATE()`,
      [doctorId]
    );

    const [completed] = await db.query(
      `SELECT COUNT(*) AS completedAppointments
       FROM appointments
       WHERE doctor_id=? AND status='Completed'`,
      [doctorId]
    );

    const [pending] = await db.query(
      `SELECT COUNT(*) AS pendingAppointments
       FROM appointments
       WHERE doctor_id=? AND status='Pending'`,
      [doctorId]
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
    const [rows] = await db.query(
      `SELECT IFNULL(SUM(total_amount),0) AS totalRevenue
       FROM bills
       WHERE payment_status='Paid'`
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
    const [rows] = await db.query(
      `SELECT status,COUNT(*) AS total
       FROM appointments
       GROUP BY status`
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
      JOIN patients p ON a.patient_id=p.id
      JOIN doctors d ON a.doctor_id=d.id
      ORDER BY a.created_at DESC
      LIMIT 10
      `
    );

    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};