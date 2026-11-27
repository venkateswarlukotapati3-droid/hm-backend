const db = require("./db");

/**
 * Automatically initializes and migrates the database for Multi-Tenancy.
 * Ensures the `hospitals` table exists and adds `hospital_id` to all relevant tables.
 */
async function initDb() {
  try {
    console.log("🔄 Checking and migrating database for Multi-Tenancy...");

    // 1. Create hospitals table if it doesn't exist
    await db.query(`
      CREATE TABLE IF NOT EXISTS hospitals (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        code VARCHAR(50) UNIQUE NOT NULL,
        address TEXT,
        phone VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Ensure default legacy hospital exists (id = 1)
    await db.query(`
      INSERT INTO hospitals (id, name, code, address, phone)
      VALUES (1, 'City General Hospital', 'CITY-HOSP-001', '100 Medical Center Blvd', '9876543210')
      ON DUPLICATE KEY UPDATE name=VALUES(name);
    `);

    // 3. Helper to check if a column exists in a table
    const tableHasColumn = async (tableName, columnName) => {
      const [rows] = await db.query(
        `SELECT COUNT(*) AS cnt 
         FROM information_schema.COLUMNS 
         WHERE TABLE_SCHEMA = DATABASE() 
           AND TABLE_NAME = ? 
           AND COLUMN_NAME = ?`,
        [tableName, columnName]
      );
      return rows[0].cnt > 0;
    };

    // 4. Tables that must be scoped by hospital_id
    const tenantTables = [
      "users",
      "doctors",
      "patients",
      "appointments",
      "bills",
      "medical_records",
      "medicines",
    ];

    for (const table of tenantTables) {
      try {
        // Verify table exists before altering
        const [tableCheck] = await db.query(
          `SELECT COUNT(*) AS cnt 
           FROM information_schema.TABLES 
           WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
          [table]
        );

        if (tableCheck[0].cnt > 0) {
          const hasHospitalId = await tableHasColumn(table, "hospital_id");
          if (!hasHospitalId) {
            console.log(`➕ Adding hospital_id column to ${table}...`);
            await db.query(
              `ALTER TABLE ${table} ADD COLUMN hospital_id INT NOT NULL DEFAULT 1`
            );
            // Add index for fast querying
            try {
              await db.query(
                `ALTER TABLE ${table} ADD INDEX idx_${table}_hospital_id (hospital_id)`
              );
            } catch (idxErr) {
              // Ignore if index already exists
            }
          }
        }
      } catch (colErr) {
        console.error(`⚠️ Notice migrating table ${table}:`, colErr.message);
      }
    }

    console.log("✅ Multi-Tenancy database setup & migration complete!");
  } catch (err) {
    console.error("❌ Database migration error:", err.message);
  }
}

module.exports = initDb;
