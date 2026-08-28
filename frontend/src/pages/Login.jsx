import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import "../styles/Login.css";
import { GoogleLogin, useGoogleLogin } from "@react-oauth/google";
import {
  ShieldCheck,
  Brain,
  Salad,
  MapPinned,
  Stethoscope,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Users,
  Check,
  Building,
  Key
} from "lucide-react";

function Login() {
  const navigate = useNavigate();
  const { login, googleLogin } = useAuth();

  // State management
  const [role, setRole] = useState("parent");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Validation functions
  const validateEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  const validatePhone = (val) => /^[6-9]\d{9}$/.test(val.trim());

  const redirectUser = (user) => {
    if (!user?.role) {
      setError("User role information is missing.");
      return;
    }

    const normRole = (user.role || "").toLowerCase();

    switch (normRole) {
      case "head_admin":
        navigate("/head-admin/dashboard", { replace: true });
        break;
      case "district_admin":
        navigate("/admin-dashboard", { replace: true });
        break;
      case "parent":
      case "guide":
        navigate("/dashboard", { replace: true });
        break;
      case "asha_worker":
        navigate("/healthcare-dashboard", { replace: true });
        break;
      default:
        setError(`Unrecognized or invalid role: ${user.role}. Contact support.`);
        localStorage.removeItem("malnutrition_token");
        localStorage.removeItem("malnutrition_user");
        break;
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    try {
      setSubmitting(true);
      const data = await login(email.trim().toLowerCase(), password);

      if (!data?.user) {
        throw new Error("Invalid response received from server.");
      }

      setSuccess("Authentication successful. Redirecting to dashboard...");
      setTimeout(() => {
        redirectUser(data.user);
      }, 600);
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Invalid email or password combination."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemoLogin = async (demoRole) => {
    setRole(demoRole);
    const demoEmail = `${demoRole}@nutrimap.org`;
    const demoPassword = "demo123456";
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");
    const roleTitle =
      demoRole === "admin"
        ? "Administrator"
        : demoRole === "parent"
        ? "Parent / Normal User"
        : "Healthcare Worker";
    setSuccess(`Signing in as Demo ${roleTitle}...`);

    try {
      setSubmitting(true);
      const data = await login(demoEmail, demoPassword);
      if (data?.user) {
        redirectUser(data.user);
      }
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Demo login failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuthToken = async (googleToken) => {
    setError("");
    setSuccess("");
    setGoogleLoading(true);

    try {
      if (!googleToken) {
        throw new Error("Google authentication did not return a valid token.");
      }

      const data = await googleLogin(googleToken, role);

      if (!data?.success || !data?.user) {
        throw new Error(data?.message || "Google authentication failed.");
      }

      setSuccess(`Signed in with Google as ${data.user.email || "user"}. Redirecting...`);
      setTimeout(() => {
        redirectUser(data.user);
      }, 600);
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Google sign-in could not be completed."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const loginWithGoogle = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      handleGoogleAuthToken(tokenResponse.access_token);
    },
    onError: (error) => {
      console.warn("Google OAuth popup error / origin mismatch:", error);
      setError("Google authentication popup closed or failed.");
    },
  });

  const triggerGoogleLogin = () => {
    try {
      loginWithGoogle();
    } catch (err) {
      console.warn("Google popup launch error:", err);
      setError("Failed to launch Google Sign-In.");
    }
  };

  const handleGoogleSuccess = (credentialResponse) => {
    if (credentialResponse?.credential) {
      handleGoogleAuthToken(credentialResponse.credential);
    }
  };

  const handleGoogleError = () => {
    console.warn("Google Sign-In component error or cancelled");
    setError("Google Sign-In was cancelled or failed.");
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-container">
        {/* ==========================================
            LEFT BRANDING & FEATURE SIDE PANEL
        ========================================== */}
        <div className="login-branding-panel">
          <div className="branding-header">
            <button className="brand-logo-btn" onClick={() => navigate("/")}>
              <div className="brand-icon-box">
                <ShieldCheck size={26} />
              </div>
              <div className="brand-title">
                <strong>NutriMap</strong>
                <span>Healthcare AI Intelligence</span>
              </div>
            </button>

            <div className="platform-tag-badge">
              <Sparkles size={14} />
              <span>WHO Growth Standard Compliant</span>
            </div>
          </div>

          <div className="branding-body">
            <h1>
              Smarter Diagnostics for <br />
              <span className="text-gradient">Healthier Communities.</span>
            </h1>

            <p className="branding-desc">
              Access AI-driven malnutrition predictions, GIS risk mapping, and personalized intervention plans in one secure platform.
            </p>

            <div className="branding-features">
              <div className="b-feature-card">
                <div className="b-feature-icon bg-emerald">
                  <Brain size={22} />
                </div>
                <div>
                  <h3>AI Risk Prediction Engine</h3>
                  <p>Instant WHO z-score scoring & early malnutrition warning alerts.</p>
                </div>
              </div>

              <div className="b-feature-card">
                <div className="b-feature-icon bg-teal">
                  <MapPinned size={22} />
                </div>
                <div>
                  <h3>GIS Spatial Risk Mapping</h3>
                  <p>Visualize regional malnutrition hotspots and coordinate field aid.</p>
                </div>
              </div>

              <div className="b-feature-card">
                <div className="b-feature-icon bg-amber">
                  <Salad size={22} />
                </div>
                <div>
                  <h3>Personalized Diet Plans</h3>
                  <p>Tailored dietary recommendations and clinical supplement guidance.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="branding-footer">
            <div className="security-badge">
              <CheckCircle2 size={16} className="text-emerald" />
              <span>HIPAA & Encrypted Data Security</span>
            </div>
          </div>
        </div>

        {/* ==========================================
            RIGHT LOGIN FORM CARD
        ========================================== */}
        <div className="login-form-panel">
          <div className="login-card-box">
            <div className="card-header">
              <h2>Welcome Back</h2>
              <p>Select your account role and sign in to access your portal.</p>
            </div>

            {/* ======================================
                ROLE SELECTOR CARDS
            ====================================== */}
            <div className="role-selection-group">
              <label className="section-label">Select Portal Role</label>
              <div className="role-cards-grid" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                <button
                  type="button"
                  className={`role-card ${role === "head_admin" ? "active" : ""}`}
                  onClick={() => { setRole("head_admin"); setError(""); }}
                  style={{ flex: '1 1 calc(33% - 0.8rem)' }}
                >
                  <div className="role-icon-wrapper"><ShieldCheck size={20} /></div>
                  <div className="role-info">
                    <strong>Head Admin</strong>
                    <small>System control</small>
                  </div>
                  {role === "head_admin" && <Check className="role-check" size={16} />}
                </button>

                <button
                  type="button"
                  className={`role-card ${role === "district_admin" ? "active" : ""}`}
                  onClick={() => { setRole("district_admin"); setError(""); }}
                  style={{ flex: '1 1 calc(33% - 0.8rem)' }}
                >
                  <div className="role-icon-wrapper"><Building size={20} /></div>
                  <div className="role-info">
                    <strong>District Admin</strong>
                    <small>District operations</small>
                  </div>
                  {role === "district_admin" && <Check className="role-check" size={16} />}
                </button>

                <button
                  type="button"
                  className={`role-card ${role === "asha_worker" ? "active" : ""}`}
                  onClick={() => { setRole("asha_worker"); setError(""); }}
                  style={{ flex: '1 1 calc(33% - 0.8rem)' }}
                >
                  <div className="role-icon-wrapper"><Stethoscope size={20} /></div>
                  <div className="role-info">
                    <strong>ASHA Worker</strong>
                    <small>Field diagnostics</small>
                  </div>
                  {role === "asha_worker" && <Check className="role-check" size={16} />}
                </button>

                <button
                  type="button"
                  className={`role-card ${role === "parent" ? "active" : ""}`}
                  onClick={() => { setRole("parent"); setError(""); }}
                  style={{ flex: '1 1 calc(50% - 0.4rem)' }}
                >
                  <div className="role-icon-wrapper"><Users size={20} /></div>
                  <div className="role-info">
                    <strong>Parent / Guardian</strong>
                    <small>Growth tracking</small>
                  </div>
                  {role === "parent" && <Check className="role-check" size={16} />}
                </button>

                <button
                  type="button"
                  className={`role-card ${role === "guide" ? "active" : ""}`}
                  onClick={() => { setRole("guide"); setError(""); }}
                  style={{ flex: '1 1 calc(50% - 0.4rem)' }}
                >
                  <div className="role-icon-wrapper"><MapPinned size={20} /></div>
                  <div className="role-info">
                    <strong>Community Guide</strong>
                    <small>Support tracking</small>
                  </div>
                  {role === "guide" && <Check className="role-check" size={16} />}
                </button>
              </div>
            </div>

            {/* ERROR ALERT */}
            {error && (
              <div className="alert-box alert-error" style={{ marginTop: '20px' }}>
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {/* SUCCESS ALERT */}
            {success && (
              <div className="alert-box alert-success" style={{ marginTop: '20px' }}>
                <CheckCircle2 size={18} />
                <span>{success}</span>
              </div>
            )}

            {/* ======================================
                LOGIN FORM (ALL ROLES)
            ====================================== */}
              <form onSubmit={handleLogin} className="auth-form" style={{ marginTop: '20px' }}>
                <div className="form-field">
                  <label htmlFor="email-input">Email Address</label>
                  <div className="input-with-icon">
                    <Mail size={18} className="field-icon" />
                    <input
                      id="email-input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={['parent', 'guide'].includes(role) ? "e.g. user@example.com" : "e.g. staff@nutrimap.org"}
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <div className="field-label-row">
                    <label htmlFor="password-input">Password</label>
                    <button
                      type="button"
                      className="forgot-link"
                      onClick={() => navigate("/forgot-password")}
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="input-with-icon">
                    <Lock size={18} className="field-icon" />
                    <input
                      id="password-input"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your account password"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="toggle-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="form-options-row">
                  <label className="remember-checkbox">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Keep me signed in</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="submit-btn glow-effect"
                  disabled={submitting}
                >
                  <span>{submitting ? "Signing in..." : "Sign In to Portal"}</span>
                  <ArrowRight size={18} />
                </button>
              </form>

            {/* ======================================
                CONDITIONAL GOOGLE LOGIN (PARENT/GUIDE)
            ====================================== */}
            {['parent', 'guide'].includes(role) && (
              <div className="google-signin-wrapper" style={{ marginTop: '20px' }}>
                <div className="divider-line" style={{ marginBottom: '20px' }}>
                  <span>OR SIGN IN WITH</span>
                </div>
                <button
                  type="button"
                  className="custom-google-btn"
                  onClick={() => triggerGoogleLogin()}
                  disabled={googleLoading || submitting}
                >
                  <svg className="google-icon-svg" viewBox="0 0 24 24" width="20" height="20">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>{googleLoading ? "Signing in with Google..." : "Continue with Google"}</span>
                </button>
              </div>
            )}

            <div className="card-footer-note">
              <span>Don't have an account? </span>
              <button
                type="button"
                className="inline-signup-btn"
                onClick={() => navigate("/signup")}
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;