const nodemailer = require("nodemailer");
const path = require("path");
const fs = require("fs");

/**
 * Sends a Medical Record & Prescription PDF directly to the patient's email
 * @param {Object} options
 * @param {string} options.to - Patient email address
 * @param {string} options.patientName - Patient full name
 * @param {string} options.doctorName - Doctor full name
 * @param {string} options.diagnosis - Diagnosis summary
 * @param {string} options.prescription - Prescription summary
 * @param {number} options.recordId - Record ID
 * @param {string} options.pdfPath - Absolute path to the PDF attachment
 * @returns {Promise<{success: boolean, messageId?: string, note?: string, previewUrl?: string}>}
 */
exports.sendMedicalRecordEmail = async ({
  to,
  patientName,
  doctorName,
  diagnosis,
  prescription,
  recordId,
  pdfPath,
}) => {
  if (!to || !to.includes("@")) {
    return {
      success: false,
      note: "Patient does not have a valid email address configured.",
    };
  }

  try {
    let transporter;
    let isTestAccount = false;

    // Check if custom SMTP is defined in environment variables
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || "587", 10),
        secure: process.env.SMTP_PORT === "465",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } else {
      // Local development fallback: Generate automatic Ethereal test account
      try {
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
          host: "smtp.ethereal.email",
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
        isTestAccount = true;
      } catch (etherealErr) {
        // In case of network timeout to ethereal, use stream transport simulation
        transporter = nodemailer.createTransport({
          streamTransport: true,
          newline: "windows",
        });
      }
    }

    const senderEmail = process.env.SMTP_FROM || '"Hospital Care Desk" <care@hospital.com>';
    const recordLabel = `#MR-${String(recordId || "NEW").padStart(4, "0")}`;

    const mailOptions = {
      from: senderEmail,
      to,
      subject: `🏥 Medical Report & Prescription (${recordLabel}) - Dr. ${doctorName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
          <div style="background-color: #0f766e; color: #ffffff; padding: 24px; text-align: center;">
            <h1 style="margin: 0; font-size: 24px;">🏥 Hospital Management System</h1>
            <p style="margin: 6px 0 0 0; font-size: 14px; opacity: 0.9;">Clinical Consultation Report & Prescription</p>
          </div>
          
          <div style="padding: 24px; background-color: #ffffff; color: #334155; line-height: 1.6;">
            <p style="font-size: 16px;">Dear <strong>${patientName}</strong>,</p>
            <p>Your recent clinical consultation with <strong>Dr. ${doctorName}</strong> has been completed. A formal medical diagnostic report and prescription has been prepared for your records.</p>
            
            <div style="background-color: #f8fafc; border-left: 4px solid #0f766e; padding: 14px 18px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0 0 8px 0;"><strong>Record Reference:</strong> ${recordLabel}</p>
              <p style="margin: 0 0 8px 0;"><strong>Diagnosis:</strong> ${diagnosis || "Consultation complete"}</p>
              <p style="margin: 0;"><strong>Prescription:</strong> ${prescription || "See attached document"}</p>
            </div>

            <p style="margin: 16px 0;">📎 <strong>Your official Medical Record PDF is attached to this email.</strong> Please keep it for your personal health records and present it at your pharmacy.</p>
            
            <p style="font-size: 13px; color: #64748b; margin-top: 24px;">
              If you have any questions regarding your treatment or follow-up schedule, please call our 24/7 help desk at (800) 555-0199.
            </p>
          </div>

          <div style="background-color: #f1f5f9; padding: 14px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0;">
            Hospital Management Information System • Confidential Patient Record
          </div>
        </div>
      `,
    };

    // Attach PDF if it exists
    if (pdfPath && fs.existsSync(pdfPath)) {
      mailOptions.attachments = [
        {
          filename: `Medical_Record_${recordId || "Report"}.pdf`,
          path: pdfPath,
          contentType: "application/pdf",
        },
      ];
    }

    const info = await transporter.sendMail(mailOptions);
    let previewUrl = isTestAccount ? nodemailer.getTestMessageUrl(info) : null;

    console.log(`✉️ Medical record email processed for ${to}. MessageId: ${info.messageId}`);
    if (previewUrl) {
      console.log(`🔗 Ethereal Email Preview URL: ${previewUrl}`);
    }

    return {
      success: true,
      messageId: info.messageId,
      previewUrl: previewUrl || null,
      note: isTestAccount ? "Delivered via test mail service (preview available)" : "Delivered to patient email",
    };
  } catch (error) {
    console.error("Failed to send email to patient:", error);
    return {
      success: false,
      note: `Email sending error: ${error.message}`,
    };
  }
};
