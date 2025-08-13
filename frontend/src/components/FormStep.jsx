"use client"

import { useState, useEffect } from "react"
import { useForm } from "../context/FormContext"
import axios from "axios"

import pinCodeService from "../services/pinCodeService"

function FormStep({ currentStep = 1, onNavigateToSuccess, onNavigateToStep }) {
  const {
    schemas,
    formData,
    loading,
    errors,
    loadSchema,
    validateForm,
    submitForm,
    updateFormData,
    setErrors,
    clearErrors,
  } = useForm()

  const [localFormData, setLocalFormData] = useState({})
  const [isValidating, setIsValidating] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isOTPVerified, setIsOTPVerified] = useState(false)
  const [isSendingOTP, setIsSendingOTP] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [otpValue, setOtpValue] = useState("")
  const [isVerifyingOTP, setIsVerifyingOTP] = useState(false)
  const [isPANVerified, setIsPANVerified] = useState(false)
  const [isValidatingPAN, setIsValidatingPAN] = useState(false)
  const [currentStepState, setCurrentStep] = useState(currentStep)

  const [isSubmissionSuccessful, setIsSubmissionSuccessful] = useState(false)
  const [referenceNumber, setReferenceNumber] = useState("")
  const [showDetails, setShowDetails] = useState(false)

  const [pinCodeLoading, setPinCodeLoading] = useState(false)
  const [pinCodeError, setPinCodeError] = useState("")

  const currentSchema = schemas[`step${currentStep}`]
  const currentFormData = formData[`step${currentStep}`] || {}

  useEffect(() => {
    if (!currentSchema) {
      loadSchema(currentStep)
    }
  }, [currentStep, currentSchema])

  useEffect(() => {
    setLocalFormData(currentFormData)
  }, [currentFormData])

  const handleFieldChange = (fieldName, value) => {
    const updatedData = { ...localFormData, [fieldName]: value }
    setLocalFormData(updatedData)
    updateFormData(currentStep, updatedData)

    if (errors[fieldName]) {
      const newErrors = { ...errors }
      delete newErrors[fieldName]
      setErrors(newErrors)
    }
  }

  const handleAutoFill = (autoFillData) => {
    const updatedData = { ...localFormData, ...autoFillData }
    setLocalFormData(updatedData)
    updateFormData(currentStep, updatedData)

    // Clear any existing errors for auto-filled fields
    const newErrors = { ...errors }
    Object.keys(autoFillData).forEach((field) => {
      delete newErrors[field]
    })
    setErrors(newErrors)
  }

  const handleValidation = async () => {
    setIsValidating(true)
    clearErrors()

    try {
      const validation = await validateForm(currentStep, localFormData)

      if (!validation.isValid) {
        const errorMap = {}
        validation.errors.forEach((error) => {
          errorMap[error.field] = error.message
        })
        setErrors(errorMap)
        return false
      }

      return true
    } catch (error) {
      setErrors({ general: "Validation failed. Please try again." })
      return false
    } finally {
      setIsValidating(false)
    }
  }

  const handleSendOTP = async () => {
    const mobile = localFormData.mobile
    if (!mobile || mobile.length !== 10) {
      setErrors({ mobile: "Please enter a valid 10-digit mobile number" })
      return
    }

    setIsSendingOTP(true)
    setErrors({})

    try {
      const response = await axios.post("http://localhost:5000/api/forms/send-otp", {
        mobileNumber: mobile,
      })

      if (response.data.success) {
        setOtpSent(true)
        if (response.data.demoOTP) {
          console.log("Demo OTP:", response.data.demoOTP)
          alert(`Demo OTP: ${response.data.demoOTP}`)
        }
      } else {
        setErrors({ mobile: response.data.message })
      }
    } catch (error) {
      setErrors({ mobile: error.response?.data?.error || "Failed to send OTP" })
    } finally {
      setIsSendingOTP(false)
    }
  }

  const handleVerifyOTP = async () => {
    if (!otpValue || otpValue.length !== 6) {
      setErrors({ otp: "Please enter a valid 6-digit OTP" })
      return
    }

    setIsVerifyingOTP(true)
    setErrors({})

    try {
      const response = await axios.post("http://localhost:5000/api/forms/verify-otp", {
        mobileNumber: localFormData.mobile,
        otp: otpValue,
      })

      if (response.data.success) {
        setIsOTPVerified(true)
        setOtpValue("")
      } else {
        setErrors({ otp: response.data.message || "Invalid OTP" })
      }
    } catch (error) {
      setErrors({ otp: error.response?.data?.error || "OTP verification failed" })
    } finally {
      setIsVerifyingOTP(false)
    }
  }

  const handleBackToMobile = () => {
    setOtpSent(false)
    setIsOTPVerified(false)
  }

  const isFormComplete = () => {
    if (currentStep === 1) {
      const hasAadhaar = localFormData.aadhaar && localFormData.aadhaar.length === 12
      const hasMobile = localFormData.mobile && localFormData.mobile.length === 10
      const hasName = localFormData.name && localFormData.name.trim() !== ""

      return hasAadhaar && hasMobile && hasName && isOTPVerified && isPANVerified
    }

    if (currentStep === 2) {
      const requiredFields = {
        organizationType: localFormData.organizationType,
        pan: localFormData.pan,
        panHolderName: localFormData.panHolderName,
        dateOfBirth: localFormData.dateOfBirth,
        pincode: localFormData.pincode,
        city: localFormData.city,
        district: localFormData.district,
        state: localFormData.state,
        address: localFormData.address,
      }

      // Check if all required fields are filled
      const allFieldsFilled = Object.values(requiredFields).every((value) => value && value.toString().trim() !== "")

      // Check PAN format
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
      const isPANValid = localFormData.pan && panRegex.test(localFormData.pan.toUpperCase())

      // Check PIN code format
      const isPinValid = localFormData.pincode && localFormData.pincode.length === 6

      return allFieldsFilled && isPANValid && isPinValid
    }

    return false
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrors({})

    try {
      const allFormData = {
        ...localFormData,
        aadhaarConsent: true,
        panConsent: true,
        step: currentStep,
      }

      console.log("Submitting form data:", allFormData)

      const result = await submitForm(currentStep, allFormData)
      console.log("Submission result:", result)

      if (result && result.success) {
                    alert("Form submitted successfully......")

        if (currentStep === 2) {
          const refNum = result.referenceNumber || `UDYAM-REG-${Date.now()}`
          setReferenceNumber(refNum)
          localStorage.setItem("udyamFormData", JSON.stringify(allFormData))
          localStorage.setItem("referenceNumber", refNum)
          setIsSubmissionSuccessful(true)
        } else {
          console.log("onNavigateToStep type:", typeof onNavigateToStep)
          console.log("onNavigateToStep value:", onNavigateToStep)

          if (onNavigateToStep && typeof onNavigateToStep === "function") {
            console.log("Calling onNavigateToStep with:", currentStep + 1)
            onNavigateToStep(currentStep + 1)
          } else {
            console.error("onNavigateToStep is not available or not a function:", onNavigateToStep)
            // Fallback: just increment step locally if possible
            // alert("Navigation function not available. Please refresh the page.")
          }
        }
      } else {
        console.error("Submission failed:", result)
        setErrors({ general: result?.error || result?.message || "Submission failed. Please try again." })
      }
    } catch (error) {
      console.error("Form submission error:", error)
      setErrors({ general: "Submission failed. Please check your connection and try again." })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStartNew = () => {
    localStorage.removeItem("udyamFormData")
    localStorage.removeItem("referenceNumber")
    setIsSubmissionSuccessful(false)
    setReferenceNumber("")
    setLocalFormData({})
    if (onNavigateToStep && typeof onNavigateToStep === "function") {
      onNavigateToStep(1)
    } else {
      console.error("onNavigateToStep not available for starting new form")
    }
  }

  const handlePrint = () => {
    window.print()
  }

  if (isSubmissionSuccessful) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
        {/* Print Styles */}
        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .print-area, .print-area * {
              visibility: visible;
            }
            .print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            .no-print {
              display: none !important;
            }
            .print-header {
              text-align: center;
              margin-bottom: 2rem;
              border-bottom: 2px solid #2563eb;
              padding-bottom: 1rem;
            }
          }
        `}</style>

        {/* Government Header */}
        <div style={{ backgroundColor: "#2563eb", color: "white", padding: "1rem 1.5rem" }}>
          <div style={{ maxWidth: "72rem", margin: "0 auto", display: "flex", alignItems: "center", gap: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div
                style={{
                  width: "3rem",
                  height: "3rem",
                  backgroundColor: "white",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div style={{ color: "#2563eb", fontWeight: "bold", fontSize: "0.875rem" }}>GOI</div>
              </div>
              <div>
                <div style={{ fontSize: "0.875rem", fontWeight: "500" }}>सूक्ष्म, लघु और मध्यम उद्यम मंत्रालय</div>
                <div style={{ fontSize: "0.75rem", opacity: "0.9" }}>Ministry of Micro, Small & Medium Enterprises</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="print-area" style={{ maxWidth: "72rem", margin: "0 auto", padding: "2rem 1.5rem" }}>
          {/* Success Message */}
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <div
              style={{
                width: "80px",
                height: "80px",
                background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1rem",
                color: "white",
                fontSize: "2rem",
              }}
            >
              ✓
            </div>

            <h1 style={{ color: "#10b981", fontSize: "2rem", fontWeight: "700", marginBottom: "0.5rem" }}>
              Registration Successful!
            </h1>

            <p style={{ color: "#6b7280", fontSize: "1.1rem", marginBottom: "2rem" }}>
              Your Udyam registration has been submitted successfully and stored in the database.
            </p>
          </div>

          {/* Reference Number Card */}
          <div
            style={{
              background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
              color: "white",
              borderRadius: "12px",
              padding: "2rem",
              marginBottom: "2rem",
              textAlign: "center",
              boxShadow: "0 10px 25px rgba(37, 99, 235, 0.2)",
            }}
          >
            <h2 style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "1rem" }}>
              Registration Reference Number
            </h2>
            <div
              style={{
                fontSize: "2rem",
                fontWeight: "bold",
                fontFamily: "monospace",
                letterSpacing: "2px",
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                padding: "1rem",
                borderRadius: "8px",
                border: "2px dashed rgba(255, 255, 255, 0.3)",
              }}
            >
              {referenceNumber}
            </div>
            <p style={{ marginTop: "1rem", opacity: "0.9" }}>
              Please save this reference number for future correspondence
            </p>
          </div>

          {/* Action Buttons */}
          <div
            className="no-print"
            style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}
          >
            <button
              onClick={handlePrint}
              style={{
                backgroundColor: "#2563eb",
                color: "white",
                padding: "0.75rem 2rem",
                borderRadius: "8px",
                border: "none",
                fontSize: "1rem",
                fontWeight: "500",
                cursor: "pointer",
                transition: "background-color 0.2s",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
              onMouseOver={(e) => (e.target.style.backgroundColor = "#1d4ed8")}
              onMouseOut={(e) => (e.target.style.backgroundColor = "#2563eb")}
            >
              🖨️ Print Confirmation
            </button>

            <button
              onClick={handleStartNew}
              style={{
                backgroundColor: "#6b7280",
                color: "white",
                padding: "0.75rem 2rem",
                borderRadius: "8px",
                border: "none",
                fontSize: "1rem",
                fontWeight: "500",
                cursor: "pointer",
                transition: "background-color 0.2s",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
              onMouseOver={(e) => (e.target.style.backgroundColor = "#4b5563")}
              onMouseOut={(e) => (e.target.style.backgroundColor = "#6b7280")}
            >
              ➕ Start New Registration
            </button>
          </div>
        </div>
      </div>
    )
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      if (onNavigateToStep && typeof onNavigateToStep === "function") {
        onNavigateToStep(currentStep - 1)
      } else {
        console.error("onNavigateToStep not available for going to previous step")
      }
    }
  }

  if (loading || !currentSchema) {
    return (
      <div className="form-container">
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <div className="loading-spinner" style={{ margin: "0 auto" }}></div>
          <p style={{ marginTop: "1rem" }}>Loading form...</p>
        </div>
      </div>
    )
  }

  const validatePAN = async () => {
    setIsValidatingPAN(true)

    try {
      // PAN format validation: 5 letters, 4 digits, 1 letter (e.g., GTEPD4256B)
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/

      if (!panRegex.test(localFormData.pan)) {
        setErrors({ pan: "Invalid PAN format. Please enter in format: GTEPD4256B" })
        return
      }

      // Simulate PAN validation API call
      await new Promise((resolve) => setTimeout(resolve, 2000))

      setIsPANVerified(true)
      clearErrors()
    } catch (error) {
      setErrors({ pan: "PAN validation failed. Please try again." })
    } finally {
      setIsValidatingPAN(false)
    }
  }

  const handlePinCodeChange = async (value) => {
    const pinCode = value.replace(/\D/g, "").substring(0, 6)

    console.log("[PIN Code Debug] Input value:", value)
    console.log("[PIN Code Debug] Processed PIN code:", pinCode)
    console.log("[PIN Code Debug] PIN code length:", pinCode.length)

    // Update form data directly to ensure 6 digits are stored
    setLocalFormData((prev) => {
      const updated = {
        ...prev,
        pincode: pinCode,
      }
      console.log("[PIN Code Debug] Updated form data:", updated.pincode)
      return updated
    })

    // Clear previous error
    setPinCodeError("")

    // If PIN code is 6 digits, fetch location data
    if (pinCode.length === 6) {
      setPinCodeLoading(true)
      try {
        const locationData = await pinCodeService.getLocationByPinCode(pinCode)

        // Auto-fill address fields
        const autoFillData = {
          city: locationData.city,
          district: locationData.city,
          state: locationData.state,
        }

        handleAutoFill(autoFillData)
        console.log("[PIN Code] Auto-filled address:", autoFillData)
      } catch (error) {
        console.error("[PIN Code] Error:", error.message)
        setPinCodeError("Unable to fetch location for this PIN code")
      } finally {
        setPinCodeLoading(false)
      }
    }
  }

  const spinKeyframes = `
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `

  const autoFilledFields = {
    city: localFormData.city,
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <style>{spinKeyframes}</style>
      {/* Government Header */}
      <div style={{ backgroundColor: "#2563eb", color: "white", padding: "1rem 1.5rem" }}>
        <div style={{ maxWidth: "72rem", margin: "0 auto", display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div
              style={{
                width: "3rem",
                height: "3rem",
                backgroundColor: "white",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ color: "#2563eb", fontWeight: "bold", fontSize: "0.875rem" }}>GOI</div>
            </div>
            <div>
              <div style={{ fontSize: "0.875rem", fontWeight: "500" }}>सूक्ष्म, लघु और मध्यम उद्यम मंत्रालय</div>
              <div style={{ fontSize: "0.75rem", opacity: "0.9" }}>Ministry of Micro, Small & Medium Enterprises</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: "72rem", margin: "0 auto", padding: "2rem 1.5rem" }}>
        <h1
          style={{
            fontSize: "1.5rem",
            fontWeight: "600",
            color: "#1f2937",
            marginBottom: "2rem",
            textAlign: "center",
          }}
        >
          UDYAM REGISTRATION FORM - For New Enterprise who are not Registered yet as MSME
        </h1>

        {/* Form Container */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "0.5rem",
            boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
            border: "1px solid #e5e7eb",
            overflow: "hidden",
          }}
        >
          {/* Blue Header */}
          <div style={{ backgroundColor: "#3b82f6", color: "white", padding: "1rem 1.5rem" }}>
            <h2 style={{ fontSize: "1.125rem", fontWeight: "600" }}>Aadhaar Verification With OTP</h2>
          </div>

          <div style={{ padding: "1.5rem" }}>
            <form onSubmit={handleSubmit}>
              {errors.general && (
                <div
                  style={{
                    backgroundColor: "#fef2f2",
                    border: "1px solid #fecaca",
                    borderRadius: "0.5rem",
                    padding: "1rem",
                    marginBottom: "1.5rem",
                  }}
                >
                  <p style={{ color: "#b91c1c", fontSize: "0.875rem" }}>{errors.general}</p>
                </div>
              )}

              {/* Two Column Layout */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                  gap: "2rem",
                  marginBottom: "1.5rem",
                }}
              >
                {/* Left Column - Aadhaar */}
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.875rem",
                      fontWeight: "600",
                      color: "#374151",
                      marginBottom: "0.5rem",
                    }}
                  >
                    1. Aadhaar Number/ आधार संख्या
                  </label>
                  <input
                    type="text"
                    placeholder="Your Aadhaar No"
                    value={localFormData.aadhaar || ""}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 12)
                      handleFieldChange("aadhaar", value)
                    }}
                    style={{
                      width: "100%",
                      padding: "0.75rem 1rem",
                      border: errors.aadhaar ? "1px solid #fca5a5" : "1px solid #d1d5db",
                      borderRadius: "0.5rem",
                      color: "#374151",
                      backgroundColor: errors.aadhaar ? "#fef2f2" : "white",
                      fontSize: "1rem",
                      outline: "none",
                    }}
                    maxLength={12}
                    onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                    onBlur={(e) => (e.target.style.borderColor = errors.aadhaar ? "#fca5a5" : "#d1d5db")}
                  />
                  {errors.aadhaar && (
                    <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.25rem" }}>{errors.aadhaar}</p>
                  )}
                </div>

                {/* Right Column - Name */}
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.875rem",
                      fontWeight: "600",
                      color: "#374151",
                      marginBottom: "0.5rem",
                    }}
                  >
                    2. Name of Entrepreneur / उद्यमी का नाम
                  </label>
                  <input
                    type="text"
                    placeholder="Name as per Aadhaar"
                    value={localFormData.name || ""}
                    onChange={(e) => handleFieldChange("name", e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.75rem 1rem",
                      border: errors.name ? "1px solid #fca5a5" : "1px solid #d1d5db",
                      borderRadius: "0.5rem",
                      color: "#374151",
                      backgroundColor: errors.name ? "#fef2f2" : "white",
                      fontSize: "1rem",
                      outline: "none",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                    onBlur={(e) => (e.target.style.borderColor = errors.name ? "#fca5a5" : "#d1d5db")}
                  />
                  {errors.name && (
                    <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.25rem" }}>{errors.name}</p>
                  )}
                </div>
              </div>

              {/* Mobile Number Field */}
              {localFormData.aadhaar && localFormData.aadhaar.length === 12 && (
                <div style={{ marginBottom: "1.5rem" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.875rem",
                      fontWeight: "600",
                      color: "#374151",
                      marginBottom: "0.5rem",
                    }}
                  >
                    Mobile Number / मोबाइल नंबर
                  </label>
                  <input
                    type="text"
                    placeholder="Enter 10-digit mobile number"
                    value={localFormData.mobile || ""}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 10)
                      handleFieldChange("mobile", value)
                    }}
                    style={{
                      width: "100%",
                      padding: "0.75rem 1rem",
                      border: errors.mobile ? "1px solid #fca5a5" : "1px solid #d1d5db",
                      borderRadius: "0.5rem",
                      color: "#374151",
                      backgroundColor: errors.mobile ? "#fef2f2" : "white",
                      fontSize: "1rem",
                      outline: "none",
                    }}
                    maxLength={10}
                    onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                    onBlur={(e) => (e.target.style.borderColor = errors.mobile ? "#fca5a5" : "#d1d5db")}
                  />
                  {errors.mobile && (
                    <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.25rem" }}>{errors.mobile}</p>
                  )}
                </div>
              )}

              {/* Instructions */}
              <div style={{ marginBottom: "1.5rem", fontSize: "0.875rem", color: "#374151" }}>
                <ul style={{ listStyleType: "disc", paddingLeft: "1.5rem", lineHeight: "1.6" }}>
                  <li style={{ marginBottom: "0.5rem" }}>Aadhaar number shall be required for Udyam Registration.</li>
                  <li style={{ marginBottom: "0.5rem" }}>
                    The Aadhaar number shall be of the proprietor in the case of a proprietorship firm, of the managing
                    partner in the case of a partnership firm and of a karta in the case of a Hindu Undivided Family
                    (HUF).
                  </li>
                  <li style={{ marginBottom: "0.5rem" }}>
                    In case of a Company or a Limited Liability Partnership or a Cooperative Society or a Society or a
                    Trust, the organisation or its authorised signatory shall provide its GSTIN(As per applicability of
                    CGST Act 2017 and as notified by the ministry of MSME{" "}
                    <a href="#" style={{ color: "#2563eb", textDecoration: "underline" }}>
                      vide S.O. 1055(E) dated 05th March 2021
                    </a>
                    ) and PAN along with its Aadhaar number.
                  </li>
                </ul>
              </div>

              {/* Consent Checkbox */}
              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "0.75rem",
                    fontSize: "0.875rem",
                    color: "#374151",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={localFormData.consent || false}
                    onChange={(e) => handleFieldChange("consent", e.target.checked)}
                    style={{ marginTop: "0.25rem", width: "1rem", height: "1rem" }}
                  />
                  <span>
                    I, the holder of the above Aadhaar, hereby give my consent to Ministry of MSME, Government of India,
                    for using my Aadhaar number as alloted by UIDAI for Udyam Registration. NIC / Ministry of MSME,
                    Government of India, have informed me that my aadhaar data will not be stored/shared. / मैं, आधार
                    धारक, इस प्रकार उद्यम पंजीकरण के लिए यूआईडीएआई के साथ अपने आधार संख्या का उपयोग करने के लिए यूआईडीएआई के साथ अपनी
                    सहमति देता हूं। एनआईसी / यूआईडीएआई मंत्रालय, भारत सरकार ने मुझे सूचित किया है कि मेरा आधार डेटा संग्रहीत / साझा नहीं
                    किया जाएगा।
                  </span>
                </label>
                {errors.consent && (
                  <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.25rem" }}>{errors.consent}</p>
                )}
              </div>

              {/* OTP Section */}
              {currentStep === 1 &&
                localFormData.mobile &&
                localFormData.mobile.length === 10 &&
                localFormData.consent &&
                !isOTPVerified && (
                  <div style={{ marginBottom: "1.5rem" }}>
                    {!otpSent ? (
                      <button
                        type="button"
                        onClick={handleSendOTP}
                        disabled={isSendingOTP}
                        style={{
                          backgroundColor: isSendingOTP ? "#93c5fd" : "#2563eb",
                          color: "white",
                          padding: "0.75rem 2rem",
                          borderRadius: "0.5rem",
                          fontWeight: "500",
                          border: "none",
                          cursor: isSendingOTP ? "not-allowed" : "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          transition: "background-color 0.2s",
                        }}
                        onMouseOver={(e) => !isSendingOTP && (e.target.style.backgroundColor = "#1d4ed8")}
                        onMouseOut={(e) => !isSendingOTP && (e.target.style.backgroundColor = "#2563eb")}
                      >
                        {isSendingOTP ? (
                          <>
                            <div
                              style={{
                                width: "1rem",
                                height: "1rem",
                                border: "2px solid white",
                                borderTop: "2px solid transparent",
                                borderRadius: "50%",
                                animation: "spin 1s linear infinite",
                              }}
                            ></div>
                            Sending OTP...
                          </>
                        ) : (
                          "Validate & Generate OTP"
                        )}
                      </button>
                    ) : (
                      <div
                        style={{
                          backgroundColor: "#eff6ff",
                          border: "1px solid #bfdbfe",
                          borderRadius: "0.5rem",
                          padding: "1rem",
                        }}
                      >
                        <p style={{ color: "#1e40af", marginBottom: "0.75rem", fontWeight: "500" }}>
                          OTP sent to +91 {localFormData.mobile}
                        </p>
                        <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                          <div style={{ flex: "1" }}>
                            <input
                              type="text"
                              placeholder="Enter 6-digit OTP"
                              value={otpValue}
                              onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, "").slice(0, 6)
                                setOtpValue(value)
                                if (errors.otp) {
                                  const newErrors = { ...errors }
                                  delete newErrors.otp
                                  setErrors(newErrors)
                                }
                              }}
                              style={{
                                width: "100%",
                                padding: "0.75rem 1rem",
                                border: errors.otp ? "1px solid #fca5a5" : "1px solid #d1d5db",
                                borderRadius: "0.5rem",
                                color: "#374151",
                                backgroundColor: errors.otp ? "#fef2f2" : "white",
                                fontSize: "1rem",
                                outline: "none",
                              }}
                              maxLength={6}
                              onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                              onBlur={(e) => (e.target.style.borderColor = errors.otp ? "#fca5a5" : "#d1d5db")}
                            />
                            {errors.otp && (
                              <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.25rem" }}>
                                {errors.otp}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={handleVerifyOTP}
                            disabled={isVerifyingOTP || otpValue.length !== 6}
                            style={{
                              backgroundColor: isVerifyingOTP || otpValue.length !== 6 ? "#9ca3af" : "#16a34a",
                              color: "white",
                              padding: "0.75rem 1.5rem",
                              borderRadius: "0.5rem",
                              fontWeight: "500",
                              border: "none",
                              cursor: isVerifyingOTP || otpValue.length !== 6 ? "not-allowed" : "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                              transition: "background-color 0.2s",
                            }}
                            onMouseOver={(e) =>
                              !(isVerifyingOTP || otpValue.length !== 6) && (e.target.style.backgroundColor = "#15803d")
                            }
                            onMouseOut={(e) =>
                              !(isVerifyingOTP || otpValue.length !== 6) && (e.target.style.backgroundColor = "#16a34a")
                            }
                          >
                            {isVerifyingOTP ? (
                              <>
                                <div
                                  style={{
                                    width: "1rem",
                                    height: "1rem",
                                    border: "2px solid white",
                                    borderTop: "2px solid transparent",
                                    borderRadius: "50%",
                                    animation: "spin 1s linear infinite",
                                  }}
                                ></div>
                                Verifying...
                              </>
                            ) : (
                              "Verify"
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

              {/* Success Message and PAN Section */}
              {isOTPVerified && (
                <div style={{ marginBottom: "1.5rem" }}>
                  {/* Success Message */}
                  <div
                    style={{
                      backgroundColor: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: "0.5rem",
                      padding: "1rem",
                      marginBottom: "1.5rem",
                    }}
                  >
                    <p style={{ color: "#166534", fontWeight: "500" }}>
                      Your Aadhaar has been successfully verified. You can continue Udyam Registration process.
                    </p>
                  </div>

                  {/* PAN Verification Section */}
                  <div
                    style={{
                      backgroundColor: "white",
                      borderRadius: "0.5rem",
                      boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
                      border: "1px solid #e5e7eb",
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ backgroundColor: "#16a34a", color: "white", padding: "1rem 1.5rem" }}>
                      <h3 style={{ fontSize: "1.125rem", fontWeight: "600" }}>PAN Verification</h3>
                    </div>

                    <div style={{ padding: "1.5rem" }}>
                      {/* Two Column Layout for PAN Fields */}
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                          gap: "2rem",
                          marginBottom: "1.5rem",
                        }}
                      >
                        {/* Left Column - Type of Organisation */}
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "0.875rem",
                              fontWeight: "600",
                              color: "#374151",
                              marginBottom: "0.5rem",
                            }}
                          >
                            3. Type of Organisation / संगठन के प्रकार
                          </label>
                          <select
                            value={localFormData.organisationType || ""}
                            onChange={(e) => handleFieldChange("organisationType", e.target.value)}
                            style={{
                              width: "100%",
                              padding: "0.75rem 1rem",
                              border: errors.organisationType ? "1px solid #fca5a5" : "1px solid #d1d5db",
                              borderRadius: "0.5rem",
                              color: "#374151",
                              backgroundColor: errors.organisationType ? "#fef2f2" : "white",
                              fontSize: "1rem",
                              outline: "none",
                            }}
                            onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                            onBlur={(e) =>
                              (e.target.style.borderColor = errors.organisationType ? "#fca5a5" : "#d1d5db")
                            }
                          >
                            <option value="">Type of Organisation / संगठन के प्रकार</option>
                            <option value="proprietorship">Proprietorship</option>
                            <option value="partnership">Partnership</option>
                            <option value="company">Company</option>
                            <option value="llp">Limited Liability Partnership</option>
                            <option value="cooperative">Cooperative Society</option>
                            <option value="trust">Trust</option>
                            <option value="huf">Hindu Undivided Family</option>
                          </select>
                          {errors.organisationType && (
                            <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.25rem" }}>
                              {errors.organisationType}
                            </p>
                          )}
                        </div>

                        {/* Right Column - PAN */}
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "0.875rem",
                              fontWeight: "600",
                              color: "#374151",
                              marginBottom: "0.5rem",
                            }}
                          >
                            4.1 PAN/ पैन
                          </label>
                          <input
                            type="text"
                            placeholder="ENTER PAN NUMBER"
                            value={localFormData.pan || ""}
                            onChange={(e) => {
                              const value = e.target.value.toUpperCase().slice(0, 10)
                              handleFieldChange("pan", value)
                            }}
                            style={{
                              width: "100%",
                              padding: "0.75rem 1rem",
                              border: errors.pan ? "1px solid #fca5a5" : "1px solid #d1d5db",
                              borderRadius: "0.5rem",
                              color: "#374151",
                              backgroundColor: errors.pan ? "#fef2f2" : "white",
                              fontSize: "1rem",
                              outline: "none",
                            }}
                            maxLength={10}
                            onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                            onBlur={(e) => (e.target.style.borderColor = errors.pan ? "#fca5a5" : "#d1d5db")}
                          />
                          {errors.pan && (
                            <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.25rem" }}>{errors.pan}</p>
                          )}
                        </div>
                      </div>

                      {/* Second Row - Name and DOB */}
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                          gap: "2rem",
                          marginBottom: "1.5rem",
                        }}
                      >
                        {/* Left Column - Name of PAN Holder */}
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "0.875rem",
                              fontWeight: "600",
                              color: "#374151",
                              marginBottom: "0.5rem",
                            }}
                          >
                            4.1.1 Name of PAN Holder / पैन धारक का नाम
                          </label>
                          <input
                            type="text"
                            placeholder="Name as per PAN"
                            value={localFormData.panHolderName || ""}
                            onChange={(e) => handleFieldChange("panHolderName", e.target.value)}
                            style={{
                              width: "100%",
                              padding: "0.75rem 1rem",
                              border: errors.panHolderName ? "1px solid #fca5a5" : "1px solid #d1d5db",
                              borderRadius: "0.5rem",
                              color: "#374151",
                              backgroundColor: errors.panHolderName ? "#fef2f2" : "white",
                              fontSize: "1rem",
                              outline: "none",
                            }}
                            onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                            onBlur={(e) => (e.target.style.borderColor = errors.panHolderName ? "#fca5a5" : "#d1d5db")}
                          />
                          {errors.panHolderName && (
                            <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.25rem" }}>
                              {errors.panHolderName}
                            </p>
                          )}
                        </div>

                        {/* Right Column - DOB/DOI */}
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "0.875rem",
                              fontWeight: "600",
                              color: "#374151",
                              marginBottom: "0.5rem",
                            }}
                          >
                            4.1.2 DOB or DOI as per PAN / पैन के अनुसार जन्म तिथि या निगमन तिथि
                          </label>
                          <input
                            type="text"
                            placeholder="DD/MM/YYYY"
                            value={localFormData.dobDoi || ""}
                            onChange={(e) => {
                              let value = e.target.value.replace(/\D/g, "")
                              if (value.length >= 2) value = value.slice(0, 2) + "/" + value.slice(2)
                              if (value.length >= 5) value = value.slice(0, 5) + "/" + value.slice(5, 9)
                              handleFieldChange("dobDoi", value)
                            }}
                            style={{
                              width: "100%",
                              padding: "0.75rem 1rem",
                              border: errors.dobDoi ? "1px solid #fca5a5" : "1px solid #d1d5db",
                              borderRadius: "0.5rem",
                              color: "#374151",
                              backgroundColor: errors.dobDoi ? "#fef2f2" : "white",
                              fontSize: "1rem",
                              outline: "none",
                            }}
                            maxLength={10}
                            onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                            onBlur={(e) => (e.target.style.borderColor = errors.dobDoi ? "#fca5a5" : "#d1d5db")}
                          />
                          {errors.dobDoi && (
                            <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.25rem" }}>
                              {errors.dobDoi}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* PAN Consent Checkbox */}
                      <div style={{ marginBottom: "1.5rem" }}>
                        <label
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "0.75rem",
                            fontSize: "0.875rem",
                            color: "#374151",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={localFormData.panConsent || false}
                            onChange={(e) => handleFieldChange("panConsent", e.target.checked)}
                            style={{ marginTop: "0.25rem", width: "1rem", height: "1rem" }}
                          />
                          <span>
                            I, the holder of the above PAN, hereby give my consent to Ministry of MSME, Government of
                            India, for using my data/ information available in the Income Tax Returns filed by me, and
                            also the same available in the GST Returns and also from other Government organizations, for
                            MSME classification and other official purposes, in pursuance of the MSMED Act, 2006.
                          </span>
                        </label>
                        {errors.panConsent && (
                          <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.25rem" }}>
                            {errors.panConsent}
                          </p>
                        )}
                      </div>

                      {/* PAN Validate Button */}
                      <button
                        type="button"
                        onClick={validatePAN}
                        disabled={isValidatingPAN || !localFormData.pan || !localFormData.panConsent}
                        style={{
                          backgroundColor:
                            isValidatingPAN || !localFormData.pan || !localFormData.panConsent ? "#93c5fd" : "#2563eb",
                          color: "white",
                          padding: "0.75rem 2rem",
                          borderRadius: "0.5rem",
                          fontWeight: "500",
                          border: "none",
                          cursor:
                            isValidatingPAN || !localFormData.pan || !localFormData.panConsent
                              ? "not-allowed"
                              : "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          transition: "background-color 0.2s",
                        }}
                        onMouseOver={(e) =>
                          !(isValidatingPAN || !localFormData.pan || !localFormData.panConsent) &&
                          (e.target.style.backgroundColor = "#1d4ed8")
                        }
                        onMouseOut={(e) =>
                          !(isValidatingPAN || !localFormData.pan || !localFormData.panConsent) &&
                          (e.target.style.backgroundColor = "#2563eb")
                        }
                      >
                        {isValidatingPAN ? (
                          <>
                            <div
                              style={{
                                width: "1rem",
                                height: "1rem",
                                border: "2px solid white",
                                borderTop: "2px solid transparent",
                                borderRadius: "50%",
                                animation: "spin 1s linear infinite",
                              }}
                            ></div>
                            Validating PAN...
                          </>
                        ) : (
                          "PAN Validate"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {isPANVerified && (
                <div style={{ marginBottom: "1.5rem" }}>
                  {/* PAN Success Message */}
                  <div
                    style={{
                      backgroundColor: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: "0.5rem",
                      padding: "1rem",
                      marginBottom: "1.5rem",
                    }}
                  >
                    <p style={{ color: "#166534", fontWeight: "500", marginBottom: "0.5rem" }}>
                      Your PAN has been successfully verified. Some fields of the form will be disabled. Disabled fields
                      will be automatically filled after verification from PAN data.
                    </p>
                    <p style={{ color: "#166534", fontSize: "0.875rem" }}>
                      GSTIN (As per applicability of CGST Act 2017 and as notified by the ministry of MSME{" "}
                      <a href="#" style={{ color: "#2563eb", textDecoration: "underline" }}>
                        vide S.O. 1055(E) dated 05th March 2021
                      </a>
                      ) is required for Udyam Registration w.e.f. 01.04.2021. You are advised to apply for GSTIN
                      suitably to avoid any inconvenience.
                    </p>
                  </div>

                  {/* Address and Other Details Section */}
                  <div
                    style={{
                      backgroundColor: "white",
                      borderRadius: "0.5rem",
                      boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
                      border: "1px solid #e5e7eb",
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ backgroundColor: "#2563eb", color: "white", padding: "1rem 1.5rem" }}>
                      <h3 style={{ fontSize: "1.125rem", fontWeight: "600" }}>Enterprise Details</h3>
                    </div>

                    <div style={{ padding: "1.5rem" }}>
                      {/* Enterprise Name and GSTIN */}
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                          gap: "2rem",
                          marginBottom: "1.5rem",
                        }}
                      >
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "0.875rem",
                              fontWeight: "600",
                              color: "#374151",
                              marginBottom: "0.5rem",
                            }}
                          >
                            5. Name of Enterprise / उद्यम का नाम
                          </label>
                          <input
                            type="text"
                            placeholder="Enter Enterprise Name"
                            value={localFormData.enterpriseName || ""}
                            onChange={(e) => handleFieldChange("enterpriseName", e.target.value)}
                            style={{
                              width: "100%",
                              padding: "0.75rem 1rem",
                              border: "1px solid #d1d5db",
                              borderRadius: "0.5rem",
                              fontSize: "1rem",
                              outline: "none",
                            }}
                          />
                        </div>

                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "0.875rem",
                              fontWeight: "600",
                              color: "#374151",
                              marginBottom: "0.5rem",
                            }}
                          >
                            6. GSTIN (if available) / जीएसटीआईएन (यदि उपलब्ध हो)
                          </label>
                          <input
                            type="text"
                            placeholder="Enter GSTIN"
                            value={localFormData.gstin || ""}
                            onChange={(e) => handleFieldChange("gstin", e.target.value.toUpperCase())}
                            style={{
                              width: "100%",
                              padding: "0.75rem 1rem",
                              border: "1px solid #d1d5db",
                              borderRadius: "0.5rem",
                              fontSize: "1rem",
                              outline: "none",
                            }}
                            maxLength={15}
                          />
                        </div>
                      </div>

                      {/* Address Fields */}
                      <div style={{ marginBottom: "1.5rem" }}>
                        <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "#374151", marginBottom: "1rem" }}>
                          7. Address of Enterprise / उद्यम का पता
                        </h4>

                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                            gap: "1rem",
                            marginBottom: "1rem",
                          }}
                        >
                          <div>
                            <label
                              style={{
                                display: "block",
                                fontSize: "0.875rem",
                                fontWeight: "500",
                                marginBottom: "0.5rem",
                              }}
                            >
                              Flat/Door/Block No.
                            </label>
                            <input
                              type="text"
                              placeholder="Enter Flat/Door/Block No."
                              value={localFormData.flatNo || ""}
                              onChange={(e) => handleFieldChange("flatNo", e.target.value)}
                              style={{
                                width: "100%",
                                padding: "0.75rem 1rem",
                                border: "1px solid #d1d5db",
                                borderRadius: "0.5rem",
                                fontSize: "1rem",
                                outline: "none",
                              }}
                            />
                          </div>

                          <div>
                            <label
                              style={{
                                display: "block",
                                fontSize: "0.875rem",
                                fontWeight: "500",
                                marginBottom: "0.5rem",
                              }}
                            >
                              Name of Premises/Building
                            </label>
                            <input
                              type="text"
                              placeholder="Enter Building Name"
                              value={localFormData.buildingName || ""}
                              onChange={(e) => handleFieldChange("buildingName", e.target.value)}
                              style={{
                                width: "100%",
                                padding: "0.75rem 1rem",
                                border: "1px solid #d1d5db",
                                borderRadius: "0.5rem",
                                fontSize: "1rem",
                                outline: "none",
                              }}
                            />
                          </div>
                        </div>

                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                            gap: "1rem",
                            marginBottom: "1rem",
                          }}
                        >
                          <div>
                            <label
                              style={{
                                display: "block",
                                fontSize: "0.875rem",
                                fontWeight: "500",
                                marginBottom: "0.5rem",
                              }}
                            >
                              Road/Street/Lane
                            </label>
                            <input
                              type="text"
                              placeholder="Enter Road/Street"
                              value={localFormData.street || ""}
                              onChange={(e) => handleFieldChange("street", e.target.value)}
                              style={{
                                width: "100%",
                                padding: "0.75rem 1rem",
                                border: "1px solid #d1d5db",
                                borderRadius: "0.5rem",
                                fontSize: "1rem",
                                outline: "none",
                              }}
                            />
                          </div>

                          <div>
                            <label
                              style={{
                                display: "block",
                                fontSize: "0.875rem",
                                fontWeight: "500",
                                marginBottom: "0.5rem",
                              }}
                            >
                              Area/Locality
                            </label>
                            <input
                              type="text"
                              placeholder="Enter Area/Locality"
                              value={localFormData.area || ""}
                              onChange={(e) => handleFieldChange("area", e.target.value)}
                              style={{
                                width: "100%",
                                padding: "0.75rem 1rem",
                                border: "1px solid #d1d5db",
                                borderRadius: "0.5rem",
                                fontSize: "1rem",
                                outline: "none",
                              }}
                            />
                          </div>

                          <div>
                            <label
                              style={{
                                display: "block",
                                fontSize: "0.875rem",
                                fontWeight: "500",
                                marginBottom: "0.5rem",
                              }}
                            >
                              PIN Code *
                            </label>
                            <input
                              type="text"
                              placeholder="Enter 6-digit PIN Code"
                              value={localFormData.pincode || ""}
                              onChange={(e) => {
                                console.log("[PIN Code Input] Raw input:", e.target.value)
                                handlePinCodeChange(e.target.value)
                              }}
                              style={{
                                width: "100%",
                                padding: "0.75rem 1rem",
                                border: `1px solid ${pinCodeError ? "#ef4444" : "#d1d5db"}`,
                                borderRadius: "0.5rem",
                                fontSize: "1rem",
                                outline: "none",
                                backgroundColor: autoFilledFields.city ? "#eff6ff" : "white",
                                backgroundImage: pinCodeLoading
                                  ? "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%236b7280' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'%3E%3Cpath d='M21 12a9 9 0 11-6.219-8.56'/%3E%3C/svg%3E\")"
                                  : "none",
                                backgroundRepeat: "no-repeat",
                                backgroundPosition: "right 12px center",
                                backgroundSize: "20px",
                                animation: pinCodeLoading ? "spin 1s linear infinite" : "none",
                              }}
                              inputMode="numeric"
                              autoComplete="postal-code"
                            />
                            {pinCodeError && (
                              <div
                                style={{
                                  color: "#ef4444",
                                  fontSize: "0.875rem",
                                  marginTop: "0.25rem",
                                }}
                              >
                                {pinCodeError}
                              </div>
                            )}
                            {pinCodeLoading && (
                              <div
                                style={{
                                  color: "#6b7280",
                                  fontSize: "0.875rem",
                                  marginTop: "0.25rem",
                                }}
                              >
                                Fetching location...
                              </div>
                            )}
                          </div>
                        </div>

                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                            gap: "1rem",
                          }}
                        >
                          <div>
                            <label
                              style={{
                                display: "block",
                                fontSize: "0.875rem",
                                fontWeight: "500",
                                marginBottom: "0.5rem",
                              }}
                            >
                              City/Town/Village *
                            </label>
                            <input
                              type="text"
                              placeholder="Enter City/Town/Village"
                              value={localFormData.city || ""}
                              onChange={(e) => handleFieldChange("city", e.target.value)}
                              style={{
                                width: "100%",
                                padding: "0.75rem 1rem",
                                border: "1px solid #d1d5db",
                                borderRadius: "0.5rem",
                                fontSize: "1rem",
                                outline: "none",
                                backgroundColor:
                                  localFormData.city && localFormData.pincode?.length === 6 ? "#f0f9ff" : "white",
                              }}
                            />
                          </div>

                          <div>
                            <label
                              style={{
                                display: "block",
                                fontSize: "0.875rem",
                                fontWeight: "500",
                                marginBottom: "0.5rem",
                              }}
                            >
                              District *
                            </label>
                            <input
                              type="text"
                              placeholder="Enter District"
                              value={localFormData.district || ""}
                              onChange={(e) => handleFieldChange("district", e.target.value)}
                              style={{
                                width: "100%",
                                padding: "0.75rem 1rem",
                                border: "1px solid #d1d5db",
                                borderRadius: "0.5rem",
                                fontSize: "1rem",
                                outline: "none",
                                backgroundColor:
                                  localFormData.district && localFormData.pincode?.length === 6 ? "#f0f9ff" : "white",
                              }}
                            />
                          </div>

                          <div>
                            <label
                              style={{
                                display: "block",
                                fontSize: "0.875rem",
                                fontWeight: "500",
                                marginBottom: "0.5rem",
                              }}
                            >
                              State *
                            </label>
                            <input
                              type="text"
                              placeholder="Enter State"
                              value={localFormData.state || ""}
                              onChange={(e) => handleFieldChange("state", e.target.value)}
                              style={{
                                width: "100%",
                                padding: "0.75rem 1rem",
                                border: "1px solid #d1d5db",
                                borderRadius: "0.5rem",
                                fontSize: "1rem",
                                outline: "none",
                                backgroundColor:
                                  localFormData.state && localFormData.pincode?.length === 6 ? "#f0f9ff" : "white",
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Continue Button */}
                      <button
                        type="button"
                        onClick={() => {
                          // Continue to next step logic
                          console.log("Continuing to next step...")
                        }}
                        style={{
                          backgroundColor: "#2563eb",
                          color: "white",
                          padding: "0.75rem 2rem",
                          borderRadius: "0.5rem",
                          fontWeight: "500",
                          border: "none",
                          cursor: "pointer",
                          transition: "background-color 0.2s",
                        }}
                        onMouseOver={(e) => (e.target.style.backgroundColor = "#1d4ed8")}
                        onMouseOut={(e) => (e.target.style.backgroundColor = "#2563eb")}
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Form Actions */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: "1.5rem",
                  borderTop: "1px solid #e5e7eb",
                }}
              >
                <div>
                  {currentStep > 1 && (
                    <button
                      type="button"
                      onClick={handlePrevious}
                      disabled={isSubmitting}
                      style={{
                        backgroundColor: isSubmitting ? "#9ca3af" : "#6b7280",
                        color: "white",
                        padding: "0.75rem 1.5rem",
                        borderRadius: "0.5rem",
                        fontWeight: "500",
                        border: "none",
                        cursor: isSubmitting ? "not-allowed" : "pointer",
                        transition: "background-color 0.2s",
                      }}
                      onMouseOver={(e) => !isSubmitting && (e.target.style.backgroundColor = "#4b5563")}
                      onMouseOut={(e) => !isSubmitting && (e.target.style.backgroundColor = "#6b7280")}
                    >
                      Previous
                    </button>
                  )}
                </div>

                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <button
                    type="button"
                    onClick={handleValidation}
                    disabled={isValidating || isSubmitting}
                    style={{
                      backgroundColor: isValidating || isSubmitting ? "#9ca3af" : "#4b5563",
                      color: "white",
                      padding: "0.75rem 1.5rem",
                      borderRadius: "0.5rem",
                      fontWeight: "500",
                      border: "none",
                      cursor: isValidating || isSubmitting ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      transition: "background-color 0.2s",
                    }}
                    onMouseOver={(e) => !(isValidating || isSubmitting) && (e.target.style.backgroundColor = "#374151")}
                    onMouseOut={(e) => !(isValidating || isSubmitting) && (e.target.style.backgroundColor = "#4b5563")}
                  >
                    {isValidating ? (
                      <>
                        <div
                          style={{
                            width: "1rem",
                            height: "1rem",
                            border: "2px solid white",
                            borderTop: "2px solid transparent",
                            borderRadius: "50%",
                            animation: "spin 1s linear infinite",
                          }}
                        ></div>
                        Validating...
                      </>
                    ) : (
                      "Validate"
                    )}
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting || isValidating || !isFormComplete()}
                    style={{
                      backgroundColor: isSubmitting || isValidating || !isFormComplete() ? "#93c5fd" : "#2563eb",
                      color: "white",
                      padding: "0.75rem 2rem",
                      borderRadius: "0.5rem",
                      fontWeight: "500",
                      border: "none",
                      cursor: isSubmitting || isValidating || !isFormComplete() ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      transition: "background-color 0.2s",
                    }}
                    onMouseOver={(e) =>
                      !(isSubmitting || isValidating || !isFormComplete()) &&
                      (e.target.style.backgroundColor = "#1d4ed8")
                    }
                    onMouseOut={(e) =>
                      !(isSubmitting || isValidating || !isFormComplete()) &&
                      (e.target.style.backgroundColor = "#2563eb")
                    }
                  >
                    {isSubmitting ? (
                      <>
                        <div
                          style={{
                            width: "1rem",
                            height: "1rem",
                            border: "2px solid white",
                            borderTop: "2px solid transparent",
                            borderRadius: "50%",
                            animation: "spin 1s linear infinite",
                          }}
                        ></div>
                        Submitting...
                      </>
                    ) : (
                      "Submit"
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Footer Note */}
        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <p style={{ color: "#2563eb", fontSize: "0.875rem" }}>
            Activities (NIC codes) not covered under MSMED Act, 2006 for Udyam Registration
          </p>
        </div>
      </div>

      {/* Government Footer */}
      <footer style={{ backgroundColor: "#111827", color: "white", marginTop: "4rem" }}>
        <div style={{ maxWidth: "72rem", margin: "0 auto", padding: "3rem 1.5rem" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "2rem",
            }}
          >
            {/* Left Column - Contact Info */}
            <div>
              <h3 style={{ fontSize: "1.25rem", fontWeight: "bold", marginBottom: "1rem" }}>UDYAM REGISTRATION</h3>
              <div style={{ fontSize: "0.875rem", lineHeight: "1.6" }}>
                <p style={{ fontWeight: "500" }}>Ministry of MSME</p>
                <p>Udyog bhawan - New Delhi</p>
                <p style={{ marginTop: "1rem" }}>
                  <span style={{ fontWeight: "500" }}>Email:</span> champions@gov.in
                </p>
                <div style={{ marginTop: "1.5rem" }}>
                  <p style={{ fontWeight: "500" }}>Contact Us</p>
                  <p>For Grievances / Problems</p>
                </div>
              </div>
            </div>

            {/* Middle Column - Services */}
            <div>
              <h3 style={{ fontSize: "1.125rem", fontWeight: "600", marginBottom: "1rem" }}>Our Services</h3>
              <ul style={{ fontSize: "0.875rem", lineHeight: "1.8" }}>
                <li>
                  <a
                    href="#"
                    style={{ color: "inherit", textDecoration: "none" }}
                    onMouseOver={(e) => (e.target.style.color = "#60a5fa")}
                    onMouseOut={(e) => (e.target.style.color = "inherit")}
                  >
                    ▷ CHAMPIONS
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    style={{ color: "inherit", textDecoration: "none" }}
                    onMouseOver={(e) => (e.target.style.color = "#60a5fa")}
                    onMouseOut={(e) => (e.target.style.color = "inherit")}
                  >
                    ▷ MSME Samadhaan
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    style={{ color: "inherit", textDecoration: "none" }}
                    onMouseOver={(e) => (e.target.style.color = "#60a5fa")}
                    onMouseOut={(e) => (e.target.style.color = "inherit")}
                  >
                    ▷ MSME Sambandh
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    style={{ color: "inherit", textDecoration: "none" }}
                    onMouseOver={(e) => (e.target.style.color = "#60a5fa")}
                    onMouseOut={(e) => (e.target.style.color = "inherit")}
                  >
                    ▷ MSME Dashboard
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    style={{ color: "inherit", textDecoration: "none" }}
                    onMouseOver={(e) => (e.target.style.color = "#60a5fa")}
                    onMouseOut={(e) => (e.target.style.color = "inherit")}
                  >
                    ▷ Entrepreneurship Skill Development Programme (ESDP)
                  </a>
                </li>
              </ul>
            </div>

            {/* Right Column - Video */}
            <div>
              <h3 style={{ fontSize: "1.125rem", fontWeight: "600", marginBottom: "1rem" }}>Video</h3>
              <div style={{ backgroundColor: "#2563eb", borderRadius: "0.5rem", padding: "1rem", textAlign: "center" }}>
                <div
                  style={{
                    backgroundColor: "#3b82f6",
                    borderRadius: "0.25rem",
                    padding: "2rem",
                    marginBottom: "0.5rem",
                  }}
                >
                  <h4 style={{ color: "#fbbf24", fontSize: "1.125rem", fontWeight: "bold" }}>Udyam Registration</h4>
                  <p style={{ fontSize: "0.875rem" }}>www.udyamregistration.gov.in</p>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    fontSize: "0.875rem",
                  }}
                >
                  <span>▶</span>
                  <span>0:00 / 0:47</span>
                  <span>🔊</span>
                  <span>⛶</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div style={{ borderTop: "1px solid #374151", marginTop: "2rem", paddingTop: "1.5rem" }}>
            <div
              style={{
                display: "flex",
                flexDirection: window.innerWidth < 768 ? "column" : "row",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                fontSize: "0.75rem",
              }}
            >
              <div>
                <p>
                  © Copyright <strong>Udyam Registration</strong>. All Rights Reserved, Website Content Managed by
                  Ministry of Micro Small and Medium Enterprises, GoI
                </p>
                <p style={{ marginTop: "0.25rem" }}>
                  Website hosted & managed by National Informatics Centre, Ministry of Communications and IT, Government
                  of India
                </p>
              </div>
              <div style={{ display: "flex", gap: "1rem" }}>
                <a
                  href="#"
                  style={{ color: "#9ca3af", textDecoration: "none" }}
                  onMouseOver={(e) => (e.target.style.color = "white")}
                  onMouseOut={(e) => (e.target.style.color = "#9ca3af")}
                >
                  𝕏
                </a>
                <a
                  href="#"
                  style={{ color: "#9ca3af", textDecoration: "none" }}
                  onMouseOver={(e) => (e.target.style.color = "white")}
                  onMouseOut={(e) => (e.target.style.color = "#9ca3af")}
                >
                  f
                </a>
                <a
                  href="#"
                  style={{ color: "#9ca3af", textDecoration: "none" }}
                  onMouseOver={(e) => (e.target.style.color = "white")}
                  onMouseOut={(e) => (e.target.style.color = "#9ca3af")}
                >
                  📷
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* CSS Animation for Spinner */}
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default FormStep
