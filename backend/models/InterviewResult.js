
const mongoose = require("mongoose");

const interviewResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    category: {
      type: String,
      required: true
    },

    totalQuestions: {
      type: Number,
      required: true
    },

    overallScore: {
      type: Number,
      required: true
    },

    performance: {
      type: String,
      required: true
    },

    results: [
      {
        question: String,
        answer: String,
        score: Number,
        matchedKeywords: [String],
        feedback: String,
        suggestions: String
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "InterviewResult",
  interviewResultSchema
);
