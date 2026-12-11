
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

function AdminLogin() {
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
        "http://localhost:5003/api/admin/login",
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
        throw new Error(data.message || "Admin login failed.");
      }

      if (!data.token || !data.admin) {
        throw new Error("Invalid admin login response.");
      }

      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("admin", JSON.stringify(data.admin));

      navigate("/admin-dashboard", { replace: true });

    } catch (err) {
      console.error("Admin login error:", err);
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
            ADMIN CONTROL PANEL
          </div>

          <h1>
            Manage Better.
            <br />
            <span>Lead Smarter.</span>
            <br />
            Achieve More.
          </h1>

          <p>
            Access the LeetSolveAI administration panel
            to manage users, complaints and platform activities.
          </p>

          <div className="coding-visual">
            <div className="visual-top">
              <div className="window-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span>admin.js</span>
              <Terminal size={17} />
            </div>

            <div className="code-content">
              <p><span>01</span> <span className="code-purple">function</span> <span className="code-blue">adminAccess</span>() {"{"}</p>
              <p><span>02</span> &nbsp; <span className="code-purple">const</span> role = <span className="code-green">"Admin"</span>;</p>
              <p><span>03</span> &nbsp; <span className="code-purple">return</span> <span className="code-green">"Authorized"</span>;</p>
              <p><span>04</span> {"}"}</p>
              <p><span>05</span></p>
              <p><span>06</span> <span className="code-blue">adminAccess</span>(); <span className="cursor">|</span></p>
            </div>
          </div>

          <div className="hero-bottom">
            <div>
              <Braces size={19} />
              <span>Manage Users</span>
            </div>
            <div>
              <ShieldCheck size={19} />
              <span>Secure Access</span>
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
            <span className="welcome-tag">ADMIN PORTAL</span>
            <h2>Admin Login</h2>
            <p>Login to access your administration dashboard.</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="login-input">
              <label>Admin Email Address</label>
              <div className="input-wrapper">
                <Mail size={19} />
                <input
                  type="email"
                  placeholder="Enter admin email"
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
                  placeholder="Enter admin password"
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
              {loading ? "Logging in..." : "Login as Admin"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="signup-link">
            Not an admin?
            <Link to="/login"> User Login</Link>
          </div>

          <div className="secure-text">
            <ShieldCheck size={16} />
            Your admin account is protected and secure
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminLogin;
