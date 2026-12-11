
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  Code2,
  User,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";

import "./Signup.css";

function Signup() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5003/api/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            fullName: formData.fullName.trim(),
            email: formData.email.trim(),
            password: formData.password,
            confirmPassword: formData.confirmPassword
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Signup failed.");
      }

      setSuccess("Account created successfully!");

      navigate("/login", {
        state: {
          signupMessage: data.message
        }
      });

    } catch (err) {
      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">

      {/* Left Section */}
      <section className="signup-left">

        <div className="signup-logo">
          <div className="signup-logo-icon">
            <Code2 size={25} />
          </div>
          <h2>LeetSolve<span>AI</span></h2>
        </div>

        <div className="signup-hero">

          <span className="signup-hero-tag">
            START YOUR JOURNEY
          </span>

          <h1>
            Think Better.
            <br />
            <span>Code Smarter.</span>
            <br />
            Achieve More.
          </h1>

          <p>
            Create your account and take the next step
            towards mastering Data Structures and
            Algorithms.
          </p>

          <div className="signup-benefits">

            <div>
              <CheckCircle2 size={19} />
              <span>Improve problem-solving skills</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Practice coding challenges</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Prepare for technical interviews</span>
            </div>

          </div>

        </div>

        <div className="signup-left-footer">
          © 2026 LeetSolveAI. All rights reserved.
        </div>

      </section>

      {/* Right Section */}
      <section className="signup-right">

        <div className="signup-card">

          <div className="signup-mobile-logo">
            <Code2 size={25} />
            <h2>LeetSolve<span>AI</span></h2>
          </div>

          <div className="signup-heading">
            <span>GET STARTED</span>
            <h2>Create Account</h2>
            <p>Join LeetSolveAI and start your coding journey.</p>
          </div>

          <form onSubmit={handleSignup}>

            {/* Full Name */}
            <div className="signup-input-group">
              <label>Full Name</label>

              <div className="signup-input-box">
                <User size={18} />

                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="signup-input-group">
              <label>Email Address</label>

              <div className="signup-input-box">
                <Mail size={18} />

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="signup-input-group">
              <label>Password</label>

              <div className="signup-input-box">
                <Lock size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="signup-input-group">
              <label>Confirm Password</label>

              <div className="signup-input-box">
                <Lock size={18} />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={8}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Terms */}
            <div className="signup-terms">
              <input type="checkbox" id="terms" required />

              <label htmlFor="terms">
                I agree to the <a href="#terms">Terms & Conditions</a>
                {" "}and <a href="#privacy">Privacy Policy</a>.
              </label>
            </div>

            {/* Error Message */}
            {error && (
              <p style={{ color: "#ff6b6b", fontSize: "14px", marginTop: "10px" }}>
                {error}
              </p>
            )}

            {/* Success Message */}
            {success && (
              <p style={{ color: "#4ade80", fontSize: "14px", marginTop: "10px" }}>
                {success}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="signup-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="signup-login-link">
            Already have an account?
            <Link to="/login"> Login</Link>
          </div>

          <div className="signup-secure">
            <ShieldCheck size={16} />
            Your information is safe and secure
          </div>

        </div>

      </section>

    </div>
  );
}

export default Signup;
