
import { useEffect, useMemo, useState } from "react";
import "./DSA.css";
import YouTubeGet from "./YouTubeGet";

const API = "http://localhost:5003/api/dsa";

export default function DSA() {
  const [questions, setQuestions] = useState([]);
  const [progress, setProgress] = useState([]);

  const [stats, setStats] = useState({
    total: 150,
    solved: 0,
    attempted: 0,
    notStarted: 150,
    completionPercentage: 0,
  });

  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [category, setCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [enrolled, setEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const token = localStorage.getItem("token");

  // Load user progress and enrollment
  const loadUserData = async () => {
    if (!token) return;

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [
        progressResponse,
        statsResponse,
        enrollmentResponse,
      ] = await Promise.all([
        fetch(`${API}/progress`, { headers }),
        fetch(`${API}/progress/stats`, { headers }),
        fetch(`${API}/enrollment`, { headers }),
      ]);

      const progressData = await progressResponse.json();
      const statsData = await statsResponse.json();
      const enrollmentData = await enrollmentResponse.json();

      if (progressResponse.ok && progressData.success) {
        setProgress(progressData.progress || []);
      }

      if (statsResponse.ok && statsData.success) {
        setStats(statsData.stats);
      }

      if (enrollmentResponse.ok && enrollmentData.success) {
        setEnrolled(
          enrollmentData.enrolled ??
          Boolean(enrollmentData.enrollment)
        );
      }
    } catch (err) {
      console.error("DSA user data error:", err);
    }
  };

  // Initial API loading
  useEffect(() => {
    let cancelled = false;

    const fetchInitialData = async () => {
      try {
        const response = await fetch(`${API}/questions`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load questions."
          );
        }

        if (cancelled) return;

        setQuestions(data.questions || []);
        setError("");

        // Load logged-in user's data
        if (token) {
          const headers = {
            Authorization: `Bearer ${token}`,
          };

          const [
            progressResponse,
            statsResponse,
            enrollmentResponse,
          ] = await Promise.all([
            fetch(`${API}/progress`, { headers }),
            fetch(`${API}/progress/stats`, { headers }),
            fetch(`${API}/enrollment`, { headers }),
          ]);

          const progressData = await progressResponse.json();
          const statsData = await statsResponse.json();
          const enrollmentData = await enrollmentResponse.json();

          if (cancelled) return;

          if (progressResponse.ok && progressData.success) {
            setProgress(progressData.progress || []);
          }

          if (statsResponse.ok && statsData.success) {
            setStats(statsData.stats);
          }

          if (enrollmentResponse.ok && enrollmentData.success) {
            setEnrolled(
              enrollmentData.enrolled ??
              Boolean(enrollmentData.enrollment)
            );
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchInitialData();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Get unique categories
  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        questions.map((question) => question.category)
      ),
    ];
  }, [questions]);

  // Map question IDs to progress status
  const progressMap = useMemo(() => {
    return new Map(
      progress.map((item) => [
        item.question_id,
        item.status,
      ])
    );
  }, [progress]);

  // Search and filter questions
  const filteredQuestions = useMemo(() => {
    return questions.filter((question) => {
      const matchesSearch =
        question.title
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        question.category
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesDifficulty =
        difficulty === "All" ||
        question.difficulty === difficulty;

      const matchesCategory =
        category === "All" ||
        question.category === category;

      return (
        matchesSearch &&
        matchesDifficulty &&
        matchesCategory
      );
    });
  }, [questions, search, difficulty, category]);

  // Enroll in 90-day DSA course
  const enrollCourse = async () => {
    if (!token) {
      alert("Please login first.");
      return;
    }

    try {
      setEnrolling(true);

      const response = await fetch(`${API}/enroll`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Enrollment failed."
        );
      }

      setEnrolled(true);
      await loadUserData();

      alert(data.message || "Successfully enrolled!");
    } catch (err) {
      alert(err.message);
    } finally {
      setEnrolling(false);
    }
  };

  // Update question progress
  const updateQuestionStatus = async (questionId, status) => {
    if (!token) {
      alert("Please login first.");
      return;
    }

    try {
      setUpdatingId(questionId);

      const response = await fetch(`${API}/progress`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          questionId,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Progress update failed."
        );
      }

      await loadUserData();
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="dsa-container">

      {/* HERO SECTION */}
      <div className="dsa-hero">
        <div className="dsa-hero-content">
          <span className="dsa-eyebrow">
            LEARN • PRACTICE • IMPROVE
          </span>

          <h1>3 Month DSA Course</h1>

          <p>
            Master Data Structures and Algorithms with
            150 carefully selected LeetCode questions.
          </p>

          <div className="dsa-hero-note">
            Practice consistently. Improve every day.
          </div>
        </div>

        <div className="dsa-hero-art">
          <div className="dsa-code-symbol">&lt;/&gt;</div>
          <span className="floating-code code-one">O(n)</span>
          <span className="floating-code code-two">HashMap</span>
          <span className="floating-code code-three">
            {"{ }"}
          </span>
        </div>
      </div>

      {/* ENROLLMENT SECTION */}
      <div className="dsa-enrollment">
        <div>
          <h3>90-Day Learning Journey</h3>
          <p>
            Enroll and follow a structured 90-day
            Data Structures and Algorithms learning plan.
          </p>
        </div>

        <button
          className="dsa-enroll-btn"
          onClick={enrollCourse}
          disabled={enrolled || enrolling || !token}
        >
          {enrolling
            ? "Please wait..."
            : enrolled
              ? "Already Enrolled"
              : !token
                ? "Login Required"
                : "Start 90-Day Course"}
        </button>
      </div>

      {/* PROGRESS SECTION */}
      <div className="dsa-progress-section">
        <div className="dsa-section-heading">
          <div>
            <span className="dsa-section-label">
              YOUR PERFORMANCE
            </span>
            <h2>Learning Progress</h2>
          </div>

          <strong>
            {stats.completionPercentage || 0}%
          </strong>
        </div>

        <div className="dsa-progress-track">
          <div
            className="dsa-progress-fill"
            style={{
              width: `${stats.completionPercentage || 0}%`,
            }}
          />
        </div>

        <div className="dsa-stats">
          <div className="dsa-stat-card">
            <div className="stat-icon purple">▤</div>
            <div>
              <span>Total Questions</span>
              <h2>{stats.total}</h2>
            </div>
          </div>

          <div className="dsa-stat-card">
            <div className="stat-icon green">✓</div>
            <div>
              <span>Solved</span>
              <h2>{stats.solved}</h2>
            </div>
          </div>

          <div className="dsa-stat-card">
            <div className="stat-icon orange">◷</div>
            <div>
              <span>Attempted</span>
              <h2>{stats.attempted}</h2>
            </div>
          </div>
        </div>
      </div>

      {/* QUESTIONS SECTION */}
      <div className="dsa-question-section">

        <div className="dsa-section-heading">
          <div>
            <span className="dsa-section-label">
              YOUR LEARNING SPACE
            </span>

            <h2>Coding Questions</h2>

            <p>
              Practice all 150 LeetCode interview questions.
            </p>
          </div>

          <span className="question-count">
            {filteredQuestions.length} Questions
          </span>
        </div>

        {/* SEARCH AND DIFFICULTY FILTER */}
        <div className="dsa-toolbar">
          <div className="dsa-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search questions or topics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="dsa-filters">
            {["All", "Easy", "Medium", "Hard"].map((level) => (
              <button
                key={level}
                className={
                  difficulty === level ? "active" : ""
                }
                onClick={() => setDifficulty(level)}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* CATEGORY FILTER */}
        <div className="dsa-category-filter">
          <label>Category:</label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {loading && (
          <div className="dsa-empty">
            Loading DSA questions...
          </div>
        )}

        {error && (
          <div className="dsa-empty">
            <h3>Unable to load questions</h3>
            <p>{error}</p>

            <button onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="dsa-question-list">

            {filteredQuestions.map((question) => {
              const status =
                progressMap.get(question.id) ||
                "Not Started";

              return (
                <article
                  className="dsa-question-card"
                  key={question.id}
                >
                  <div className="question-number">
                    {String(question.order_index).padStart(2, "0")}
                  </div>

                  <div className="question-main">

                    <div className="question-title-row">
                      <h3>{question.title}</h3>

                      <span
                        className={`difficulty ${question.difficulty.toLowerCase()}`}
                      >
                        {question.difficulty}
                      </span>
                    </div>

                    <div className="question-tags">
                      <span>{question.category}</span>
                      <span>{status}</span>
                    </div>

                    <div className="dsa-status-control">
                      <label>Progress:</label>

                      <select
                        value={status}
                        disabled={updatingId === question.id}
                        onChange={(e) =>
                          updateQuestionStatus(
                            question.id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Not Started">
                          Not Started
                        </option>

                        <option value="Attempted">
                          Attempted
                        </option>

                        <option value="Solved">
                          Solved
                        </option>
                      </select>
                    </div>

                    {/* YOUTUBE SOLUTION BUTTON */}
                    <YouTubeGet questionTitle={question.title} />

                  </div>

                  {/* EXISTING LEETCODE BUTTON */}
                  <a
                    className="view-solution-btn"
                    href={question.leetcode_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Solve on LeetCode →
                  </a>
                </article>
              );
            })}

            {filteredQuestions.length === 0 && (
              <div className="dsa-empty">
                <h3>No questions found</h3>
                <p>
                  Try another search or filter.
                </p>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}
