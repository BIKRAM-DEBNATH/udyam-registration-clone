const express = require("express")
const router = express.Router()
const FormData = require("../models/FormData")
const UdyamRegistration = require("../models/UdyamRegistration")
const formSchema = require("../formSchema.json")
const otpService = require("../services/otpService")

// Get form schema for a specific step
router.get("/schema/:step", (req, res) => {
  const step = Number.parseInt(req.params.step)

  if (step < 1 || step > 2) {
    return res.status(400).json({ error: "Invalid step number" })
  }

  const stepSchema = formSchema.steps.find((s) => s.stepNumber === step)
  if (!stepSchema) {
    return res.status(404).json({ error: "Step not found" })
  }

  res.json(stepSchema)
})

// Validate form data
router.post("/validate/:step", async (req, res) => {
  const step = Number.parseInt(req.params.step)
  const formData = req.body

  const stepSchema = formSchema.steps.find((s) => s.stepNumber === step)
  if (!stepSchema) {
    return res.status(404).json({ error: "Step not found" })
  }

  const errors = []

  // Validate each field
  stepSchema.fields.forEach((field) => {
    const value = formData[field.name]

    // Required field validation
    if (field.required && (!value || value.toString().trim() === "")) {
      errors.push({
        field: field.name,
        message: `${field.label} is required`,
      })
      return
    }

    // Skip further validation if field is empty and not required
    if (!value) return

    // Type-specific validation
    switch (field.type) {
      case "email":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(value)) {
          errors.push({
            field: field.name,
            message: "Please enter a valid email address",
          })
        }
        break

      case "tel":
        const phoneRegex = /^[6-9]\d{9}$/
        if (!phoneRegex.test(value.replace(/\D/g, ""))) {
          errors.push({
            field: field.name,
            message: "Please enter a valid 10-digit mobile number",
          })
        }
        break

      case "text":
        if (field.validation) {
          if (field.validation.minLength && value.length < field.validation.minLength) {
            errors.push({
              field: field.name,
              message: `${field.label} must be at least ${field.validation.minLength} characters`,
            })
          }
          if (field.validation.maxLength && value.length > field.validation.maxLength) {
            errors.push({
              field: field.name,
              message: `${field.label} must not exceed ${field.validation.maxLength} characters`,
            })
          }
          if (field.validation.pattern) {
            const regex = new RegExp(field.validation.pattern)
            if (!regex.test(value)) {
              errors.push({
                field: field.name,
                message: field.validation.message || `${field.label} format is invalid`,
              })
            }
          }
        }
        break
    }
  })

  res.json({
    isValid: errors.length === 0,
    errors,
  })
})

