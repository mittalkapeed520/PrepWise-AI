
const InterviewResult = require("../models/InterviewResult");

// SAVE INTERVIEW RESULT
const saveInterviewResult = async (req, res) => {
  try {
    const {
      category,
      totalQuestions,
      overallScore,
      performance,
      results
    } = req.body;

    if (
      !category ||
      !Number.isFinite(totalQuestions) ||
      !Number.isFinite(overallScore) ||
      !performance ||
      !Array.isArray(results) ||
      results.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid interview results."
      });
    }

    const interview = await InterviewResult.create({
      user: req.user.id,
      category,
      totalQuestions,
      overallScore,
      performance,
      results
    });

    res.status(201).json({
      success: true,
      message: "Interview result saved successfully!",
      interview
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET USER INTERVIEW HISTORY
const getInterviewHistory = async (req, res) => {
  try {
    const interviews = await InterviewResult.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalInterviews: interviews.length,
      interviews
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  saveInterviewResult,
  getInterviewHistory
};
