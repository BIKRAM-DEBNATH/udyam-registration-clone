const mongoose = require("mongoose")

const formDataSchema = new mongoose.Schema(
  {
    step: {
      type: Number,
      required: true,
      min: 1,
      max: 2,
    },
    formData: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    validationErrors: [
      {
        field: String,
        message: String,
      },
    ],
    isComplete: {
      type: Boolean,
      default: false,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("FormData", formDataSchema)
