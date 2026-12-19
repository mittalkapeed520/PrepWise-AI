
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../App.css";

function Interview() {
  const navigate = useNavigate();

  const [category, setCategory] = useState("Frontend Developer");
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [saveWarning, setSaveWarning] = useState("");

  // LOAD INTERVIEW QUESTIONS
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        setLoading(true);
        setError("");
        setQuestions([]);
        setCurrentIndex(0);
        setAnswers([]);
        setAnswer("");
        setResult(null);
        setSaveWarning("");

        const response = await API.get(
          `/api/questions?category=${encodeURIComponent(category)}`
        );

        setQuestions(response.data.questions || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load questions."
        );
      } finally {
        setLoading(false);
      }
    };

    loadQuestions();
  }, [category]);

  // NEXT QUESTION AND EVALUATION
  const handleNext = async () => {
    if (!answer.trim()) {
      setError("Please enter your answer before continuing.");
      return;
    }

    const updatedAnswers = [
      ...answers,
      {
        question: questions[currentIndex].question,
        answer: answer.trim()
      }
    ];

    setError("");

    if (currentIndex === questions.length - 1) {
      try {
        setEvaluating(true);

        // Evaluate answers
        const response = await API.post("/api/evaluation", {
          answers: updatedAnswers
        });

        const evaluationResult = response.data;

        // Save result in MongoDB interview history
        try {
          await API.post("/api/interviews/save", {
            category,
            totalQuestions: evaluationResult.totalQuestions,
            overallScore: evaluationResult.overallScore,
            performance: evaluationResult.performance,
            results: evaluationResult.results
          });
        } catch (saveError) {
          console.error("History save error:", saveError);

          setSaveWarning(
            "Your interview was evaluated, but the result could not be saved to history. Please login again and retry."
          );
        }

        setAnswers(updatedAnswers);
        setResult(evaluationResult);

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Evaluation failed. Try again."
        );
      } finally {
        setEvaluating(false);
      }

    } else {
      setAnswers(updatedAnswers);
      setCurrentIndex(currentIndex + 1);
      setAnswer("");
    }
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="interview-container">
        <div className="interview-card">
          <h2>Loading Questions...</h2>
        </div>
      </div>
    );
  }

  // EVALUATING SCREEN
  if (evaluating) {
    return (
      <div className="interview-container">
        <div className="interview-card">
          <h1>Evaluating Your Answers...</h1>
          <p>Please wait while we calculate your interview score.</p>
        </div>
      </div>
    );
  }

  // INTERVIEW RESULT SCREEN
  if (result) {
    return (
      <div className="interview-container">
        <div className="interview-card">

          <h1>Interview Evaluation Report</h1>

          <h2>
            Overall Score: {result.overallScore}/100
          </h2>

          <h3>
            Performance: {result.performance}
          </h3>

          <p>
            Total Questions: {result.totalQuestions}
          </p>

          {saveWarning && (
            <p className="auth-error">
              {saveWarning}
            </p>
          )}

          <hr />

          {result.results?.map((item, index) => (
            <div key={index}>

              <h3>Question {index + 1}</h3>

              <p>
                <strong>{item.question}</strong>
              </p>

              <p>
                Your Score: {item.score}/100
              </p>

              <p>
                Feedback: {item.feedback}
              </p>

              <p>
                Matched Keywords:{" "}
                {item.matchedKeywords?.join(", ") || "None"}
              </p>

              <p>
                Suggestion: {item.suggestions}
              </p>

              <hr />

            </div>
          ))}

          <button onClick={() => navigate("/")}>
            Back to Dashboard
          </button>

          <button
            onClick={() => {
              setCategory("Frontend Developer");
              setResult(null);
              setAnswers([]);
              setCurrentIndex(0);
              setAnswer("");
              setError("");
              setSaveWarning("");
            }}
          >
            Practice Again
          </button>

        </div>
      </div>
    );
  }

  // INTERVIEW QUESTION SCREEN
  return (
    <div className="interview-container">
      <div className="interview-card">

        <button onClick={() => navigate("/")}>
          ← Back to Dashboard
        </button>

        <h1>Mock Interview</h1>

        <p>
          Practice and improve your interview skills.
        </p>

        <label>Select Interview Category</label>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Frontend Developer</option>
          <option>Backend Developer</option>
          <option>HR Interview</option>
          <option>AI & Machine Learning</option>
        </select>

        {error && (
          <p className="auth-error">{error}</p>
        )}

        {questions.length > 0 ? (
          <>

            <p>
              Question {currentIndex + 1} of {questions.length}
            </p>

            <h2>
              {questions[currentIndex].question}
            </h2>

            <p>
              Difficulty: {questions[currentIndex].difficulty}
            </p>

            <textarea
              rows="6"
              placeholder="Type your answer here..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />

            <button
              onClick={handleNext}
              disabled={evaluating}
            >
              {currentIndex === questions.length - 1
                ? "Finish Interview & Evaluate"
                : "Next Question"}
            </button>

          </>
        ) : (
          !error && <p>No questions available in this category.</p>
        )}

      </div>
    </div>
  );
}

export default Interview;
