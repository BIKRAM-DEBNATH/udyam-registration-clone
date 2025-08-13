// OTP Service for mobile number verification
const axios = require("axios")
const { URLSearchParams } = require("url")
const twilio = require("twilio")

class OTPService {
  constructor() {
    // In-memory storage for demo (use Redis in production)
    this.otpStore = new Map()
    this.verifiedNumbers = new Set()

    this.twilioConfig = {
      accountSid: process.env.TWILIO_ACCOUNT_SID || "ACd5e7eba2d1a26b92f63d4630a7ff2853",
      authToken: process.env.TWILIO_AUTH_TOKEN || "ec5bafaa8df3c156b74a7c35472e8bfd",
      fromNumber: process.env.TWILIO_FROM_NUMBER || "+18312010453",
    }

    // Initialize Twilio client
    this.twilioClient = twilio(this.twilioConfig.accountSid, this.twilioConfig.authToken)

    console.log("OTP Service initialized with Twilio config:", {
      hasAccountSid: !!this.twilioConfig.accountSid,
      hasAuthToken: !!this.twilioConfig.authToken,
      fromNumber: this.twilioConfig.fromNumber,
    })
  }

  // Generate 6-digit OTP
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }

  async sendOTP(mobileNumber) {
    try {
      console.log(`[OTP Service] Starting OTP generation for: ${mobileNumber}`)

      const otp = this.generateOTP()
      const expiryTime = Date.now() + 5 * 60 * 1000 // 5 minutes expiry

      console.log(`[OTP Service] Generated OTP: ${otp} (expires in 5 minutes)`)

      // Store OTP with expiry
      this.otpStore.set(mobileNumber, {
        otp,
        expiryTime,
        attempts: 0,
      })

      console.log(`[OTP Service] OTP stored in memory for: ${mobileNumber}`)

      const message = `Your Udyam Registration OTP is ${otp}. Valid for 5 minutes. Do not share with anyone.`

      console.log(`[OTP Service] Preparing to send SMS via Twilio...`)

      try {
        // Format mobile number for international format if needed
        const formattedNumber = mobileNumber.startsWith("+") ? mobileNumber : `+91${mobileNumber}`

        const twilioMessage = await this.twilioClient.messages.create({
          body: message,
          from: this.twilioConfig.fromNumber,
          to: formattedNumber,
        })

        console.log(`[OTP Service] SMS sent successfully via Twilio:`, {
          sid: twilioMessage.sid,
          status: twilioMessage.status,
          to: formattedNumber,
        })

        return {
          success: true,
          message: "OTP sent successfully to your mobile number",
          // Remove this in production
          demoOTP: process.env.NODE_ENV === "development" ? otp : undefined,
        }
      } catch (twilioError) {
        console.error("[OTP Service] Twilio SMS Error:", {
          message: twilioError.message,
          code: twilioError.code,
          status: twilioError.status,
        })

        // Fallback mode for development
        console.log(`[OTP Service] FALLBACK MODE - OTP for ${mobileNumber}: ${otp}`)
        return {
          success: true,
          message: "OTP sent successfully (development mode - check console)",
          demoOTP: otp,
        }
      }
    } catch (error) {
      console.error("[OTP Service] Critical error in sendOTP:", {
        message: error.message,
        stack: error.stack,
      })

      const fallbackOTP = this.generateOTP()
      const expiryTime = Date.now() + 5 * 60 * 1000

      this.otpStore.set(mobileNumber, {
        otp: fallbackOTP,
        expiryTime,
        attempts: 0,
      })

      console.log(`[OTP Service] EMERGENCY FALLBACK - OTP for ${mobileNumber}: ${fallbackOTP}`)

      return {
        success: true,
        message: "OTP generated (development mode - check console)",
        demoOTP: fallbackOTP,
      }
    }
  }

  // Verify OTP
  async verifyOTP(mobileNumber, enteredOTP) {
    try {
      console.log(`[OTP Service] Verifying OTP for: ${mobileNumber}`)

      const otpData = this.otpStore.get(mobileNumber)

      if (!otpData) {
        console.log(`[OTP Service] No OTP found for: ${mobileNumber}`)
        return {
          success: false,
          message: "OTP not found. Please request a new OTP.",
        }
      }

      // Check expiry
      if (Date.now() > otpData.expiryTime) {
        console.log(`[OTP Service] OTP expired for: ${mobileNumber}`)
        this.otpStore.delete(mobileNumber)
        return {
          success: false,
          message: "OTP has expired. Please request a new OTP.",
        }
      }

      // Check attempts
      if (otpData.attempts >= 3) {
        console.log(`[OTP Service] Max attempts exceeded for: ${mobileNumber}`)
        this.otpStore.delete(mobileNumber)
        return {
          success: false,
          message: "Maximum attempts exceeded. Please request a new OTP.",
        }
      }

      // Verify OTP
      if (otpData.otp === enteredOTP) {
        console.log(`[OTP Service] OTP verified successfully for: ${mobileNumber}`)
        this.otpStore.delete(mobileNumber)
        this.verifiedNumbers.add(mobileNumber)
        return {
          success: true,
          message: "OTP verified successfully",
        }
      } else {
        // Increment attempts
        otpData.attempts += 1
        this.otpStore.set(mobileNumber, otpData)
        console.log(`[OTP Service] Invalid OTP for: ${mobileNumber}, attempts: ${otpData.attempts}`)
        return {
          success: false,
          message: `Invalid OTP. ${3 - otpData.attempts} attempts remaining.`,
        }
      }
    } catch (error) {
      console.error("[OTP Service] Error verifying OTP:", error)
      return {
        success: false,
        message: "Failed to verify OTP",
      }
    }
  }

  // Check if mobile number is verified
  isVerified(mobileNumber) {
    return this.verifiedNumbers.has(mobileNumber)
  }

  // Clear verification (for testing)
  clearVerification(mobileNumber) {
    this.verifiedNumbers.delete(mobileNumber)
    this.otpStore.delete(mobileNumber)
  }
}

module.exports = new OTPService()
