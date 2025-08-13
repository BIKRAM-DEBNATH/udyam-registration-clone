import React from "react"

const ProgressTracker = ({ currentStep, totalSteps }) => {
  return (
    <div className="w-full max-w-md mx-auto mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Registration Progress</h3>
        <span className="text-sm text-gray-600">
          Step {currentStep} of {totalSteps}
        </span>
      </div>

      <div className="flex items-center">
        {Array.from({ length: totalSteps }, (_, index) => {
          const stepNumber = index + 1
          const isCompleted = stepNumber < currentStep
          const isCurrent = stepNumber === currentStep

          return (
            <React.Fragment key={stepNumber}>
              {/* Step Circle */}
              <div
                className={`
                flex items-center justify-center w-10 h-10 rounded-full border-2 font-semibold text-sm
                ${
                  isCompleted
                    ? "bg-green-500 border-green-500 text-white"
                    : isCurrent
                      ? "bg-blue-500 border-blue-500 text-white"
                      : "bg-gray-100 border-gray-300 text-gray-500"
                }
              `}
              >
                {isCompleted ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  stepNumber
                )}
              </div>

              {/* Step Label */}
              <div className="ml-3 flex-1">
                <div
                  className={`text-sm font-medium ${
                    isCompleted ? "text-green-600" : isCurrent ? "text-blue-600" : "text-gray-500"
                  }`}
                >
                  {stepNumber === 1 ? "Aadhaar & Mobile Verification" : "PAN & Contact Details"}
                </div>
                <div className="text-xs text-gray-500">
                  {stepNumber === 1 ? "Verify identity with OTP" : "Complete registration details"}
                </div>
              </div>

              {/* Connector Line */}
              {stepNumber < totalSteps && (
                <div className={`w-12 h-0.5 mx-4 ${isCompleted ? "bg-green-500" : "bg-gray-300"}`} />
              )}
            </React.Fragment>
          )
        })}
      </div>

      {/* Progress Bar */}
      <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all duration-300 ease-in-out"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        />
      </div>
    </div>
  )
}

export default ProgressTracker
