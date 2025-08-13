require("dotenv").config()

const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const path = require("path")
const fs = require("fs")

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/udyam_registration"

mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err))

// Mongoose Schema for form submissions
const submissionSchema = new mongoose.Schema({
  aadhaar: {
    type: String,
    required: true,
    match: /^[0-9]{12}$/,
  },
  otp: {
    type: String,
    required: true,
    match: /^[0-9]{6}$/,
  },
  pan: {
    type: String,
    required: true,
    match: /^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$/,
  },
  name: {
    type: String,
    required: true,
    match: /^[A-Za-z\s]{2,50}$/,
  },
  mobile: {
    type: String,
    required: true,
    match: /^[6-9][0-9]{9}$/,
  },
  email: {
    type: String,
    required: true,
    match: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ["pending", "verified", "rejected"],
    default: "pending",
  },
})

const Submission = mongoose.model("Submission", submissionSchema)

// Validation functions
const validateField = (value, validation) => {
  const errors = []

  if (validation.required && (!value || value.trim() === "")) {
    errors.push("This field is required")
  }

  if (value && validation.pattern) {
    const regex = new RegExp(validation.pattern)
    if (!regex.test(value)) {
      errors.push("Invalid format")
    }
  }

  if (value && validation.minLength && value.length < validation.minLength) {
    errors.push(`Minimum length is ${validation.minLength}`)
  }

  if (value && validation.maxLength && value.length > validation.maxLength) {
    errors.push(`Maximum length is ${validation.maxLength}`)
  }

  return errors
}

const formsRoutes = require("./routes/forms")

app.use("/api/forms", formsRoutes)

// Routes

// GET /form-schema - Returns the form schema
app.get("/form-schema", (req, res) => {
  try {
    const schemaPath = path.join(__dirname, "formSchema.json")

    if (!fs.existsSync(schemaPath)) {
      return res.status(404).json({
        error: "Form schema not found. Please run the scraper first.",
      })
    }

    const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"))
    res.json(schema)
  } catch (error) {
    console.error("Error reading form schema:", error)
    res.status(500).json({ error: "Failed to load form schema" })
  }
})

// POST /submit - Validates and stores form submission
app.post("/submit", async (req, res) => {
  try {
    const formData = req.body

    // Load form schema for validation
    const schemaPath = path.join(__dirname, "formSchema.json")
    const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"))

    // Validate all fields
    const validationErrors = {}

    schema.steps.forEach((step) => {
      step.fields.forEach((field) => {
        const value = formData[field.name]
        const errors = validateField(value, field.validation)

        if (errors.length > 0) {
          validationErrors[field.name] = errors
        }
      })
    })

    // If validation errors exist, return them
    if (Object.keys(validationErrors).length > 0) {
      return res.status(400).json({
        error: "Validation failed",
        validationErrors,
      })
    }

    // Create new submission
    const submission = new Submission({
      aadhaar: formData.aadhaar,
      otp: formData.otp,
      pan: formData.pan,
      name: formData.name,
      mobile: formData.mobile,
      email: formData.email,
    })

    // Save to database
    await submission.save()

    res.status(201).json({
      message: "Form submitted successfully",
      submissionId: submission._id,
      status: submission.status,
    })
  } catch (error) {
    console.error("Submission error:", error)

    if (error.name === "ValidationError") {
      const validationErrors = {}
      Object.keys(error.errors).forEach((key) => {
        validationErrors[key] = [error.errors[key].message]
      })

      return res.status(400).json({
        error: "Validation failed",
        validationErrors,
      })
    }

    res.status(500).json({ error: "Failed to submit form" })
  }
})

// GET /submissions - Get all submissions (for admin/testing)
app.get("/submissions", async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ submittedAt: -1 })
    res.json(submissions)
  } catch (error) {
    console.error("Error fetching submissions:", error)
    res.status(500).json({ error: "Failed to fetch submissions" })
  }
})

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Health check: http://localhost:${PORT}/health`)
  console.log(`Form schema: http://localhost:${PORT}/form-schema`)
})

module.exports = app
