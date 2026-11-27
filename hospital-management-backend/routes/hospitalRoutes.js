const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const {
  getMyHospital,
  updateMyHospital,
} = require("../controllers/hospitalController");

router.get("/me", authMiddleware, getMyHospital);
router.put("/me", authMiddleware, roleMiddleware("admin"), updateMyHospital);

module.exports = router;
