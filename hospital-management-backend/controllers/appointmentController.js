const db = require("../config/db");

exports.getAppointments = async (req, res) => {
  try {
    const [rows] = await db.query(`
    select 
    a.id,
    p.name as patient_name,
    d.name as doctor_name,
    d.specialization,
    a.appointment_date,
    a.appointment_time,
    a.status,
    a.notes
    from appointments a
    join patients p on a.patient_id=p.id
    join doctors d on a.doctor_id=d.id
    order by a.appointment_date,a.appointment_time;
    `);

    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

exports.getAppointmentById = async (req, res) => {
  try {
    const [rows] = await db.query(
      `
    select 
    a.id,
    p.name as patient_name,
    d.name as doctor_name,
    d.specialization,
    a.appointment_date,
    a.appointment_time,
    a.status,
    a.notes
    from appointments a
    join patients p on a.patient_id=p.id
    join doctors d on a.doctor_id=d.id
    where a.id=?
    order by a.appointment_date,a.appointment_time;
    `,
      [req.params.id],
    );
    if (rows.length === 0) {
      return res.status(404).json({
        message: "appointment not found",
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
    const [rows] = await db.query(
      `select 
      a.id,
      p.name as patient_name,
      a.appointment_date,
      a.appointment_time,
      a.status,
      a.notes
      from appointments a 
      join patients p on a.patient_id=p.id
      where a.doctor_id=?
      order by a.appointment_date,a.appointment_time;
      `,
      [req.params.doctorId],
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
    const [rows] = await db.query(
      `
      select 
      a.id,
      d.name as doctor_name,
      d.specialization,
      a.appointment_date,
      a.appointment_time,
      a.status,
      a.notes
      from appointments a
      join doctors d on a.doctor_id=d.id
      where a.patient_id=?
      order by a.appointment_date,a.appointment_time;
      `,[req.params.patientId]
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
    const { patient_id, doctor_id, appointment_date, appointment_time, notes } =
      req.body;
    const [result] = await db.query(
      `
      insert into appointments
      (patient_id,doctor_id,appointment_date,appointment_time,notes)
      values(?,?,?,?,?);      
      `,
      [patient_id, doctor_id, appointment_date, appointment_time, notes],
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
      update appointments
      set 
      patient_id=?,
      doctor_id=?,
      appointment_date=?,
      appointment_time=?,
      status=?,
      notes=?
      where id=?
      `,[
        patient_id,
        doctor_id,
        appointment_date,
        appointment_time,
        status,
        notes,
        req.params.id
      ],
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

exports.deleteAppointment=async (req,res)=>{
  try{
    const [result]=await db.query(`
      delete from appointments where id=?
      `,[req.params.id])
    if(result.affectedRows===0){
      return res.status(404).json({
        message:"Appointment not found"
      })
    }
    return res.status(200).json({
      message:"Appointment deleted successfully"
    })
  }catch(err){
    return res.status(500).json({
      message:err.message
    })
  }
}