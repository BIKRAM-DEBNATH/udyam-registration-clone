"use client"

import { useState } from "react"
import pinCodeService from "../services/pinCodeService"

function DynamicFormField({ field, value, onChange, error, onAutoFill }) {
  const [isLoadingPinData, setIsLoadingPinData] = useState(false)
  const [pinError, setPinError] = useState("")

  const handleChange = async (e) => {
    const newValue = e.target.value
    onChange(newValue)

    if (field.name === "pincode" && newValue.length === 6 && /^[0-9]{6}$/.test(newValue)) {
      setIsLoadingPinData(true)
      setPinError("")

      try {
        const locationData = await pinCodeService.getLocationByPinCode(newValue)

        if (onAutoFill) {
          onAutoFill({
            city: locationData.city,
            state: locationData.state,
          })
        }
      } catch (error) {
        setPinError("Unable to fetch location for this PIN code")
        console.error("PIN code lookup failed:", error)
      } finally {
        setIsLoadingPinData(false)
      }
    }
  }

  const renderField = () => {
    switch (field.type) {
      case "text":
      case "email":
      case "tel":
        return (
          <div className="relative">
            <input
              type={field.type}
              id={field.name}
              name={field.name}
              value={value}
              onChange={handleChange}
              placeholder={field.placeholder}
              className={`form-input ${error || pinError ? "error" : ""} ${field.autoFilled ? "auto-filled" : ""}`}
              maxLength={field.validation?.maxLength}
              minLength={field.validation?.minLength}
              disabled={field.autoFilled && value}
            />
            {field.name === "pincode" && isLoadingPinData && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="loading-spinner-small"></div>
              </div>
            )}
            {field.autoFilled && value && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            )}
          </div>
        )

      case "select":
        return (
          <select
            id={field.name}
            name={field.name}
            value={value}
            onChange={handleChange}
            className={`form-select ${error ? "error" : ""}`}
          >
            <option value="">Select {field.label}</option>
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )

      case "textarea":
        return (
          <textarea
            id={field.name}
            name={field.name}
            value={value}
            onChange={handleChange}
            placeholder={field.placeholder}
            className={`form-input ${error ? "error" : ""}`}
            rows={field.rows || 4}
            maxLength={field.validation?.maxLength}
            minLength={field.validation?.minLength}
          />
        )

      case "radio":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {field.options?.map((option) => (
              <label
                key={option.value}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  cursor: "pointer",
                  padding: "0.5rem",
                  borderRadius: "4px",
                  transition: "background-color 0.2s",
                }}
                onMouseEnter={(e) => (e.target.style.backgroundColor = "#f8fafc")}
                onMouseLeave={(e) => (e.target.style.backgroundColor = "transparent")}
              >
                <input
                  type="radio"
                  name={field.name}
                  value={option.value}
                  checked={value === option.value}
                  onChange={handleChange}
                  style={{ margin: 0 }}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        )

      case "checkbox":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {field.options?.map((option) => (
              <label
                key={option.value}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  cursor: "pointer",
                  padding: "0.5rem",
                  borderRadius: "4px",
                  transition: "background-color 0.2s",
                }}
                onMouseEnter={(e) => (e.target.style.backgroundColor = "#f8fafc")}
                onMouseLeave={(e) => (e.target.style.backgroundColor = "transparent")}
              >
                <input
                  type="checkbox"
                  name={field.name}
                  value={option.value}
                  checked={Array.isArray(value) ? value.includes(option.value) : false}
                  onChange={(e) => {
                    const currentValues = Array.isArray(value) ? value : []
                    if (e.target.checked) {
                      onChange([...currentValues, option.value])
                    } else {
                      onChange(currentValues.filter((v) => v !== option.value))
                    }
                  }}
                  style={{ margin: 0 }}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        )

      case "date":
        return (
          <input
            type="date"
            id={field.name}
            name={field.name}
            value={value}
            onChange={handleChange}
            className={`form-input ${error ? "error" : ""}`}
            min={field.validation?.min}
            max={field.validation?.max}
          />
        )

      case "number":
        return (
          <input
            type="number"
            id={field.name}
            name={field.name}
            value={value}
            onChange={handleChange}
            placeholder={field.placeholder}
            className={`form-input ${error ? "error" : ""}`}
            min={field.validation?.min}
            max={field.validation?.max}
            step={field.validation?.step}
          />
        )

      default:
        return (
          <input
            type="text"
            id={field.name}
            name={field.name}
            value={value}
            onChange={handleChange}
            placeholder={field.placeholder}
            className={`form-input ${error ? "error" : ""}`}
          />
        )
    }
  }

  return (
    <div className="form-group">
      <label htmlFor={field.name} className={`form-label ${field.validation?.required ? "required" : ""}`}>
        {field.label}
        {field.autoFilled && value && <span className="text-xs text-green-600 ml-2">(Auto-filled)</span>}
      </label>

      {field.description && (
        <p style={{ fontSize: "0.875rem", color: "#6b7280", marginBottom: "0.5rem" }}>{field.description}</p>
      )}

      {renderField()}

      {pinError && <div className="error-message">{pinError}</div>}
      {error && <div className="error-message">{error}</div>}

      {field.helpText && !error && !pinError && (
        <div style={{ fontSize: "0.875rem", color: "#6b7280", marginTop: "0.25rem" }}>{field.helpText}</div>
      )}
    </div>
  )
}

export default DynamicFormField
