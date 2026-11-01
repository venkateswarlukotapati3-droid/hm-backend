const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getBills,
  getBillsById,
  addBill,
  updateBill,
  deleteBill,
  payBill,
} = require("../controllers/billController");

router.get("/", authMiddleware, getBills);

router.get("/:id", authMiddleware, getBillsById);

router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin", "receptionist"),
  addBill,
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "receptionist"),
  updateBill,
);

router.patch(
  "/:id/pay",
  authMiddleware,
  roleMiddleware("admin", "receptionist"),
  payBill,
);

router.delete("/:id", authMiddleware, roleMiddleware("admin"), deleteBill);

module.exports = router;
