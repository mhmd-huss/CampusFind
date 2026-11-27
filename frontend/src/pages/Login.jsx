import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(
    location.state?.registered ? "Account created. You can sign in now." : "",
  );

  async function handleSubmit(e) {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setMessage("Please enter your email and password.");
      return;
    }

    setMessage("");
    setSubmitting(true);

    try {
      const user = await login(email.trim(), password);
      navigate(user.role === "Administrator" ? "/admin" : "/dashboard");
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
            <span className="auth-eyebrow">WELCOME BACK</span>

            <h1>
              Your campus.
              <br />
              Your community.
              <br />
              <span>One place to find it.</span>
            </h1>

            <p>
              Sign in to continue helping your campus community reconnect with
              lost belongings.
            </p>

            <div className="auth-feature">
              <div className="auth-feature-icon">
                <ShieldCheck size={22} />
              </div>

              <div>
                <strong>A safer campus community</strong>
                <span>
                  A central place for lost and found reports and claims.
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

            <span className="auth-eyebrow">YOUR ACCOUNT</span>

            <h2>Welcome back</h2>

            <p className="auth-subtitle">
              Enter your details to access your account.
            </p>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-field">
                <label htmlFor="login-email">University email</label>

                <div className="auth-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="login-email"
                    type="email"
                    placeholder="you@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="login-password">Password</label>
                  <a href="#" onClick={(e) => e.preventDefault()}>
                    Forgot password?
                  </a>
                </div>

                <div className="auth-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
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

              {message && <div className="auth-message">{message}</div>}

              <button
                type="submit"
                className="auth-submit"
                disabled={submitting}
              >
                {submitting ? "Signing in..." : "Sign in"}
                <ArrowRight size={18} />
              </button>
            </form>

            <div className="auth-divider">
              <span>NEW TO CAMPUSFIND?</span>
            </div>

            <p className="auth-switch">
              Don't have an account?
              <Link to="/register"> Create one</Link>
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

export default Login;
