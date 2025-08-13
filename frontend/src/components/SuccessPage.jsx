"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useForm } from "../context/FormContext"

function SuccessPage() {
  const navigate = useNavigate()
  const { submissionStatus, formData } = useForm()
  const [showDetails, setShowDetails] = useState(false)
  const [referenceNumber, setReferenceNumber] = useState("")
  const [submittedData, setSubmittedData] = useState(null)

  useEffect(() => {
    // Generate reference number
    const generateReferenceNumber = () => {
      const year = new Date().getFullYear()
      const randomNum = Math.floor(Math.random() * 1000000)
        .toString()
        .padStart(6, "0")
      return `UDYAM-REG-${year}-${randomNum}`
    }

    // Get form data from localStorage or context
    const storedData = localStorage.getItem("udyamFormData")
    if (storedData) {
      setSubmittedData(JSON.parse(storedData))
    } else if (formData) {
      setSubmittedData(formData)
    }

    // Generate and store reference number
    let refNum = localStorage.getItem("udyamReferenceNumber")
    if (!refNum) {
      refNum = generateReferenceNumber()
      localStorage.setItem("udyamReferenceNumber", refNum)
    }
    setReferenceNumber(refNum)

    // Redirect if no submission data
    if (!submissionStatus?.success && !storedData && !formData) {
      navigate("/step/1")
    }
  }, [submissionStatus, formData, navigate])

  const handleStartNew = () => {
    // Clear stored data and start over
    localStorage.removeItem("udyamFormData")
    localStorage.removeItem("udyamReferenceNumber")
    window.location.href = "/step/1"
  }

  const handlePrint = () => {
    window.print()
  }

  if (!submissionStatus?.success && !submittedData) {
    return null
  }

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
        {/* Print Header (only visible when printing) */}
        <div className="print-header" style={{ display: "none" }}>
          <h1 style={{ color: "#2563eb", fontSize: "1.5rem", fontWeight: "bold", margin: "0" }}>
            UDYAM REGISTRATION CERTIFICATE
          </h1>
          <p style={{ color: "#6b7280", margin: "0.5rem 0 0 0" }}>
            Ministry of Micro, Small & Medium Enterprises, Government of India
          </p>
        </div>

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
          <h2 style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "1rem" }}>Registration Reference Number</h2>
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

        {/* Submission Details */}
        <div
          style={{
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            padding: "2rem",
            marginBottom: "2rem",
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
          }}
        >
          <h3 style={{ color: "#1f2937", marginBottom: "1.5rem", fontSize: "1.25rem", fontWeight: "600" }}>
            Submission Details
          </h3>

          <div style={{ display: "grid", gap: "1rem", marginBottom: "1.5rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "0.75rem 0",
                borderBottom: "1px solid #f3f4f6",
              }}
            >
              <span style={{ fontWeight: "500", color: "#374151" }}>Reference Number:</span>
              <span style={{ fontFamily: "monospace", color: "#059669", fontWeight: "600" }}>{referenceNumber}</span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "0.75rem 0",
                borderBottom: "1px solid #f3f4f6",
              }}
            >
              <span style={{ fontWeight: "500", color: "#374151" }}>Status:</span>
              <span style={{ color: "#10b981", fontWeight: "600" }}>Successfully Submitted</span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "0.75rem 0",
                borderBottom: "1px solid #f3f4f6",
              }}
            >
              <span style={{ fontWeight: "500", color: "#374151" }}>Submitted Date:</span>
              <span style={{ color: "#6b7280" }}>
                {new Date().toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", padding: "0.75rem 0" }}>
              <span style={{ fontWeight: "500", color: "#374151" }}>Database Status:</span>
              <span style={{ color: "#10b981", fontWeight: "600" }}>✓ Stored Successfully</span>
            </div>
          </div>

          {/* Form Data Summary */}
          {submittedData && (
            <div>
              <button
                onClick={() => setShowDetails(!showDetails)}
                style={{
                  background: "#f3f4f6",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  padding: "0.75rem 1rem",
                  color: "#374151",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  fontWeight: "500",
                  transition: "all 0.2s",
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = "#e5e7eb"
                  e.target.style.borderColor = "#9ca3af"
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = "#f3f4f6"
                  e.target.style.borderColor = "#d1d5db"
                }}
              >
                {showDetails ? "Hide" : "Show"} Submitted Form Data
              </button>

              {showDetails && (
                <div
                  style={{
                    marginTop: "1rem",
                    padding: "1.5rem",
                    background: "#f8fafc",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <div style={{ display: "grid", gap: "1rem" }}>
                    <div>
                      <h4 style={{ color: "#1e40af", marginBottom: "0.75rem", fontSize: "1rem", fontWeight: "600" }}>
                        Personal Information:
                      </h4>
                      <div style={{ display: "grid", gap: "0.5rem", fontSize: "0.875rem" }}>
                        {submittedData.aadhaar && (
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ fontWeight: "500" }}>Aadhaar Number:</span>
                            <span>{submittedData.aadhaar}</span>
                          </div>
                        )}
                        {submittedData.name && (
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ fontWeight: "500" }}>Name:</span>
                            <span>{submittedData.name}</span>
                          </div>
                        )}
                        {submittedData.mobile && (
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ fontWeight: "500" }}>Mobile:</span>
                            <span>{submittedData.mobile}</span>
                          </div>
                        )}
                        {submittedData.pan && (
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ fontWeight: "500" }}>PAN:</span>
                            <span>{submittedData.pan}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {(submittedData.enterpriseName || submittedData.organisationType) && (
                      <div>
                        <h4 style={{ color: "#1e40af", marginBottom: "0.75rem", fontSize: "1rem", fontWeight: "600" }}>
                          Enterprise Information:
                        </h4>
                        <div style={{ display: "grid", gap: "0.5rem", fontSize: "0.875rem" }}>
                          {submittedData.enterpriseName && (
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                              <span style={{ fontWeight: "500" }}>Enterprise Name:</span>
                              <span>{submittedData.enterpriseName}</span>
                            </div>
                          )}
                          {submittedData.organisationType && (
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                              <span style={{ fontWeight: "500" }}>Organisation Type:</span>
                              <span>{submittedData.organisationType}</span>
                            </div>
                          )}
                          {submittedData.gstin && (
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                              <span style={{ fontWeight: "500" }}>GSTIN:</span>
                              <span>{submittedData.gstin}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {(submittedData.city || submittedData.state || submittedData.pincode) && (
                      <div>
                        <h4 style={{ color: "#1e40af", marginBottom: "0.75rem", fontSize: "1rem", fontWeight: "600" }}>
                          Address Information:
                        </h4>
                        <div style={{ display: "grid", gap: "0.5rem", fontSize: "0.875rem" }}>
                          {submittedData.flatNo && (
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                              <span style={{ fontWeight: "500" }}>Flat/Door No:</span>
                              <span>{submittedData.flatNo}</span>
                            </div>
                          )}
                          {submittedData.buildingName && (
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                              <span style={{ fontWeight: "500" }}>Building:</span>
                              <span>{submittedData.buildingName}</span>
                            </div>
                          )}
                          {submittedData.street && (
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                              <span style={{ fontWeight: "500" }}>Street:</span>
                              <span>{submittedData.street}</span>
                            </div>
                          )}
                          {submittedData.city && (
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                              <span style={{ fontWeight: "500" }}>City:</span>
                              <span>{submittedData.city}</span>
                            </div>
                          )}
                          {submittedData.district && (
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                              <span style={{ fontWeight: "500" }}>District:</span>
                              <span>{submittedData.district}</span>
                            </div>
                          )}
                          {submittedData.state && (
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                              <span style={{ fontWeight: "500" }}>State:</span>
                              <span>{submittedData.state}</span>
                            </div>
                          )}
                          {submittedData.pincode && (
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                              <span style={{ fontWeight: "500" }}>PIN Code:</span>
                              <span>{submittedData.pincode}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Next Steps */}
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #fed7aa",
            borderRadius: "8px",
            padding: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          <h4 style={{ color: "#92400e", marginBottom: "1rem", fontSize: "1.125rem", fontWeight: "600" }}>
            Next Steps:
          </h4>
          <ul style={{ color: "#92400e", paddingLeft: "1.5rem", lineHeight: "1.6" }}>
            <li>Your registration data has been successfully stored in the database</li>
            <li>You will receive a confirmation email shortly at your registered email address</li>
            <li>Your application will be processed within 3-5 business days</li>
            <li>
              Keep your reference number <strong>{referenceNumber}</strong> for future correspondence
            </li>
            <li>You can print this confirmation for your records</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="no-print" style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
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

      {/* Government Footer */}
      <footer style={{ backgroundColor: "#111827", color: "white", marginTop: "4rem" }}>
        <div style={{ maxWidth: "72rem", margin: "0 auto", padding: "2rem 1.5rem", textAlign: "center" }}>
          <p style={{ fontSize: "0.875rem", marginBottom: "0.5rem" }}>
            © Copyright <strong>Udyam Registration</strong>. All Rights Reserved
          </p>
          <p style={{ fontSize: "0.75rem", color: "#9ca3af" }}>
            Website Content Managed by Ministry of Micro Small and Medium Enterprises, Government of India
          </p>
        </div>
      </footer>
    </div>
  )
}

export default SuccessPage
