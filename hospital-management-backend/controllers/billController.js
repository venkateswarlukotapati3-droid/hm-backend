const db = require("../config/db");

exports.getBills = async (req, res) => {
  try {
    const [rows] = await db.query(`
            select 
            b.id,
            p.name as patient_name,
            d.name as doctor_name,
            b.consultation_fee,
            b.medicine_fee,
            b.lab_fee,
            b.total_amount,
            b.payment_status,
            b.created_at
            from bills b
            join appointments a on b.appointment_id=a.id
            join patients p on p.id=a.patient_id
            join doctors d on d.id=a.doctor_id
            order by b.created_at desc;
            `);
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getBillsById = async (req, res) => {
  try {
    const [rows] = await db.query(
      `
            select 
            b.id,
            p.name as patient_name,
            d.name as doctor_name,
            b.consultation_fee,
            b.medicine_fee,
            b.lab_fee,
            b.total_amount,
            b.payment_status,
            b.created_at
            from bills b
            join appointments a on b.appointment_id=a.id
            join patients p on p.id=a.patient_id
            join doctors d on d.id=a.doctor_id
            where b.id=?
            `,
      [req.params.id],
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "Bills not found" });
    }
    return res.status(200).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.deleteBill = async (req, res) => {
  try {
    const [result] = await db.query(`delete from bills where id=?`, [
      req.params.id,
    ]);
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
    const [result] = await db.query(
      `update bills set payment_status='Paid' where id=?`,
      [req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Bill not found" });
    }
    return res.status(200).json({ message: "paymment successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.addBill = async (req, res) => {
  try {
    const { appointment_id, consultation_fee, medicine_fee, lab_fee } =
      req.body;
    const totalAmount =
      Number(consultation_fee) + Number(medicine_fee) + Number(lab_fee);
    const [result] = await db.query(
      `
            insert into bills(appointment_id,consultation_fee,medicine_fee,lab_fee,total_amount) values(?,?,?,?,?)
            `,
      [appointment_id, consultation_fee, medicine_fee, lab_fee, totalAmount],
    );
    return res.status(201).json({ message: "Bill successfully created" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.updateBill = async (req, res) => {
  try {
    const {
      appointment_id,
      consultation_fee,
      medicine_fee,
      lab_fee,
      payment_status,
    } = req.body;
    const totalAmount =
      Number(consultation_fee) + Number(medicine_fee) + Number(lab_fee);
    const [result] = await db.query(
      `
            update bills set appointment_id=?,consultation_fee=?,medicine_fee=?,lab_fee=?,total_amount=?,payment_status=? where id=?
            `,
      [
        appointment_id,
        consultation_fee,
        medicine_fee,
        lab_fee,
        totalAmount,
        payment_status,
        req.params.id
      ],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Bill not found" });
    }
    return res.status(200).json({ message: "Bill updated successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
