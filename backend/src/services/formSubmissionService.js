import clientPromise from "../lib/mongodb.js"
import { validateFormData } from "../models/FormSubmission.js"

class FormSubmissionService {
  constructor() {
    this.collectionName = "formSubmissions"
  }

  async getCollection() {
    const client = await clientPromise
    const db = client.db("udyam_registration")
    return db.collection(this.collectionName)
  }

  generateReferenceNumber() {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0")
    return `UDYAM-REG-${timestamp}-${random}`
  }

  async createSubmission(formData, step) {
    try {
      // Validate form data
      const validation = validateFormData(formData, step)
      if (!validation.isValid) {
        return {
          success: false,
          error: "Validation failed",
          errors: validation.errors,
        }
      }

      const collection = await this.getCollection()

      // Check if submission already exists for this Aadhaar
      const existingSubmission = await collection.findOne({
        aadhaar: formData.aadhaar,
      })

      let result
      const referenceNumber = this.generateReferenceNumber()

      const submissionData = {
        ...formData,
        step,
        referenceNumber,
        submissionDate: new Date(),
        status: step === 2 ? "submitted" : "draft",
        aadhaarVerified: true, // Assuming OTP verification means Aadhaar is verified
        mobileVerified: true, // Assuming OTP verification means mobile is verified
        panVerified: formData.pan ? true : false,
      }

      if (existingSubmission) {
        // Update existing submission
        result = await collection.updateOne(
          { aadhaar: formData.aadhaar },
          {
            $set: {
              ...submissionData,
              updatedDate: new Date(),
            },
          },
        )

        if (result.modifiedCount > 0) {
          return {
            success: true,
            referenceNumber: existingSubmission.referenceNumber || referenceNumber,
            message: "Form updated successfully",
            isUpdate: true,
          }
        }
      } else {
        // Create new submission
        result = await collection.insertOne(submissionData)

        if (result.insertedId) {
          return {
            success: true,
            referenceNumber,
            message: "Form submitted successfully",
            isUpdate: false,
            insertedId: result.insertedId,
          }
        }
      }

      return {
        success: false,
        error: "Failed to save form data",
      }
    } catch (error) {
      console.error("Error creating form submission:", error)
      return {
        success: false,
        error: "Database error occurred",
        details: error.message,
      }
    }
  }

  async getSubmissionByAadhaar(aadhaar) {
    try {
      const collection = await this.getCollection()
      const submission = await collection.findOne({ aadhaar })

      return {
        success: true,
        data: submission,
      }
    } catch (error) {
      console.error("Error fetching submission:", error)
      return {
        success: false,
        error: "Failed to fetch submission data",
      }
    }
  }

  async getSubmissionByReference(referenceNumber) {
    try {
      const collection = await this.getCollection()
      const submission = await collection.findOne({ referenceNumber })

      return {
        success: true,
        data: submission,
      }
    } catch (error) {
      console.error("Error fetching submission by reference:", error)
      return {
        success: false,
        error: "Failed to fetch submission data",
      }
    }
  }

  async getAllSubmissions(page = 1, limit = 10, status = null) {
    try {
      const collection = await this.getCollection()
      const skip = (page - 1) * limit

      const query = {}
      if (status) {
        query.status = status
      }

      const submissions = await collection.find(query).sort({ submissionDate: -1 }).skip(skip).limit(limit).toArray()

      const total = await collection.countDocuments(query)

      return {
        success: true,
        data: submissions,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      }
    } catch (error) {
      console.error("Error fetching submissions:", error)
      return {
        success: false,
        error: "Failed to fetch submissions",
      }
    }
  }

  async updateSubmissionStatus(referenceNumber, status) {
    try {
      const collection = await this.getCollection()
      const result = await collection.updateOne(
        { referenceNumber },
        {
          $set: {
            status,
            updatedDate: new Date(),
          },
        },
      )

      if (result.modifiedCount > 0) {
        return {
          success: true,
          message: "Status updated successfully",
        }
      }

      return {
        success: false,
        error: "Submission not found or no changes made",
      }
    } catch (error) {
      console.error("Error updating submission status:", error)
      return {
        success: false,
        error: "Failed to update status",
      }
    }
  }
}

export default new FormSubmissionService()
