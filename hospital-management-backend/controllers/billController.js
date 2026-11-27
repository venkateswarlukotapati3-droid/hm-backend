const db = require("../config/db");

exports.getBills = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `
      SELECT 
        b.id,
        b.appointment_id,
        p.name AS patient_name,
        d.name AS doctor_name,
        b.consultation_fee,
        b.medicine_fee,
        b.lab_fee,
        b.total_amount,
        b.payment_status,
        b.created_at
      FROM bills b
      JOIN appointments a ON b.appointment_id = a.id
      JOIN patients p ON p.id = a.patient_id
      JOIN doctors d ON d.id = a.doctor_id
      WHERE b.hospital_id = ?
      ORDER BY b.created_at DESC;
      `,
      [hospitalId]
    );
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getBillsById = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `
      SELECT 
        b.id,
        b.appointment_id,
        p.name AS patient_name,
        d.name AS doctor_name,
        b.consultation_fee,
        b.medicine_fee,
        b.lab_fee,
        b.total_amount,
        b.payment_status,
        b.created_at
      FROM bills b
      JOIN appointments a ON b.appointment_id = a.id
      JOIN patients p ON p.id = a.patient_id
      JOIN doctors d ON d.id = a.doctor_id
      WHERE b.id = ? AND b.hospital_id = ?
      `,
      [req.params.id, hospitalId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "Bill not found" });
    }
    return res.status(200).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.deleteBill = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [result] = await db.query(
      "DELETE FROM bills WHERE id = ? AND hospital_id = ?",
      [req.params.id, hospitalId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Bill not found" });
    }
    return res.status(200).json({ message: "Bill deleted successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.payBill = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [result] = await db.query(
      "UPDATE bills SET payment_status = 'Paid' WHERE id = ? AND hospital_id = ?",
      [req.params.id, hospitalId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Bill not found" });
    }
    return res.status(200).json({ message: "Payment recorded successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.addBill = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const { appointment_id, consultation_fee, medicine_fee, lab_fee } = req.body;
    const totalAmount =
      Number(consultation_fee || 0) + Number(medicine_fee || 0) + Number(lab_fee || 0);

    const [result] = await db.query(
      `
      INSERT INTO bills (appointment_id, consultation_fee, medicine_fee, lab_fee, total_amount, hospital_id)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [appointment_id, consultation_fee || 0, medicine_fee || 0, lab_fee || 0, totalAmount, hospitalId]
    );
    return res.status(201).json({ message: "Bill successfully created", billId: result.insertId });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.updateBill = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const {
      appointment_id,
      consultation_fee,
      medicine_fee,
      lab_fee,
      payment_status,
    } = req.body;
    const totalAmount =
      Number(consultation_fee || 0) + Number(medicine_fee || 0) + Number(lab_fee || 0);

    const [result] = await db.query(
      `
      UPDATE bills 
      SET appointment_id = ?, consultation_fee = ?, medicine_fee = ?, lab_fee = ?, total_amount = ?, payment_status = ? 
      WHERE id = ? AND hospital_id = ?
      `,
      [
        appointment_id,
        consultation_fee,
        medicine_fee,
        lab_fee,
        totalAmount,
        payment_status,
        req.params.id,
        hospitalId,
      ]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Bill not found" });
    }
    return res.status(200).json({ message: "Bill updated successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
