const mongoose = require("mongoose")
const FormData = require("../backend/src/models/FormData")

async function getDatabaseStats() {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/udyam-registration"
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })

    console.log("Connected to MongoDB")

    // Get basic statistics
    const totalSubmissions = await FormData.countDocuments()
    const completeSubmissions = await FormData.countDocuments({ isComplete: true })
    const incompleteSubmissions = await FormData.countDocuments({ isComplete: false })
    const step1Submissions = await FormData.countDocuments({ step: 1 })
    const step2Submissions = await FormData.countDocuments({ step: 2 })

    // Get submissions by date (last 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const recentSubmissions = await FormData.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    })

    // Get business type distribution (from step 2 data)
    const businessTypes = await FormData.aggregate([
      { $match: { step: 2, "formData.businessType": { $exists: true } } },
      { $group: { _id: "$formData.businessType", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ])

    // Get state distribution (from step 2 data)
    const stateDistribution = await FormData.aggregate([
      { $match: { step: 2, "formData.state": { $exists: true } } },
      { $group: { _id: "$formData.state", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ])

    // Display statistics
    console.log("\n=== DATABASE STATISTICS ===")
    console.log(`Total Submissions: ${totalSubmissions}`)
    console.log(`Complete Registrations: ${completeSubmissions}`)
    console.log(`Incomplete Registrations: ${incompleteSubmissions}`)
    console.log(`Step 1 Submissions: ${step1Submissions}`)
    console.log(`Step 2 Submissions: ${step2Submissions}`)
    console.log(`Recent Submissions (7 days): ${recentSubmissions}`)

    if (businessTypes.length > 0) {
      console.log("\n=== BUSINESS TYPE DISTRIBUTION ===")
      businessTypes.forEach((type) => {
        console.log(`${type._id}: ${type.count}`)
      })
    }

    if (stateDistribution.length > 0) {
      console.log("\n=== TOP 10 STATES ===")
      stateDistribution.forEach((state) => {
        console.log(`${state._id}: ${state.count}`)
      })
    }

    // Collection info
    const collections = await mongoose.connection.db.listCollections().toArray()
    console.log("\n=== COLLECTIONS ===")
    collections.forEach((col) => {
      console.log(`- ${col.name}`)
    })
  } catch (error) {
    console.error("Failed to get database statistics:", error)
    process.exit(1)
  } finally {
    await mongoose.connection.close()
  }
}

// Run stats if called directly
if (require.main === module) {
  getDatabaseStats()
}

module.exports = getDatabaseStats
