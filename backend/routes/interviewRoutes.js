
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  saveInterviewResult,
  getInterviewHistory
} = require("../controllers/interviewController");

// Save interview result
router.post("/save", protect, saveInterviewResult);

// Get previous interview history
router.get("/history", protect, getInterviewHistory);

module.exports = router;
