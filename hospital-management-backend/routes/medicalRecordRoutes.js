const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getMedicalRecords,
  getMedicalRecordById,
  addMedicalRecord,
  sendRecordEmail,
  downloadRecordPDF,
  updateMedicalRecord,
  deleteMedicalRecord,
  getRecordsByPatient,
  getRecordsByDoctor,
} = require("../controllers/medicalRecordController");

// Setup Multer Storage for Medical Record PDF attachments
const uploadsDir = path.join(__dirname, "../uploads/medical_records");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".pdf";
    const cleanName = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "_");
    cb(null, `upload_${Date.now()}_${cleanName}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB max file size
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf" || file.originalname.endsWith(".pdf")) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF documents (.pdf) are accepted for medical record attachments."));
    }
  },
});

// 1. Get all medical records (Viewable by Admin, Doctor, Receptionist)
router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin", "doctor", "receptionist"),
  getMedicalRecords
);

// 2. Download / View PDF report directly
router.get(
  "/:id/pdf",
  authMiddleware,
  downloadRecordPDF
);

// 3. Send / Resend Medical Record PDF to Patient Email
router.post(
  "/:id/send-email",
  authMiddleware,
  roleMiddleware("admin", "doctor"),
  sendRecordEmail
);

// 4. Get record by ID
router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "doctor", "receptionist"),
  getMedicalRecordById
);

// 5. Get records by patient
router.get(
  "/patient/:patientId",
  authMiddleware,
  roleMiddleware("admin", "doctor", "receptionist"),
  getRecordsByPatient
);

// 6. Get records by doctor
router.get(
  "/doctor/:doctorId",
  authMiddleware,
  roleMiddleware("admin", "doctor", "receptionist"),
  getRecordsByDoctor
);

// 7. Add record (Doctor or Admin can add, optionally with uploaded PDF and email flag)
router.post(
  "/",
  authMiddleware,
  roleMiddleware("doctor", "admin"),
  upload.single("pdf"),
  addMedicalRecord
);

// 8. Update record
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("doctor", "admin"),
  updateMedicalRecord
);

// 9. Delete record
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deleteMedicalRecord
);

module.exports = router;