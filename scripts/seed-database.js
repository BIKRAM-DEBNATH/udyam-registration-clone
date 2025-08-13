const mongoose = require("mongoose")
const FormData = require("../backend/src/models/FormData")

// Sample seed data for testing
const sampleSubmissions = [
  {
    step: 1,
    formData: {
      applicantName: "John Doe",
      email: "john.doe@example.com",
      mobile: "9876543210",
      aadharNumber: "123456789012",
      panNumber: "ABCDE1234F",
    },
    isComplete: false,
  },
  {
    step: 2,
    formData: {
      businessName: "Tech Solutions Pvt Ltd",
      businessType: "manufacturing",
      businessAddress: "123 Business Street, Tech City",
      pincode: "560001",
      district: "Bangalore Urban",
      state: "Karnataka",
      investmentInPlant: "5000000",
      turnover: "10000000",
    },
    isComplete: false,
  },
  {
    step: 1,
    formData: {
      applicantName: "Jane Smith",
      email: "jane.smith@example.com",
      mobile: "8765432109",
      aadharNumber: "987654321098",
      panNumber: "FGHIJ5678K",
    },
    isComplete: false,
  },
  {
    step: 2,
    formData: {
      businessName: "Green Energy Solutions",
      businessType: "service",
      businessAddress: "456 Green Avenue, Eco City",
      pincode: "110001",
      district: "New Delhi",
      state: "Delhi",
      investmentInPlant: "2000000",
      turnover: "5000000",
    },
    isComplete: true,
  },
]

async function seedDatabase() {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/udyam-registration"
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })

    console.log("Connected to MongoDB for seeding")

    // Clear existing data (optional - comment out for production)
    await FormData.deleteMany({})
    console.log("Cleared existing form data")

    // Insert sample data
    const insertedData = await FormData.insertMany(sampleSubmissions)
    console.log(`Inserted ${insertedData.length} sample submissions`)

    // Display summary
    const totalSubmissions = await FormData.countDocuments()
    const completeSubmissions = await FormData.countDocuments({ isComplete: true })
    const step1Submissions = await FormData.countDocuments({ step: 1 })
    const step2Submissions = await FormData.countDocuments({ step: 2 })

    console.log("\nDatabase seeding completed!")
    console.log(`Total submissions: ${totalSubmissions}`)
    console.log(`Complete submissions: ${completeSubmissions}`)
    console.log(`Step 1 submissions: ${step1Submissions}`)
    console.log(`Step 2 submissions: ${step2Submissions}`)
  } catch (error) {
    console.error("Database seeding failed:", error)
    process.exit(1)
  } finally {
    await mongoose.connection.close()
  }
}

// Run seeding if called directly
if (require.main === module) {
  seedDatabase()
}

module.exports = seedDatabase
