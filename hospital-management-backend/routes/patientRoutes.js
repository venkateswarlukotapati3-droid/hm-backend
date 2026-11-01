const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getPatients,
  getPatientById,
  addPatient,
  updatePatient,
  deletePatient,
} = require("../controllers/patientController");

router.get("/", authMiddleware, getPatients);

router.get("/:id", authMiddleware, getPatientById);

router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin", "receptionist"),
  addPatient
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "receptionist"),
  updatePatient
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deletePatient
);

module.exports = router;