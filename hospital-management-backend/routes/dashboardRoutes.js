const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getDashboard,
  getDoctorDashboard,
  getRevenue,
  getAppointmentStatus,
  getRecentAppointments,
} = require("../controllers/dashboardController");

router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin", "receptionist", "doctor"),
  getDashboard
);

router.get(
  "/doctor/:doctorId",
  authMiddleware,
  roleMiddleware("admin", "doctor"),
  getDoctorDashboard
);

router.get(
  "/revenue",
  authMiddleware,
  roleMiddleware("admin", "receptionist"),
  getRevenue
);

router.get(
  "/status",
  authMiddleware,
  roleMiddleware("admin", "receptionist", "doctor"),
  getAppointmentStatus
);

router.get(
  "/recent",
  authMiddleware,
  roleMiddleware("admin", "receptionist", "doctor"),
  getRecentAppointments
);

module.exports = router;