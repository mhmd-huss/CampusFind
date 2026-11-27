import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { apiFetch } from "../services/api.js";

function Register() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setMessage("Please fill in all fields.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setMessage("");
    setSubmitting(true);

    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
      }),
      });

      navigate("/login", { state: { registered: true } });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Left Section */}
        <div className="auth-intro">
          <Link to="/" className="auth-brand">
            <div className="auth-brand-icon">C</div>
            <span>CampusFind</span>
          </Link>

          <div className="auth-intro-content">
            <span className="auth-eyebrow">JOIN CAMPUSFIND</span>

            <h1>
              Lost something?
              <br />
              Found something?
              <br />
              <span>Start here.</span>
            </h1>

            <p>
              Create an account to report items, track claims, and get notified
              about possible matches.
            </p>

            <div className="auth-feature">
              <div className="auth-feature-icon">
                <Sparkles size={22} />
              </div>

              <div>
                <strong>Automatic matching</strong>
                <span>
                  Lost reports are compared with found reports to suggest likely
                  matches.
                </span>
              </div>
            </div>
          </div>

          <div className="auth-footer">
            CampusFind · Bringing lost belongings home.
          </div>
        </div>

        {/* Right Section */}
        <div className="auth-form-section">
          <div className="auth-form-wrapper">
            <div className="auth-mobile-brand">
              <div className="auth-brand-icon">C</div>
              <span>CampusFind</span>
            </div>

            <span className="auth-eyebrow">NEW ACCOUNT</span>

            <h2>Create your account</h2>

            <p className="auth-subtitle">Enter your details to get started.</p>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-row">
                <div className="auth-field">
                  <label htmlFor="register-first-name">First name</label>

                  <div className="auth-input-wrapper">
                    <User size={18} />

                    <input
                      id="register-first-name"
                      type="text"
                      placeholder="First name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="register-last-name">Last name</label>

                  <div className="auth-input-wrapper">
                    <User size={18} />

                    <input
                      id="register-last-name"
                      type="text"
                      placeholder="Last name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="register-email">University email</label>

                <div className="auth-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="register-email"
                    type="email"
                    placeholder="you@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="register-password">Password</label>

                <div className="auth-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="register-confirm-password">
                  Confirm password
                </label>

                <div className="auth-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="register-confirm-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              {message && <div className="auth-message">{message}</div>}

              <button
                type="submit"
                className="auth-submit"
                disabled={submitting}
              >
                {submitting ? "Creating account..." : "Create account"}
                <ArrowRight size={18} />
              </button>
            </form>

            <p className="auth-switch">
              Already have an account?
              <Link to="/login"> Sign in</Link>
            </p>

            <div className="auth-security-note">
              <ShieldCheck size={16} />
              <span>Your account information is kept secure.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
