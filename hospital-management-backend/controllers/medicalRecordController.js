const db = require("../config/db");
const path = require("path");
const fs = require("fs");
const { generateMedicalRecordPDF } = require("../utils/pdfGenerator");
const { sendMedicalRecordEmail } = require("../utils/emailService");

// Get all medical records
exports.getMedicalRecords = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `
      SELECT
        mr.id,
        mr.patient_id,
        mr.doctor_id,
        p.name AS patient_name,
        p.email AS patient_email,
        p.phone AS patient_phone,
        d.name AS doctor_name,
        d.specialization,
        mr.diagnosis,
        mr.prescription,
        mr.remarks,
        mr.pdf_file,
        mr.email_status,
        mr.created_at
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      JOIN doctors d ON mr.doctor_id = d.id
      WHERE mr.hospital_id = ?
      ORDER BY mr.created_at DESC
      `,
      [hospitalId]
    );

    // Attach full url path to pdf if available
    const records = rows.map((r) => ({
      ...r,
      pdf_url: r.pdf_file ? `/uploads/medical_records/${r.pdf_file}` : null,
    }));

    return res.status(200).json(records);
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

// Get medical record by ID
exports.getMedicalRecordById = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `
      SELECT
        mr.id,
        mr.patient_id,
        mr.doctor_id,
        p.name AS patient_name,
        p.email AS patient_email,
        p.phone AS patient_phone,
        p.age AS patient_age,
        p.gender AS patient_gender,
        p.blood_group AS patient_blood_group,
        d.name AS doctor_name,
        d.specialization,
        d.phone AS doctor_phone,
        d.email AS doctor_email,
        mr.diagnosis,
        mr.prescription,
        mr.remarks,
        mr.pdf_file,
        mr.email_status,
        mr.created_at
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      JOIN doctors d ON mr.doctor_id = d.id
      WHERE mr.id = ? AND mr.hospital_id = ?
      `,
      [req.params.id, hospitalId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Medical record not found",
      });
    }

    const record = rows[0];
    record.pdf_url = record.pdf_file ? `/uploads/medical_records/${record.pdf_file}` : null;

    return res.status(200).json(record);
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

