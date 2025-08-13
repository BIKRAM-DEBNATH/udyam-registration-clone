const request = require("supertest")
const mongoose = require("mongoose")
const app = require("../server")
const FormData = require("../models/FormData")

// Test database
const MONGODB_URI = process.env.MONGODB_TEST_URI || "mongodb://localhost:27017/udyam-registration-test"

describe("Forms API", () => {
  beforeAll(async () => {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
  })

  beforeEach(async () => {
    await FormData.deleteMany({})
  })

  afterAll(async () => {
    await mongoose.connection.close()
  })

  describe("GET /api/forms/schema/:step", () => {
    test("should return schema for step 1", async () => {
      const response = await request(app).get("/api/forms/schema/1")

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty("step", 1)
      expect(response.body).toHaveProperty("title")
      expect(response.body).toHaveProperty("fields")
      expect(Array.isArray(response.body.fields)).toBe(true)
    })

    test("should return schema for step 2", async () => {
      const response = await request(app).get("/api/forms/schema/2")

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty("step", 2)
      expect(response.body).toHaveProperty("title")
      expect(response.body).toHaveProperty("fields")
    })

    test("should return 400 for invalid step", async () => {
      const response = await request(app).get("/api/forms/schema/3")

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty("error", "Invalid step number")
    })
  })

  describe("POST /api/forms/validate/:step", () => {
    test("should validate step 1 data successfully", async () => {
      const validData = {
        applicantName: "John Doe",
        email: "john@example.com",
        mobile: "9876543210",
        aadharNumber: "123456789012",
        panNumber: "ABCDE1234F",
      }

      const response = await request(app).post("/api/forms/validate/1").send(validData)

      expect(response.status).toBe(200)
      expect(response.body.isValid).toBe(true)
      expect(response.body.errors).toHaveLength(0)
    })

    test("should return validation errors for invalid data", async () => {
      const invalidData = {
        applicantName: "",
        email: "invalid-email",
        mobile: "123",
      }

      const response = await request(app).post("/api/forms/validate/1").send(invalidData)

      expect(response.status).toBe(200)
      expect(response.body.isValid).toBe(false)
      expect(response.body.errors.length).toBeGreaterThan(0)
    })
  })

  describe("POST /api/forms/submit/:step", () => {
    test("should submit valid step 1 data", async () => {
      const validData = {
        applicantName: "John Doe",
        email: "john@example.com",
        mobile: "9876543210",
        aadharNumber: "123456789012",
        panNumber: "ABCDE1234F",
      }

      const response = await request(app).post("/api/forms/submit/1").send(validData)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body).toHaveProperty("submissionId")

      // Verify data was saved
      const savedData = await FormData.findById(response.body.submissionId)
      expect(savedData).toBeTruthy()
      expect(savedData.step).toBe(1)
      expect(savedData.formData.applicantName).toBe("John Doe")
    })

    test("should reject invalid data submission", async () => {
      const invalidData = {
        applicantName: "",
        email: "invalid-email",
      }

      const response = await request(app).post("/api/forms/submit/1").send(invalidData)

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.errors).toBeDefined()
    })
  })

  describe("GET /api/forms/submissions", () => {
    test("should return all submissions", async () => {
      // Create test data
      await FormData.create({
        step: 1,
        formData: { applicantName: "Test User" },
        isComplete: false,
      })

      const response = await request(app).get("/api/forms/submissions")

      expect(response.status).toBe(200)
      expect(Array.isArray(response.body)).toBe(true)
      expect(response.body).toHaveLength(1)
      expect(response.body[0].formData.applicantName).toBe("Test User")
    })
  })
})
