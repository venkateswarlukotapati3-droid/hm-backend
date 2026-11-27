const db = require("../config/db");

// Get details of the authenticated user's hospital
exports.getMyHospital = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;

    const [rows] = await db.query(
      "SELECT id, name, code, address, phone, created_at FROM hospitals WHERE id = ?",
      [hospitalId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Hospital details not found" });
    }

    return res.status(200).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// Update hospital details (Admin only)
exports.updateMyHospital = async (req, res) => {
  try {
    const hospitalId = req.user?.hospital_id || 1;
    const { name, address, phone } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Hospital name is required" });
    }

    await db.query(
      "UPDATE hospitals SET name = ?, address = ?, phone = ? WHERE id = ?",
      [name, address || "", phone || "", hospitalId]
    );

    return res.status(200).json({
      message: "Hospital details updated successfully",
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