// Add medical record (Supports uploaded PDF or auto-generated PDF + Email to Patient)
exports.addMedicalRecord = async (req, res) => {
  try {
    const {
      patient_id,
      doctor_id,
      diagnosis,
      prescription,
      remarks,
      send_email,
    } = req.body;

    if (!patient_id || !doctor_id || !diagnosis || !prescription) {
      return res.status(400).json({
        message: "Patient, Doctor, Diagnosis, and Prescription are required fields.",
      });
    }

    // 1. Fetch patient and doctor info
    const [patients] = await db.query("SELECT * FROM patients WHERE id = ?", [patient_id]);
    const [doctors] = await db.query("SELECT * FROM doctors WHERE id = ?", [doctor_id]);

    if (patients.length === 0) {
      return res.status(404).json({ message: "Selected patient was not found." });
    }
    if (doctors.length === 0) {
      return res.status(404).json({ message: "Selected doctor was not found." });
    }

    const patient = patients[0];
    const doctor = doctors[0];

    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, "../uploads/medical_records");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    let pdfFilename = null;
    let fullPdfPath = null;

    // 2. Check if a PDF file was uploaded via multipart/form-data
    if (req.file) {
      pdfFilename = req.file.filename;
      fullPdfPath = path.join(uploadsDir, pdfFilename);
    }

    // 3. Insert record into database
    const hospitalId = req.user?.hospital_id || 1;
    const [result] = await db.query(
      `
      INSERT INTO medical_records
      (patient_id, doctor_id, diagnosis, prescription, remarks, pdf_file, email_status, hospital_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        patient_id,
        doctor_id,
        diagnosis,
        prescription,
        remarks || "",
        pdfFilename,
        "Pending",
        hospitalId,
      ]
    );

    const recordId = result.insertId;

    // 4. If no custom PDF was uploaded, generate an official hospital PDF report
    if (!pdfFilename) {
      pdfFilename = `record_${recordId}_${Date.now()}.pdf`;
      fullPdfPath = path.join(uploadsDir, pdfFilename);

      await generateMedicalRecordPDF(
        {
          id: recordId,
          patient_name: patient.name,
          patient_age: patient.age,
          patient_gender: patient.gender,
          patient_blood_group: patient.blood_group,
          patient_phone: patient.phone,
          patient_email: patient.email,
          doctor_name: doctor.name,
          doctor_specialization: doctor.specialization,
          doctor_phone: doctor.phone,
          doctor_email: doctor.email,
          diagnosis,
          prescription,
          remarks,
          created_at: new Date(),
        },
        fullPdfPath
      );

      // Update record with generated PDF filename
      await db.query("UPDATE medical_records SET pdf_file = ? WHERE id = ?", [
        pdfFilename,
        recordId,
      ]);
    }

    // 5. Send PDF to Patient Email if requested
    let emailStatus = "Not Sent";
    let emailResult = null;

    const shouldSendEmail =
      send_email === true ||
      send_email === "true" ||
      send_email === "1" ||
      send_email === 1;

    if (shouldSendEmail && patient.email) {
      emailResult = await sendMedicalRecordEmail({
        to: patient.email,
        patientName: patient.name,
        doctorName: doctor.name,
        diagnosis,
        prescription,
        recordId,
        pdfPath: fullPdfPath,
      });

      emailStatus = emailResult.success
        ? emailResult.note || "Sent"
        : `Failed: ${emailResult.note || "Error"}`;

      await db.query("UPDATE medical_records SET email_status = ? WHERE id = ?", [
        emailStatus,
        recordId,
      ]);
    }

    return res.status(201).json({
      message: "Medical record created successfully!",
      recordId,
      pdf_file: pdfFilename,
      pdf_url: `/uploads/medical_records/${pdfFilename}`,
      email_status: emailStatus,
      email_preview: emailResult ? emailResult.previewUrl : null,
    });
  } catch (err) {
    console.error("Error creating medical record:", err);
    return res.status(500).json({
      message: err.message,
    });
  }
};

// Send / Resend Medical Record PDF to Patient Email
exports.sendRecordEmail = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `
      SELECT
        mr.*,
        p.name AS patient_name,
        p.email AS patient_email,
        p.age AS patient_age,
        p.gender AS patient_gender,
        p.blood_group AS patient_blood_group,
        p.phone AS patient_phone,
        d.name AS doctor_name,
        d.specialization AS doctor_specialization,
        d.phone AS doctor_phone,
        d.email AS doctor_email
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      JOIN doctors d ON mr.doctor_id = d.id
      WHERE mr.id = ? AND mr.hospital_id = ?
      `,
      [id, req.user?.hospital_id || 1]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Medical record not found" });
    }

    const record = rows[0];

    if (!record.patient_email || !record.patient_email.includes("@")) {
      return res.status(400).json({
        message: `Patient ${record.patient_name} does not have a valid email on file.`,
      });
    }

    const uploadsDir = path.join(__dirname, "../uploads/medical_records");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    let pdfFilename = record.pdf_file;
    let fullPdfPath = pdfFilename ? path.join(uploadsDir, pdfFilename) : null;

    // If PDF doesn't exist on disk, generate it now
    if (!fullPdfPath || !fs.existsSync(fullPdfPath)) {
      pdfFilename = `record_${record.id}_${Date.now()}.pdf`;
      fullPdfPath = path.join(uploadsDir, pdfFilename);

      await generateMedicalRecordPDF(
        {
          id: record.id,
          patient_name: record.patient_name,
          patient_age: record.patient_age,
          patient_gender: record.patient_gender,
          patient_blood_group: record.patient_blood_group,
          patient_phone: record.patient_phone,
          patient_email: record.patient_email,
          doctor_name: record.doctor_name,
          doctor_specialization: record.doctor_specialization,
          doctor_phone: record.doctor_phone,
          doctor_email: record.doctor_email,
          diagnosis: record.diagnosis,
          prescription: record.prescription,
          remarks: record.remarks,
          created_at: record.created_at,
        },
        fullPdfPath
      );

      await db.query("UPDATE medical_records SET pdf_file = ? WHERE id = ?", [
        pdfFilename,
        record.id,
      ]);
    }

    // Send email
    const emailResult = await sendMedicalRecordEmail({
      to: record.patient_email,
      patientName: record.patient_name,
      doctorName: record.doctor_name,
      diagnosis: record.diagnosis,
      prescription: record.prescription,
      recordId: record.id,
      pdfPath: fullPdfPath,
    });

    const emailStatus = emailResult.success
      ? emailResult.note || "Sent"
      : `Failed: ${emailResult.note || "Error"}`;

    await db.query("UPDATE medical_records SET email_status = ? WHERE id = ?", [
      emailStatus,
      record.id,
    ]);

    return res.status(200).json({
      message: `Medical record PDF sent to ${record.patient_email}!`,
      email_status: emailStatus,
      previewUrl: emailResult.previewUrl,
    });
  } catch (err) {
    console.error("Error sending record email:", err);
    return res.status(500).json({ message: err.message });
  }
};

// Download / View PDF for a record
exports.downloadRecordPDF = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `
      SELECT
        mr.*,
        p.name AS patient_name,
        p.email AS patient_email,
        p.age AS patient_age,
        p.gender AS patient_gender,
        p.blood_group AS patient_blood_group,
        p.phone AS patient_phone,
        d.name AS doctor_name,
        d.specialization AS doctor_specialization,
        d.phone AS doctor_phone,
        d.email AS doctor_email
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      JOIN doctors d ON mr.doctor_id = d.id
      WHERE mr.id = ? AND mr.hospital_id = ?
      `,
      [id, req.user?.hospital_id || 1]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Medical record not found" });
    }

    const record = rows[0];
    const uploadsDir = path.join(__dirname, "../uploads/medical_records");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    let fullPdfPath = record.pdf_file ? path.join(uploadsDir, record.pdf_file) : null;

    // Generate if not exists
    if (!fullPdfPath || !fs.existsSync(fullPdfPath)) {
      const pdfFilename = `record_${record.id}_${Date.now()}.pdf`;
      fullPdfPath = path.join(uploadsDir, pdfFilename);

      await generateMedicalRecordPDF(
        {
          id: record.id,
          patient_name: record.patient_name,
          patient_age: record.patient_age,
          patient_gender: record.patient_gender,
          patient_blood_group: record.patient_blood_group,
          patient_phone: record.patient_phone,
          patient_email: record.patient_email,
          doctor_name: record.doctor_name,
          doctor_specialization: record.doctor_specialization,
          doctor_phone: record.doctor_phone,
          doctor_email: record.doctor_email,
          diagnosis: record.diagnosis,
          prescription: record.prescription,
          remarks: record.remarks,
          created_at: record.created_at,
        },
        fullPdfPath
      );

      await db.query("UPDATE medical_records SET pdf_file = ? WHERE id = ?", [
        pdfFilename,
        record.id,
      ]);
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="Medical_Record_${record.id}.pdf"`
    );
    return res.sendFile(fullPdfPath);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// Update medical record
exports.updateMedicalRecord = async (req, res) => {
  try {
    const {
      patient_id,
      doctor_id,
      diagnosis,
      prescription,
      remarks,
    } = req.body;

    const hospitalId = req.user?.hospital_id || 1;
    const [result] = await db.query(
      `
      UPDATE medical_records
      SET
        patient_id=?,
        doctor_id=?,
        diagnosis=?,
        prescription=?,
        remarks=?
      WHERE id=? AND hospital_id=?
      `,
      [
        patient_id,
        doctor_id,
        diagnosis,
        prescription,
        remarks,
        req.params.id,
        hospitalId,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Medical record not found",
      });
    }

    return res.status(200).json({
      message: "Medical record updated successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

// Delete medical record
exports.deleteMedicalRecord = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query("SELECT pdf_file FROM medical_records WHERE id=? AND hospital_id=?", [
      req.params.id,
      hospitalId,
    ]);

    const [result] = await db.query("DELETE FROM medical_records WHERE id=? AND hospital_id=?", [
      req.params.id,
      hospitalId,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Medical record not found",
      });
    }

    // Clean up file if present
    if (rows.length > 0 && rows[0].pdf_file) {
      const filePath = path.join(
        __dirname,
        "../uploads/medical_records",
        rows[0].pdf_file
      );
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (e) {
          console.error("Could not delete file:", e.message);
        }
      }
    }

    return res.status(200).json({
      message: "Medical record deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

// Get records by patient
exports.getRecordsByPatient = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `
      SELECT
        mr.id,
        d.name AS doctor_name,
        d.specialization,
        mr.diagnosis,
        mr.prescription,
        mr.remarks,
        mr.pdf_file,
        mr.email_status,
        mr.created_at
      FROM medical_records mr
      JOIN doctors d ON mr.doctor_id = d.id
      WHERE mr.patient_id = ? AND mr.hospital_id = ?
      ORDER BY mr.created_at DESC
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

// Get records by doctor
exports.getRecordsByDoctor = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const [rows] = await db.query(
      `
      SELECT
        mr.id,
        p.name AS patient_name,
        p.email AS patient_email,
        mr.diagnosis,
        mr.prescription,
        mr.remarks,
        mr.pdf_file,
        mr.email_status,
        mr.created_at
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      WHERE mr.doctor_id = ? AND mr.hospital_id = ?
      ORDER BY mr.created_at DESC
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