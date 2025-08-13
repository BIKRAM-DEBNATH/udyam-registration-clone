const mongoose = require("mongoose")

const udyamRegistrationSchema = new mongoose.Schema(
  {
    // Reference number for the registration
    referenceNumber: {
      type: String,
      unique: true,
      required: true,
    },

    // Step 1: Aadhaar Verification
    aadhaar: {
      type: String,
      required: true,
      length: 12,
    },
    entrepreneurName: {
      type: String,
      required: true,
    },
    mobile: {
      type: String,
      required: true,
      length: 10,
    },
    isOTPVerified: {
      type: Boolean,
      default: false,
    },

    // PAN Verification
    organizationType: {
      type: String,
      required: true,
    },
    pan: {
      type: String,
      required: true,
      match: /^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$/,
    },
    panHolderName: {
      type: String,
      required: true,
    },
    dateOfBirth: {
      type: String,
      required: true,
    },
    isPANVerified: {
      type: Boolean,
      default: false,
    },

    // Step 2: Enterprise Details
    enterpriseName: {
      type: String,
      required: true,
    },
    tradeName: {
      type: String,
    },
    dateOfCommencement: {
      type: String,
      required: true,
    },

    // Address Details
    flatNumber: {
      type: String,
    },
    buildingName: {
      type: String,
    },
    roadStreet: {
      type: String,
      required: true,
    },
    areaLocality: {
      type: String,
      required: true,
    },
    pincode: {
      type: String,
      required: true,
      length: 6,
    },
    city: {
      type: String,
      required: true,
    },
    district: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },

    // Contact Details
    email: {
      type: String,
      required: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },

    // Bank Details
    bankName: {
      type: String,
      required: true,
    },
    branchName: {
      type: String,
      required: true,
    },
    accountNumber: {
      type: String,
      required: true,
    },
    ifscCode: {
      type: String,
      required: true,
      match: /^[A-Z]{4}0[A-Z0-9]{6}$/,
    },

    // Activity Details
    mainActivity: {
      type: String,
      required: true,
    },
    nicCode: {
      type: String,
      required: true,
    },

    // Investment Details
    plantMachinery: {
      type: Number,
      default: 0,
    },
    equipmentInvestment: {
      type: Number,
      default: 0,
    },

    // Employment Details
    numberOfEmployees: {
      type: Number,
      default: 0,
    },

    // Status
    registrationStatus: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
    },

    // Submission tracking
    submittedAt: {
      type: Date,
      default: Date.now,
    },

    // Consent flags
    aadhaarConsent: {
      type: Boolean,
      required: true,
    },
    panConsent: {
      type: Boolean,
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

// Generate reference number before saving
udyamRegistrationSchema.pre("save", function (next) {
  if (!this.referenceNumber) {
    const year = new Date().getFullYear()
    const randomNum = Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, "0")
    this.referenceNumber = `UDYAM-REG-${year}-${randomNum}`
  }
  next()
})

module.exports = mongoose.model("UdyamRegistration", udyamRegistrationSchema)
