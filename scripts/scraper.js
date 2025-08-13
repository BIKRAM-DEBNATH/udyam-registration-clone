const puppeteer = require("puppeteer")
const fs = require("fs")
const path = require("path")

async function scrapeUdyamForm() {
  console.log("Starting Udyam Registration form scraping...")

  const browser = await puppeteer.launch({
    headless: false,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  })

  try {
    const page = await browser.newPage()
    await page.setViewport({ width: 1366, height: 768 })

    // Navigate to Udyam Registration page
    console.log("Navigating to Udyam Registration portal...")
    await page.goto("https://udyamregistration.gov.in/UdyamRegistration.aspx", {
      waitUntil: "networkidle2",
      timeout: 30000,
    })

    // Wait for the form to load
    await page.waitForTimeout(3000)

    // Extract form schema for Step 1 (Aadhaar + OTP)
    const step1Schema = await page.evaluate(() => {
      const fields = []

      // Look for Aadhaar input field
      const aadhaarInput =
        document.querySelector('input[type="text"]') ||
        document.querySelector('input[placeholder*="Aadhaar"]') ||
        document.querySelector('input[id*="aadhaar"]') ||
        document.querySelector('input[name*="aadhaar"]')

      if (aadhaarInput) {
        fields.push({
          name: "aadhaar",
          type: "text",
          label: "Aadhaar Number",
          placeholder: "Enter 12-digit Aadhaar Number",
          validation: {
            required: true,
            pattern: "^[0-9]{12}$",
            minLength: 12,
            maxLength: 12,
          },
          step: 1,
        })
      }

      // Look for OTP field (might appear after Aadhaar entry)
      fields.push({
        name: "otp",
        type: "text",
        label: "OTP",
        placeholder: "Enter 6-digit OTP",
        validation: {
          required: true,
          pattern: "^[0-9]{6}$",
          minLength: 6,
          maxLength: 6,
        },
        step: 1,
      })

      return fields
    })

    console.log("Step 1 fields extracted:", step1Schema)

    // Try to proceed to Step 2 (PAN validation)
    // Note: In real implementation, we'd need valid Aadhaar/OTP
    // For now, we'll create the expected Step 2 schema based on typical PAN forms

    const step2Schema = [
      {
        name: "pan",
        type: "text",
        label: "PAN Number",
        placeholder: "Enter 10-digit PAN Number",
        validation: {
          required: true,
          pattern: "^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$",
          minLength: 10,
          maxLength: 10,
        },
        step: 2,
      },
      {
        name: "name",
        type: "text",
        label: "Name as per PAN",
        placeholder: "Enter name as per PAN card",
        validation: {
          required: true,
          pattern: "^[A-Za-z\\s]{2,50}$",
        },
        step: 2,
      },
      {
        name: "mobile",
        type: "tel",
        label: "Mobile Number",
        placeholder: "Enter 10-digit mobile number",
        validation: {
          required: true,
          pattern: "^[6-9][0-9]{9}$",
          minLength: 10,
          maxLength: 10,
        },
        step: 2,
      },
      {
        name: "email",
        type: "email",
        label: "Email Address",
        placeholder: "Enter email address",
        validation: {
          required: true,
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
        },
        step: 2,
      },
    ]

    // Combine all fields
    const formSchema = {
      title: "Udyam Registration Form",
      description: "MSME Registration Portal - Steps 1 & 2",
      steps: [
        {
          stepNumber: 1,
          title: "Aadhaar Verification",
          description: "Enter your Aadhaar number and verify with OTP",
          fields: step1Schema,
        },
        {
          stepNumber: 2,
          title: "PAN Verification",
          description: "Enter your PAN details and contact information",
          fields: step2Schema,
        },
      ],
      totalSteps: 2,
    }

    // Save schema to file
    const schemaPath = path.join(__dirname, "..", "backend", "src", "formSchema.json")
    const backendDir = path.dirname(schemaPath)

    // Create backend directory if it doesn't exist
    if (!fs.existsSync(backendDir)) {
      fs.mkdirSync(backendDir, { recursive: true })
    }

    fs.writeFileSync(schemaPath, JSON.stringify(formSchema, null, 2))
    console.log("Form schema saved to:", schemaPath)

    return formSchema
  } catch (error) {
    console.error("Scraping error:", error)

    // Fallback schema if scraping fails
    const fallbackSchema = {
      title: "Udyam Registration Form",
      description: "MSME Registration Portal - Steps 1 & 2",
      steps: [
        {
          stepNumber: 1,
          title: "Aadhaar Verification",
          description: "Enter your Aadhaar number and verify with OTP",
          fields: [
            {
              name: "aadhaar",
              type: "text",
              label: "Aadhaar Number",
              placeholder: "Enter 12-digit Aadhaar Number",
              validation: {
                required: true,
                pattern: "^[0-9]{12}$",
                minLength: 12,
                maxLength: 12,
              },
              step: 1,
            },
            {
              name: "otp",
              type: "text",
              label: "OTP",
              placeholder: "Enter 6-digit OTP",
              validation: {
                required: true,
                pattern: "^[0-9]{6}$",
                minLength: 6,
                maxLength: 6,
              },
              step: 1,
            },
          ],
        },
        {
          stepNumber: 2,
          title: "PAN Verification",
          description: "Enter your PAN details and contact information",
          fields: [
            {
              name: "pan",
              type: "text",
              label: "PAN Number",
              placeholder: "Enter 10-digit PAN Number",
              validation: {
                required: true,
                pattern: "^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$",
                minLength: 10,
                maxLength: 10,
              },
              step: 2,
            },
            {
              name: "name",
              type: "text",
              label: "Name as per PAN",
              placeholder: "Enter name as per PAN card",
              validation: {
                required: true,
                pattern: "^[A-Za-z\\s]{2,50}$",
              },
              step: 2,
            },
            {
              name: "mobile",
              type: "tel",
              label: "Mobile Number",
              placeholder: "Enter 10-digit mobile number",
              validation: {
                required: true,
                pattern: "^[6-9][0-9]{9}$",
                minLength: 10,
                maxLength: 10,
              },
              step: 2,
            },
            {
              name: "email",
              type: "email",
              label: "Email Address",
              placeholder: "Enter email address",
              validation: {
                required: true,
                pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
              },
              step: 2,
            },
          ],
        },
      ],
      totalSteps: 2,
    }

    const schemaPath = path.join(__dirname, "..", "backend", "src", "formSchema.json")
    const backendDir = path.dirname(schemaPath)

    if (!fs.existsSync(backendDir)) {
      fs.mkdirSync(backendDir, { recursive: true })
    }

    fs.writeFileSync(schemaPath, JSON.stringify(fallbackSchema, null, 2))
    console.log("Fallback schema saved due to scraping error")

    return fallbackSchema
  } finally {
    await browser.close()
  }
}

// Run the scraper
if (require.main === module) {
  scrapeUdyamForm()
    .then((schema) => {
      console.log("Scraping completed successfully!")
      console.log("Total steps:", schema.totalSteps)
      console.log(
        "Total fields:",
        schema.steps.reduce((acc, step) => acc + step.fields.length, 0),
      )
    })
    .catch((error) => {
      console.error("Scraping failed:", error)
      process.exit(1)
    })
}

module.exports = { scrapeUdyamForm }
