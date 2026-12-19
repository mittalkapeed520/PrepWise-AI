
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "./services/api";
import Interview from "./pages/Interview";
import "./App.css";

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyError, setHistoryError] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");

  const user = JSON.parse(
    localStorage.getItem("prepwiseUser") || "null"
  );

  // LOGIN AND SIGNUP
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isLogin
        ? "/api/auth/login"
        : "/api/auth/register";

      const response = await API.post(endpoint, formData);

      localStorage.setItem("prepwiseToken", response.data.token);

      localStorage.setItem(
        "prepwiseUser",
        JSON.stringify(response.data.user)
      );

      window.location.href = "/";
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("prepwiseToken");
    localStorage.removeItem("prepwiseUser");
    window.location.href = "/";
  };

  // LOAD INTERVIEW HISTORY AND ANALYTICS
  useEffect(() => {
    if (
      !user ||
      !["/history", "/analytics"].includes(location.pathname)
    ) {
      return;
    }

    const loadHistory = async () => {
      try {
        setHistoryLoading(true);
        setHistoryError("");

        const response = await API.get("/api/interviews/history");

        setHistory(response.data.interviews || []);
      } catch (err) {
        setHistoryError(
          err.response?.data?.message ||
          "Unable to load interview history."
        );
      } finally {
        setHistoryLoading(false);
      }
    };

    loadHistory();
  }, [location.pathname]);

  // CALCULATE ANALYTICS
  const totalInterviews = history.length;

  const averageScore =
    totalInterviews > 0
      ? Math.round(
          history.reduce(
            (total, item) => total + Number(item.overallScore || 0),
            0
          ) / totalInterviews
        )
      : 0;

  const highestScore =
    totalInterviews > 0
      ? Math.max(
          ...history.map((item) => Number(item.overallScore || 0))
        )
      : 0;

  const lowestScore =
    totalInterviews > 0
      ? Math.min(
          ...history.map((item) => Number(item.overallScore || 0))
        )
      : 0;

  // LOGIN / SIGNUP SCREEN
  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-card">

          <h1>
            PrepWise <span>AI</span>
          </h1>

          <p>Your Smart Interview Preparation Partner</p>

          <h2>
            {isLogin ? "Welcome Back!" : "Create Account"}
          </h2>

          <form onSubmit={handleSubmit}>

            {!isLogin && (
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            )}

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            {error && (
              <p className="auth-error">{error}</p>
            )}

            <button type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : isLogin
                ? "Login"
                : "Sign Up"}
            </button>

          </form>

          <p className="auth-switch">
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
              }}
            >
              {isLogin ? "Sign Up" : "Login"}
            </button>
          </p>

        </div>
      </div>
    );
  }

  // INTERVIEW PAGE
  if (location.pathname === "/interview") {
    return <Interview />;
  }

  // COMMON NAVBAR
  const Navbar = () => (
    <nav className="navbar">
      <h2>
        PrepWise <span>AI</span>
      </h2>

      <div>
        <span>Welcome, {user.name}</span>

        <button onClick={() => navigate("/")}>
          Dashboard
        </button>

        <button onClick={() => navigate("/history")}>
          History
        </button>

        <button onClick={() => navigate("/analytics")}>
          Analytics
        </button>

        <button onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );

  // INTERVIEW HISTORY PAGE
  if (location.pathname === "/history") {
    return (
      <div className="app">

        <Navbar />

        <main className="dashboard">

          <h1>Interview History</h1>

          <p>
            Track your previous interview attempts and performance.
          </p>

          <button onClick={() => navigate("/interview")}>
            Start New Interview
          </button>

          <button onClick={() => navigate("/analytics")}>
            View Performance Analytics
          </button>

          {historyLoading && (
            <h3>Loading your interview history...</h3>
          )}

          {historyError && (
            <p className="auth-error">{historyError}</p>
          )}

          {!historyLoading && !historyError && (
            <>
              <h2>Total Interviews: {history.length}</h2>

              {history.length === 0 ? (
                <div className="category-card">
                  <h3>No Interview History Yet</h3>
                  <p>
                    Complete your first mock interview to see
                    your results here.
                  </p>
                </div>
              ) : (
                <div className="category-grid">

                  {history.map((item) => (
                    <div
                      className="category-card"
                      key={item._id}
                    >
                      <h3>{item.category}</h3>

                      <h2>
                        Score: {item.overallScore}/100
                      </h2>

                      <p>
                        Performance: {item.performance}
                      </p>

                      <p>
                        Total Questions: {item.totalQuestions}
                      </p>

                      <p>
                        Date:{" "}
                        {new Date(item.createdAt).toLocaleString()}
                      </p>

                      <details>
                        <summary>View Detailed Results</summary>

                        {item.results?.map((result, index) => (
                          <div key={index}>
                            <h4>Question {index + 1}</h4>
                            <p>{result.question}</p>
                            <p>Score: {result.score}/100</p>
                            <p>Feedback: {result.feedback}</p>
                            <p>Suggestion: {result.suggestions}</p>
                          </div>
                        ))}
                      </details>

                    </div>
                  ))}

                </div>
              )}
            </>
          )}

        </main>
      </div>
    );
  }

  // PERFORMANCE ANALYTICS PAGE
  if (location.pathname === "/analytics") {
    return (
      <div className="app">

        <Navbar />

        <main className="dashboard">

          <h1>Performance Analytics</h1>

          <p>
            Analyse your interview performance and track your progress.
          </p>

          {historyLoading && (
            <h3>Loading analytics...</h3>
          )}

          {historyError && (
            <p className="auth-error">{historyError}</p>
          )}

          {!historyLoading && !historyError && (
            <>
              {totalInterviews === 0 ? (
                <div className="category-card">
                  <h2>No Analytics Available</h2>
                  <p>
                    Complete a mock interview to generate your
                    performance analytics.
                  </p>

                  <button onClick={() => navigate("/interview")}>
                    Start Mock Interview
                  </button>
                </div>
              ) : (
                <>
                  <div className="category-grid">

                    <div className="category-card">
                      <h3>Total Interviews</h3>
                      <h1>{totalInterviews}</h1>
                    </div>

                    <div className="category-card">
                      <h3>Average Score</h3>
                      <h1>{averageScore}/100</h1>
                    </div>

                    <div className="category-card">
                      <h3>Highest Score</h3>
                      <h1>{highestScore}/100</h1>
                    </div>

                    <div className="category-card">
                      <h3>Lowest Score</h3>
                      <h1>{lowestScore}/100</h1>
                    </div>

                  </div>

                  <h2>Interview Performance Chart</h2>

                  <div className="category-card">

                    {history
                      .slice()
                      .reverse()
                      .map((item, index) => (
                        <div
                          key={item._id}
                          style={{ marginBottom: "25px" }}
                        >

                          <p>
                            Interview {index + 1} - {item.category}
                          </p>

                          <div
                            style={{
                              width: "100%",
                              height: "25px",
                              background: "#e5e7eb",
                              borderRadius: "20px",
                              overflow: "hidden"
                            }}
                          >

                            <div
                              style={{
                                width: `${Math.max(
                                  0,
                                  Math.min(
                                    100,
                                    Number(item.overallScore)
                                  )
                                )}%`,
                                height: "100%",
                                background: "#7c3aed",
                                borderRadius: "20px",
                                transition: "width 0.5s"
                              }}
                            />

                          </div>

                          <p>
                            Score: {item.overallScore}/100
                          </p>

                        </div>
                      ))}

                  </div>

                  <h2>Performance Summary</h2>

                  <div className="category-card">
                    <p>
                      Your average interview score is{" "}
                      <strong>{averageScore}/100</strong>.
                    </p>

                    <p>
                      Your highest score is{" "}
                      <strong>{highestScore}/100</strong>.
                    </p>

                    <p>
                      You have completed{" "}
                      <strong>{totalInterviews}</strong> interviews.
                    </p>

                    <p>
                      Keep practising to improve your interview performance!
                    </p>
                  </div>
                </>
              )}
            </>
          )}

        </main>
      </div>
    );
  }

  // MAIN DASHBOARD
  return (
    <div className="app">

      <Navbar />

      <main className="dashboard">

        <p>YOUR AI INTERVIEW PARTNER</p>

        <h1>
          Prepare Smarter.
          <br />
          Perform Better.
        </h1>

        <p>
          Practice interviews, improve your skills and build confidence
          with your personal AI interview coach.
        </p>

        <button onClick={() => navigate("/interview")}>
          Start Mock Interview
        </button>

        <button onClick={() => navigate("/history")}>
          Interview History
        </button>

        <button onClick={() => navigate("/analytics")}>
          Performance Analytics
        </button>

        <h2>Choose Your Interview</h2>

        <div className="category-grid">

          {[
            ["Frontend Developer", "HTML, CSS, JavaScript and React"],
            ["Backend Developer", "Node.js, APIs and Databases"],
            ["HR Interview", "Communication and personality"],
            ["AI & Machine Learning", "Python, ML and AI concepts"]
          ].map(([title, description]) => (

            <div className="category-card" key={title}>

              <h3>{title}</h3>

              <p>{description}</p>

              <button onClick={() => navigate("/interview")}>
                Practice Now
              </button>

            </div>

          ))}

        </div>

      </main>
    </div>
  );
}

export default App;
