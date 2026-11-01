const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

/**
 * Generates an official Medical Record / Prescription PDF document
 * @param {Object} data - Information about patient, doctor, diagnosis, and prescription
 * @param {string} outputPath - File system path where the PDF will be saved
 * @returns {Promise<string>} - Resolves with the outputPath when writing finishes
 */
exports.generateMedicalRecordPDF = (data, outputPath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        margin: 50,
        size: "A4",
      });

      const writeStream = fs.createWriteStream(outputPath);
      doc.pipe(writeStream);

      // --- 1. Header & Brand Banner ---
      doc
        .fillColor("#0f766e")
        .fontSize(22)
        .font("Helvetica-Bold")
        .text("🏥 HOSPITAL MANAGEMENT SYSTEM", 50, 45);

      doc
        .fillColor("#64748b")
        .fontSize(10)
        .font("Helvetica")
        .text("Clinical Diagnostic Report & Official Medical Prescription", 50, 72)
        .text("123 Healthcare Boulevard, Medical District • Phone: (800) 555-0199 • Email: care@hospital.com", 50, 86);

      // Top divider line
      doc
        .strokeColor("#0f766e")
        .lineWidth(2)
        .moveTo(50, 105)
        .lineTo(545, 105)
        .stroke();

      // --- 2. Record Metadata Bar ---
      doc
        .rect(50, 115, 495, 26)
        .fill("#f1f5f9");

      const dateStr = data.created_at
        ? new Date(data.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
        : new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

      doc
        .fillColor("#0f172a")
        .fontSize(10)
        .font("Helvetica-Bold")
        .text(`RECORD REF: #MR-${String(data.id || "NEW").padStart(4, "0")}`, 60, 122)
        .font("Helvetica")
        .text(`ISSUE DATE: ${dateStr}`, 380, 122);

      // --- 3. Patient Details Box ---
      const patientBoxTop = 155;
      doc
        .rect(50, patientBoxTop, 240, 110)
        .strokeColor("#cbd5e1")
        .lineWidth(1)
        .stroke();

      doc
        .fillColor("#0f766e")
        .fontSize(11)
        .font("Helvetica-Bold")
        .text("PATIENT INFORMATION", 60, patientBoxTop + 10);

      doc
        .fillColor("#334155")
        .fontSize(9)
        .font("Helvetica-Bold")
        .text("Name: ", 60, patientBoxTop + 28)
        .font("Helvetica")
        .text(data.patient_name || "N/A", 100, patientBoxTop + 28)

        .font("Helvetica-Bold")
        .text("Age / Gender: ", 60, patientBoxTop + 44)
        .font("Helvetica")
        .text(`${data.patient_age || "N/A"} Yrs / ${data.patient_gender || "N/A"}`, 135, patientBoxTop + 44)

        .font("Helvetica-Bold")
        .text("Blood Group: ", 60, patientBoxTop + 60)
        .font("Helvetica")
        .text(data.patient_blood_group || "N/A", 130, patientBoxTop + 60)

        .font("Helvetica-Bold")
        .text("Phone: ", 60, patientBoxTop + 76)
        .font("Helvetica")
        .text(data.patient_phone || "N/A", 100, patientBoxTop + 76)

        .font("Helvetica-Bold")
        .text("Email: ", 60, patientBoxTop + 92)
        .font("Helvetica")
        .text(data.patient_email || "N/A", 100, patientBoxTop + 92);

      // --- 4. Attending Doctor Details Box ---
      doc
        .rect(305, patientBoxTop, 240, 110)
        .strokeColor("#cbd5e1")
        .lineWidth(1)
        .stroke();

      doc
        .fillColor("#0f766e")
        .fontSize(11)
        .font("Helvetica-Bold")
        .text("ATTENDING PHYSICIAN", 315, patientBoxTop + 10);

      doc
        .fillColor("#334155")
        .fontSize(9)
        .font("Helvetica-Bold")
        .text("Doctor: ", 315, patientBoxTop + 28)
        .font("Helvetica")
        .text(`Dr. ${data.doctor_name || "N/A"}`, 360, patientBoxTop + 28)

        .font("Helvetica-Bold")
        .text("Specialization: ", 315, patientBoxTop + 44)
        .font("Helvetica")
        .text(data.doctor_specialization || "General Medicine", 390, patientBoxTop + 44)

        .font("Helvetica-Bold")
        .text("Phone: ", 315, patientBoxTop + 60)
        .font("Helvetica")
        .text(data.doctor_phone || "N/A", 360, patientBoxTop + 60)

        .font("Helvetica-Bold")
        .text("Email: ", 315, patientBoxTop + 76)
        .font("Helvetica")
        .text(data.doctor_email || "N/A", 360, patientBoxTop + 76);

      // --- 5. Clinical Diagnosis Section ---
      let currentY = 285;
      doc
        .rect(50, currentY, 495, 24)
        .fill("#f8fafc");

      doc
        .fillColor("#0f766e")
        .fontSize(11)
        .font("Helvetica-Bold")
        .text("1. CLINICAL DIAGNOSIS & OBSERVATIONS", 60, currentY + 6);

      currentY += 32;
      doc
        .fillColor("#1e293b")
        .fontSize(10)
        .font("Helvetica")
        .text(data.diagnosis || "No specific diagnosis provided.", 60, currentY, {
          width: 475,
          lineGap: 4,
        });

      currentY = doc.y + 20;

      // --- 6. Prescription / Rx Section ---
      doc
        .rect(50, currentY, 495, 24)
        .fill("#f8fafc");

      doc
        .fillColor("#0f766e")
        .fontSize(11)
        .font("Helvetica-Bold")
        .text("2. RX PRESCRIPTION & MEDICATION DIRECTIVES", 60, currentY + 6);

      currentY += 32;
      doc
        .fillColor("#1e293b")
        .fontSize(10)
        .font("Helvetica")
        .text(data.prescription || "No prescription issued.", 60, currentY, {
          width: 475,
          lineGap: 4,
        });

      currentY = doc.y + 20;

      // --- 7. Remarks / Instructions Section ---
      if (data.remarks) {
        doc
          .rect(50, currentY, 495, 24)
          .fill("#f8fafc");

        doc
          .fillColor("#0f766e")
          .fontSize(11)
          .font("Helvetica-Bold")
          .text("3. CLINICAL REMARKS & ADVICE", 60, currentY + 6);

        currentY += 32;
        doc
          .fillColor("#1e293b")
          .fontSize(10)
          .font("Helvetica")
          .text(data.remarks, 60, currentY, {
            width: 475,
            lineGap: 4,
          });

        currentY = doc.y + 25;
      }

      // --- 8. Signature & Hospital Stamp Box ---
      const signY = Math.max(currentY, 660);
      doc
        .strokeColor("#94a3b8")
        .lineWidth(1)
        .dash(4, { space: 2 })
        .moveTo(350, signY)
        .lineTo(530, signY)
        .undash()
        .stroke();

      doc
        .fillColor("#475569")
        .fontSize(9)
        .font("Helvetica-Bold")
        .text(`Dr. ${data.doctor_name || "Attending Physician"}`, 350, signY + 6, { width: 180, align: "center" })
        .font("Helvetica")
        .fontSize(8)
        .text("Authorized Medical Specialist & Signatory", 350, signY + 18, { width: 180, align: "center" });

      // --- 9. Footer Disclaimer ---
      doc
        .strokeColor("#e2e8f0")
        .lineWidth(1)
        .moveTo(50, 750)
        .lineTo(545, 750)
        .stroke();

      doc
        .fillColor("#94a3b8")
        .fontSize(8)
        .font("Helvetica")
        .text(
          "Notice: This is a computer-generated medical record from the Hospital Management Information System. For emergency assistance or queries, please contact our helpline at (800) 555-0199.",
          50,
          758,
          { width: 495, align: "center" }
        );

      doc.end();

      writeStream.on("finish", () => {
        resolve(outputPath);
      });

      writeStream.on("error", (err) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};
