"use client"

import React from "react"
import { useParams } from "react-router-dom"

function StepIndicator() {
  const { stepNumber } = useParams()
  const currentStep = Number.parseInt(stepNumber)

  const steps = [
    { number: 1, title: "Basic Information" },
    { number: 2, title: "Business Details" },
  ]

  return (
    <div className="step-indicator">
      {steps.map((step, index) => (
        <React.Fragment key={step.number}>
          <div
            className={`step ${
              step.number === currentStep ? "active" : step.number < currentStep ? "completed" : "inactive"
            }`}
          >
            <div className="step-number">{step.number < currentStep ? "✓" : step.number}</div>
            <span style={{ marginLeft: "0.5rem", fontWeight: "500" }}>{step.title}</span>
          </div>
          {index < steps.length - 1 && <div className="step-connector" />}
        </React.Fragment>
      ))}
    </div>
  )
}

export default StepIndicator
