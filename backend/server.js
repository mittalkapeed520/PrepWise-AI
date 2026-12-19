
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication Routes
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

// Interview Question Routes
const questionRoutes = require("./routes/questionRoutes");
app.use("/api/questions", questionRoutes);

// Evaluation Routes
const evaluationRoutes = require("./routes/evaluationRoutes");
app.use("/api/evaluation", evaluationRoutes);

// Interview History Routes
const interviewRoutes = require("./routes/interviewRoutes");
app.use("/api/interviews", interviewRoutes);

// Main API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "PrepWise AI Backend is Working Successfully!"
  });
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is Healthy",
    project: "PrepWise AI"
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`PrepWise AI Server running on port ${PORT}`);
  });
};

startServer();
