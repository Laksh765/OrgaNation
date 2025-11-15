const mysql = require("mysql2/promise");
require("dotenv").config();

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "organation_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: "utf8mb4",
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("✅ Database connected successfully");
    connection.release();
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    process.exit(1);
  }
};

// Execute query with error handling
const executeQuery = async (query, params = []) => {
  try {
    const [results] = await pool.execute(query, params);
    return results;
  } catch (error) {
    console.error("Database query error:", error);
    throw error;
  }
};

// Get database connection for transactions
const getConnection = async () => {
  try {
    return await pool.getConnection();
  } catch (error) {
    console.error("Failed to get database connection:", error);
    throw error;
  }
};

// Add a function to update the database schema
const updateSchema = async () => {
  try {
    // Ensure recipients.is_verified exists
    const recipientVerifiedCol = await executeQuery(
      `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'recipients' AND COLUMN_NAME = 'is_verified'`,
      [dbConfig.database]
    );
    if (recipientVerifiedCol[0].count === 0) {
      await executeQuery(
        `ALTER TABLE recipients ADD COLUMN is_verified BOOLEAN DEFAULT FALSE`
      );
      console.log("[Schema] Added recipients.is_verified column");
    }

    // Ensure donors.urgency_level exists
    const donorUrgencyCol = await executeQuery(
      `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'donors' AND COLUMN_NAME = 'urgency_level'`,
      [dbConfig.database]
    );
    if (donorUrgencyCol[0].count === 0) {
      await executeQuery(
        `ALTER TABLE donors ADD COLUMN urgency_level ENUM('Critical','High','Medium','Low') DEFAULT 'Medium'`
      );
      console.log("[Schema] Added donors.urgency_level column");
    }

    // Ensure donors.role exists
    const donorRoleCol = await executeQuery(
      `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'donors' AND COLUMN_NAME = 'role'`,
      [dbConfig.database]
    );
    if (donorRoleCol[0].count === 0) {
      await executeQuery(
        `ALTER TABLE donors ADD COLUMN role ENUM('donor','volunteer') DEFAULT 'donor'`
      );
      console.log("[Schema] Added donors.role column");
    }
  } catch (error) {
    console.error("❌ Failed to update schema:", error);
    throw error;
  }
};

// Call updateSchema to ensure the database is up-to-date
updateSchema();

module.exports = {
  pool,
  executeQuery,
  getConnection,
  testConnection,
};
