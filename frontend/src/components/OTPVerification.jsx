"use client"

import { useState, useEffect } from "react"
import axios from "axios"

const OTPVerification = ({ mobile, onVerified, onBack }) => {
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes
  const [canResend, setCanResend] = useState(false)

  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      setCanResend(true)
    }
  }, [timeLeft])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    if (!otp || otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await axios.post("http://localhost:5000/api/forms/verify-otp", {
        mobileNumber: mobile,
        otp,
      })

      if (response.data.success) {
        setSuccess("OTP verified successfully!")
        setTimeout(() => {
          onVerified()
        }, 1000)
      } else {
        setError(response.data.message)
      }
    } catch (error) {
      setError(error.response?.data?.message || "Failed to verify OTP")
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await axios.post("http://localhost:5000/api/forms/send-otp", {
        mobileNumber: mobile,
      })

      if (response.data.success) {
        setSuccess("OTP sent successfully!")
        setTimeLeft(300)
        setCanResend(false)
        // Show demo OTP in development
        if (response.data.demoOTP) {
          console.log("Demo OTP:", response.data.demoOTP)
          alert(`Demo OTP: ${response.data.demoOTP}`)
        }
      } else {
        setError(response.data.message)
      }
    } catch (error) {
      setError(error.response?.data?.message || "Failed to send OTP")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="otp-verification bg-white p-6 rounded-lg shadow-md max-w-md mx-auto">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Verify Mobile Number</h3>
        <p className="text-gray-600">Enter the 6-digit OTP sent to</p>
        <p className="font-semibold text-blue-600">+91 {mobile}</p>
      </div>

      <form onSubmit={handleVerifyOTP} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Enter OTP</label>
          <input
            type="text"
            value={otp}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "").slice(0, 6)
              setOtp(value)
              setError("")
            }}
            placeholder="000000"
            className="w-full px-4 py-3 text-center text-2xl font-mono border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            maxLength="6"
            autoComplete="one-time-code"
          />
        </div>

        {error && <div className="text-red-600 text-sm text-center bg-red-50 p-2 rounded">{error}</div>}

        {success && <div className="text-green-600 text-sm text-center bg-green-50 p-2 rounded">{success}</div>}

        <div className="flex flex-col space-y-3">
          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>

          <button
            type="button"
            onClick={onBack}
            className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Change Mobile Number
          </button>
        </div>
      </form>

      <div className="mt-6 text-center">
        {!canResend ? (
          <p className="text-sm text-gray-600">
            Resend OTP in <span className="font-mono font-semibold">{formatTime(timeLeft)}</span>
          </p>
        ) : (
          <button
            onClick={handleResendOTP}
            disabled={loading}
            className="text-blue-600 hover:text-blue-800 font-medium text-sm underline disabled:text-gray-400"
          >
            {loading ? "Sending..." : "Resend OTP"}
          </button>
        )}
      </div>
    </div>
  )
}

export default OTPVerification
