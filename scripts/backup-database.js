const mongoose = require("mongoose")
const fs = require("fs")
const path = require("path")
const FormData = require("../backend/src/models/FormData")

async function backupDatabase() {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/udyam-registration"
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })

    console.log("Connected to MongoDB for backup")

    // Create backup directory if it doesn't exist
    const backupDir = path.join(__dirname, "../backups")
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true })
    }

    // Generate backup filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const backupFile = path.join(backupDir, `udyam-backup-${timestamp}.json`)

    // Export all form data
    const allData = await FormData.find({}).lean()

    // Create backup object with metadata
    const backup = {
      timestamp: new Date().toISOString(),
      totalRecords: allData.length,
      data: allData,
    }

    // Write backup to file
    fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2))

    console.log(`Backup created successfully: ${backupFile}`)
    console.log(`Total records backed up: ${allData.length}`)

    return backupFile
  } catch (error) {
    console.error("Database backup failed:", error)
    process.exit(1)
  } finally {
    await mongoose.connection.close()
  }
}

// Run backup if called directly
if (require.main === module) {
  backupDatabase()
}

module.exports = backupDatabase
