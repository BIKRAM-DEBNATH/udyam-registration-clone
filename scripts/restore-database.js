const mongoose = require("mongoose")
const fs = require("fs")
const path = require("path")
const FormData = require("../backend/src/models/FormData")

async function restoreDatabase(backupFilePath) {
  try {
    // Validate backup file exists
    if (!fs.existsSync(backupFilePath)) {
      throw new Error(`Backup file not found: ${backupFilePath}`)
    }

    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/udyam-registration"
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })

    console.log("Connected to MongoDB for restore")

    // Read backup file
    const backupData = JSON.parse(fs.readFileSync(backupFilePath, "utf8"))

    if (!backupData.data || !Array.isArray(backupData.data)) {
      throw new Error("Invalid backup file format")
    }

    console.log(`Restoring backup from: ${backupData.timestamp}`)
    console.log(`Records to restore: ${backupData.totalRecords}`)

    // Clear existing data (be careful with this in production!)
    const existingCount = await FormData.countDocuments()
    if (existingCount > 0) {
      console.log(`Warning: ${existingCount} existing records will be replaced`)
      await FormData.deleteMany({})
    }

    // Restore data
    if (backupData.data.length > 0) {
      await FormData.insertMany(backupData.data)
    }

    const restoredCount = await FormData.countDocuments()
    console.log(`Database restored successfully: ${restoredCount} records`)
  } catch (error) {
    console.error("Database restore failed:", error)
    process.exit(1)
  } finally {
    await mongoose.connection.close()
  }
}

// Run restore if called directly with backup file argument
if (require.main === module) {
  const backupFile = process.argv[2]
  if (!backupFile) {
    console.error("Usage: node restore-database.js <backup-file-path>")
    process.exit(1)
  }
  restoreDatabase(backupFile)
}

module.exports = restoreDatabase
