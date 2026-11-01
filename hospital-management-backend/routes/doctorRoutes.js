const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getDoctors,
  getDoctorById,
  addDoctor,
  updateDoctor,
  deleteDoctor,
} = require("../controllers/doctorController");

router.get("/", authMiddleware, getDoctors);

router.get("/:id", authMiddleware, getDoctorById);

router.post("/", authMiddleware, roleMiddleware("admin"), addDoctor);

router.put("/:id", authMiddleware, roleMiddleware("admin"), updateDoctor);

router.delete("/:id", authMiddleware, roleMiddleware("admin"), deleteDoctor);

module.exports = router;