// Submit form data
router.post("/submit/:step", async (req, res) => {
  try {
    const step = Number.parseInt(req.params.step)
    const formData = req.body

    if (step === 1) {
      // For step 1, just validate and store temporarily
      const stepSchema = formSchema.steps.find((s) => s.stepNumber === step)
      if (!stepSchema) {
        return res.status(404).json({ error: "Step not found" })
      }

      // Validate the data
      const errors = []
      stepSchema.fields.forEach((field) => {
        const value = formData[field.name]
        if (field.required && (!value || value.toString().trim() === "")) {
          errors.push({
            field: field.name,
            message: `${field.label} is required`,
          })
        }
      })

      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          errors,
        })
      }

      // Save step 1 data temporarily
      const submission = new FormData({
        step,
        formData,
        isComplete: false,
      })
      await submission.save()

      res.json({
        success: true,
        message: `Step ${step} submitted successfully`,
        submissionId: submission._id,
      })
    } else if (step === 2) {
      // For step 2, create complete Udyam registration
      try {
        // Check if mobile number is verified
        if (!otpService.isVerified(formData.mobile)) {
          return res.status(400).json({
            success: false,
            error: "Please verify your mobile number with OTP before proceeding",
          })
        }

        // Create new Udyam registration with all data
        const udyamRegistration = new UdyamRegistration({
          // Step 1 data
          aadhaar: formData.aadhaar,
          entrepreneurName: formData.entrepreneurName,
          mobile: formData.mobile,
          isOTPVerified: true,

          // PAN data
          organizationType: formData.organizationType,
          pan: formData.pan,
          panHolderName: formData.panHolderName,
          dateOfBirth: formData.dateOfBirth,
          isPANVerified: true,

          // Step 2 data
          enterpriseName: formData.enterpriseName,
          tradeName: formData.tradeName,
          dateOfCommencement: formData.dateOfCommencement,

          // Address
          flatNumber: formData.flatNumber,
          buildingName: formData.buildingName,
          roadStreet: formData.roadStreet,
          areaLocality: formData.areaLocality,
          pincode: formData.pincode,
          city: formData.city,
          district: formData.district,
          state: formData.state,

          // Contact
          email: formData.email,

          // Bank details
          bankName: formData.bankName,
          branchName: formData.branchName,
          accountNumber: formData.accountNumber,
          ifscCode: formData.ifscCode,

          // Activity
          mainActivity: formData.mainActivity,
          nicCode: formData.nicCode,

          // Investment
          plantMachinery: formData.plantMachinery || 0,
          equipmentInvestment: formData.equipmentInvestment || 0,

          // Employment
          numberOfEmployees: formData.numberOfEmployees || 0,

          // Consent
          aadhaarConsent: formData.aadhaarConsent || false,
          panConsent: formData.panConsent || false,
        })

        await udyamRegistration.save()

        res.json({
          success: true,
          message: "Udyam Registration submitted successfully",
          referenceNumber: udyamRegistration.referenceNumber,
          submissionId: udyamRegistration._id,
        })
      } catch (error) {
        console.error("Registration creation error:", error)
        res.status(500).json({
          success: false,
          error: "Failed to create registration",
        })
      }
    }
  } catch (error) {
    console.error("Submission error:", error)
    res.status(500).json({
      success: false,
      error: "Internal server error",
    })
  }
})

// Get all submissions
router.get("/submissions", async (req, res) => {
  try {
    const submissions = await FormData.find().sort({ createdAt: -1 })
    res.json(submissions)
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch submissions" })
  }
})

router.post("/send-otp", async (req, res) => {
  try {
    const { mobileNumber } = req.body

    if (!mobileNumber) {
      return res.status(400).json({
        success: false,
        error: "Mobile number is required",
      })
    }

    // Validate mobile number format
    const phoneRegex = /^[6-9]\d{9}$/
    if (!phoneRegex.test(mobileNumber.replace(/\D/g, ""))) {
      return res.status(400).json({
        success: false,
        error: "Please enter a valid 10-digit mobile number",
      })
    }

    const result = await otpService.sendOTP(mobileNumber)

    if (result.success) {
      res.json({
        success: true,
        message: result.message,
        expiresIn: 300, // 5 minutes
        // Include demo OTP for development
        ...(result.demoOTP && { demoOTP: result.demoOTP }),
      })
    } else {
      res.status(500).json({
        success: false,
        error: result.message || "Failed to send OTP",
      })
    }
  } catch (error) {
    console.error("Send OTP error:", error)
    res.status(500).json({
      success: false,
      error: "Internal server error",
    })
  }
})

router.post("/verify-otp", async (req, res) => {
  try {
    const { mobileNumber, otp } = req.body

    if (!mobileNumber || !otp) {
      return res.status(400).json({
        success: false,
        message: "Mobile number and OTP are required",
      })
    }

    const result = await otpService.verifyOTP(mobileNumber, otp)

    if (result.success) {
      res.json({
        success: true,
        message: result.message,
      })
    } else {
      res.status(400).json({
        success: false,
        message: result.message || "Invalid OTP",
      })
    }
  } catch (error) {
    console.error("Verify OTP error:", error)
    res.status(500).json({
      success: false,
      error: "Internal server error",
    })
  }
})

module.exports = router
