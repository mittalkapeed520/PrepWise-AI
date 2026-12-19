
const express = require("express");

const router = express.Router();

const {
  getQuestions,
  getQuestionById
} = require("../controllers/questionController");

// Get all questions or filter by category
router.get("/", getQuestions);

// Get one question by ID
router.get("/:id", getQuestionById);

module.exports = router;
