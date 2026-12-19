
require("dotenv").config();

const mongoose = require("mongoose");
const Question = require("./models/Question");

const questions = [
  // Frontend Developer
  {
    category: "Frontend Developer",
    question: "What is HTML and why is it used?",
    difficulty: "Easy",
    expectedKeywords: ["markup", "structure", "webpage"]
  },
  {
    category: "Frontend Developer",
    question: "What is the difference between let, const and var?",
    difficulty: "Medium",
    expectedKeywords: ["scope", "variable", "reassignment"]
  },
  {
    category: "Frontend Developer",
    question: "What is React and what are its main features?",
    difficulty: "Medium",
    expectedKeywords: ["components", "jsx", "virtual dom", "hooks"]
  },
  {
    category: "Frontend Developer",
    question: "What is the CSS box model?",
    difficulty: "Easy",
    expectedKeywords: ["margin", "border", "padding", "content"]
  },

  // Backend Developer
  {
    category: "Backend Developer",
    question: "What is Node.js?",
    difficulty: "Easy",
    expectedKeywords: ["javascript", "runtime", "server"]
  },
  {
    category: "Backend Developer",
    question: "What is an API?",
    difficulty: "Easy",
    expectedKeywords: ["application", "interface", "communication"]
  },
  {
    category: "Backend Developer",
    question: "What is the difference between SQL and NoSQL?",
    difficulty: "Medium",
    expectedKeywords: ["relational", "document", "database"]
  },
  {
    category: "Backend Developer",
    question: "What is middleware in Express.js?",
    difficulty: "Medium",
    expectedKeywords: ["request", "response", "next"]
  },

  // HR Interview
  {
    category: "HR Interview",
    question: "Tell me about yourself.",
    difficulty: "Easy",
    expectedKeywords: ["education", "skills", "projects", "goals"]
  },
  {
    category: "HR Interview",
    question: "What are your strengths and weaknesses?",
    difficulty: "Easy",
    expectedKeywords: ["strengths", "improvement", "learning"]
  },
  {
    category: "HR Interview",
    question: "Why should we hire you?",
    difficulty: "Medium",
    expectedKeywords: ["skills", "dedication", "contribution"]
  },

  // AI & Machine Learning
  {
    category: "AI & Machine Learning",
    question: "What is Artificial Intelligence?",
    difficulty: "Easy",
    expectedKeywords: ["machines", "intelligence", "learning"]
  },
  {
    category: "AI & Machine Learning",
    question: "What is Machine Learning?",
    difficulty: "Easy",
    expectedKeywords: ["data", "algorithms", "learning", "prediction"]
  },
  {
    category: "AI & Machine Learning",
    question: "What is the difference between supervised and unsupervised learning?",
    difficulty: "Medium",
    expectedKeywords: ["labeled", "unlabeled", "data", "training"]
  }
];

const seedQuestions = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Question.deleteMany({});

    await Question.insertMany(questions);

    console.log("Interview Questions Added Successfully!");
    console.log("Total Questions:", questions.length);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
};

seedQuestions();
