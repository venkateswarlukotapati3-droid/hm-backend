const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getAppointments,
  getAppointmentById,
  addAppointment,
  updateAppointment,
  deleteAppointment,
  getAppointmentsByDoctor,
  getAppointmentsByPatient,
} = require("../controllers/appointmentController");

router.get("/", authMiddleware, getAppointments);

router.get("/:id", authMiddleware, getAppointmentById);

router.get("/doctor/:doctorId", authMiddleware, getAppointmentsByDoctor);

router.get("/patient/:patientId", authMiddleware, getAppointmentsByPatient);

router.post("/", authMiddleware, addAppointment);

router.put("/:id", authMiddleware, updateAppointment);

router.delete("/:id", authMiddleware, deleteAppointment);

module.exports = router;