const mongoose = require("mongoose")
const FormData = require("../backend/src/models/FormData")

// Database initialization script
async function initializeDatabase() {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/udyam-registration"
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })

    console.log("Connected to MongoDB")

    // Create indexes for better performance
    await FormData.collection.createIndex({ step: 1 })
    await FormData.collection.createIndex({ submittedAt: -1 })
    await FormData.collection.createIndex({ isComplete: 1 })
    await FormData.collection.createIndex({ "formData.email": 1 }, { sparse: true })
    await FormData.collection.createIndex({ "formData.mobile": 1 }, { sparse: true })

    console.log("Database indexes created successfully")

    // Create collections if they don't exist
    const collections = await mongoose.connection.db.listCollections().toArray()
    const collectionNames = collections.map((col) => col.name)

    if (!collectionNames.includes("formdatas")) {
      await mongoose.connection.db.createCollection("formdatas")
      console.log("FormData collection created")
    }

    console.log("Database initialization completed successfully")
  } catch (error) {
    console.error("Database initialization failed:", error)
    process.exit(1)
  } finally {
    await mongoose.connection.close()
  }
}

// Run initialization if called directly
if (require.main === module) {
  initializeDatabase()
}

module.exports = initializeDatabase
