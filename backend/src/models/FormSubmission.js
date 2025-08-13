export const FormSubmissionSchema = {
  // Step 1 fields
  aadhaar: { type: String, required: true, length: 12 },
  name: { type: String, required: true },
  mobile: { type: String, required: true, length: 10 },
  consent: { type: Boolean, required: true },

  // Step 2 fields (optional for step 1 submissions)
  organizationType: { type: String },
  pan: { type: String },
  panHolderName: { type: String },
  dateOfBirth: { type: Date },
  pincode: { type: String, length: 6 },
  city: { type: String },
  district: { type: String },
  state: { type: String },
  address: { type: String },

  // Metadata
  step: { type: Number, required: true },
  referenceNumber: { type: String, unique: true },
  submissionDate: { type: Date, default: Date.now },
  status: { type: String, enum: ["draft", "submitted", "approved", "rejected"], default: "draft" },

  // Verification status
  aadhaarVerified: { type: Boolean, default: false },
  mobileVerified: { type: Boolean, default: false },
  panVerified: { type: Boolean, default: false },
}

export const validateFormData = (data, step) => {
  const errors = []

  // Step 1 validation
  if (step >= 1) {
    if (!data.aadhaar || data.aadhaar.length !== 12) {
      errors.push({ field: "aadhaar", message: "Valid 12-digit Aadhaar number is required" })
    }
    if (!data.name || data.name.trim().length === 0) {
      errors.push({ field: "name", message: "Name is required" })
    }
    if (!data.mobile || data.mobile.length !== 10) {
      errors.push({ field: "mobile", message: "Valid 10-digit mobile number is required" })
    }
    if (!data.consent) {
      errors.push({ field: "consent", message: "Consent is required" })
    }
  }

  // Step 2 validation
  if (step >= 2) {
    const requiredFields = [
      "organizationType",
      "pan",
      "panHolderName",
      "dateOfBirth",
      "pincode",
      "city",
      "district",
      "state",
      "address",
    ]

    requiredFields.forEach((field) => {
      if (!data[field] || data[field].toString().trim().length === 0) {
        errors.push({ field, message: `${field} is required` })
      }
    })

    // PAN format validation
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
    if (data.pan && !panRegex.test(data.pan.toUpperCase())) {
      errors.push({ field: "pan", message: "Invalid PAN format" })
    }

    // PIN code validation
    if (data.pincode && data.pincode.length !== 6) {
      errors.push({ field: "pincode", message: "PIN code must be 6 digits" })
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}
