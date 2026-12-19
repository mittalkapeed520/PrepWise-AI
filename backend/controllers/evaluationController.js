
const Question = require("../models/Question");

const evaluateAnswers = async (req, res) => {
  try {
    const { answers } = req.body;

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide interview answers."
      });
    }

    let totalScore = 0;

    const results = [];

    for (const item of answers) {
      const questionData = await Question.findOne({
        question: item.question
      });

      if (!questionData) {
        continue;
      }

      const userAnswer = String(item.answer || "").toLowerCase();

      const keywords = questionData.expectedKeywords || [];

      const matchedKeywords = keywords.filter((keyword) =>
        userAnswer.includes(keyword.toLowerCase())
      );

      const score = keywords.length
        ? Math.round((matchedKeywords.length / keywords.length) * 100)
        : 0;

      totalScore += score;

      results.push({
        question: item.question,
        answer: item.answer,
        score,
        matchedKeywords,
        feedback:
          score >= 70
            ? "Good answer! You covered important points."
            : score >= 40
            ? "Average answer. Try adding more relevant points."
            : "Needs improvement. Include more important concepts.",
        suggestions:
          score >= 70
            ? "Keep practicing to make your answers more clear."
            : "Study the topic and include relevant keywords in your answer."
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No matching questions found."
      });
    }

    const overallScore = Math.round(totalScore / results.length);

    res.status(200).json({
      success: true,
      totalQuestions: results.length,
      overallScore,
      performance:
        overallScore >= 70
          ? "Good"
          : overallScore >= 40
          ? "Average"
          : "Needs Improvement",
      results
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Evaluation failed.",
      error: error.message
    });
  }
};

module.exports = { evaluateAnswers };
