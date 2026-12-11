
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

import {
  Code2,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  Braces,
  Terminal,
} from "lucide-react";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5003/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.token || !data.user) {
        throw new Error("Invalid login response from server.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/dashboard", { replace: true });

    } catch (err) {
      console.error("Student login error:", err);
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-left">
        <div className="login-logo">
          <div className="logo-icon">
            <Code2 size={25} />
          </div>
          <h2>LeetSolve<span>AI</span></h2>
        </div>

        <div className="login-hero">
          <div className="hero-badge">
            <span className="online-dot"></span>
            STUDENT PORTAL
          </div>

          <h1>
            Learn Better.
            <br />
            <span>Code Smarter.</span>
            <br />
            Achieve More.
          </h1>

          <p>
            Practice coding, improve your problem-solving
            skills and track your learning progress with LeetSolveAI.
          </p>

          <div className="coding-visual">
            <div className="visual-top">
              <div className="window-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span>student.js</span>
              <Terminal size={17} />
            </div>

            <div className="code-content">
              <p><span>01</span> <span className="code-purple">function</span> <span className="code-blue">solveProblem</span>() {"{"}</p>
              <p><span>02</span> &nbsp; <span className="code-purple">const</span> goal = <span className="code-green">"Success"</span>;</p>
              <p><span>03</span> &nbsp; <span className="code-purple">return</span> <span className="code-green">"Keep Learning"</span>;</p>
              <p><span>04</span> {"}"}</p>
              <p><span>05</span></p>
              <p><span>06</span> <span className="code-blue">solveProblem</span>(); <span className="cursor">|</span></p>
            </div>
          </div>

          <div className="hero-bottom">
            <div>
              <Braces size={19} />
              <span>Practice Coding</span>
            </div>
            <div>
              <ShieldCheck size={19} />
              <span>Track Progress</span>
            </div>
          </div>
        </div>

        <div className="login-left-footer">
          © 2026 LeetSolveAI. All rights reserved.
        </div>
      </section>

      <section className="login-right">
        <div className="login-card">
          <div className="mobile-logo">
            <Code2 size={25} />
            <h2>LeetSolve<span>AI</span></h2>
          </div>

          <div className="card-heading">
            <span className="welcome-tag">STUDENT PORTAL</span>
            <h2>Welcome Back!</h2>
            <p>Login to continue your learning journey.</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="login-input">
              <label>Email Address</label>
              <div className="input-wrapper">
                <Mail size={19} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="login-input">
              <label>Password</label>
              <div className="input-wrapper">
                <Lock size={19} />
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <p style={{ color: "#ff6b6b", fontSize: "14px", marginTop: "10px" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="signup-link">
            Don't have an account?
            <Link to="/signup"> Sign Up</Link>
          </div>

          <div className="secure-text">
            <ShieldCheck size={16} />
            Your account is protected and secure
          </div>

          <div className="signup-link">
            Admin?
            <Link to="/admin-login"> Admin Login</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Login;
