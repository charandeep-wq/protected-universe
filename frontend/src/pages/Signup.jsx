import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import { GoogleLogin, useGoogleLogin } from "@react-oauth/google";
import useAuth from "../hooks/useAuth";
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
  Building,
  Users,
  Check,
  MapPin,
  Compass
} from "lucide-react";

function Signup() {
  const navigate = useNavigate();
  const { googleLogin } = useAuth();

  const [selectedRole, setSelectedRole] = useState("healthcare");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
    state: "",
    district: "",
    ward: "",
  });

  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: "Empty", class: "" };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 10) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 2) return { score: 33, label: "Weak", class: "weak" };
    if (score <= 4) return { score: 66, label: "Medium", class: "medium" };
    return { score: 100, label: "Strong", class: "strong" };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  const redirectUser = (userRole) => {
    if (userRole === "admin") {
      navigate("/admin-dashboard", { replace: true });
    } else if (userRole === "parent") {
      navigate("/dashboard", { replace: true });
    } else {
      navigate("/healthcare-dashboard", { replace: true });
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirm_password) {
      setError("Password and confirmation password do not match.");
      return;
    }

    if (selectedRole === "healthcare") {
      if (!formData.state.trim()) {
        setError("Please provide your operating State.");
        return;
      }
      if (!formData.district.trim()) {
        setError("Please provide your operating District.");
        return;
      }
      if (!formData.ward.trim()) {
        setError("Please provide your Ward / Health Sub-Center number.");
        return;
      }
    }

    try {
      setSubmitting(true);
      const response = await fetch("http://127.0.0.1:9099/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: formData.full_name,
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone,
          password: formData.password,
          role: selectedRole,
          state: selectedRole === "healthcare" ? formData.state : null,
          district: selectedRole === "healthcare" ? formData.district : null,
          ward: selectedRole === "healthcare" ? formData.ward : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Account creation failed.");
      }

      localStorage.setItem("malnutrition_token", data.access_token);
      localStorage.setItem("malnutrition_user", JSON.stringify(data.user));

      setSuccess("Account successfully created! Redirecting to dashboard...");
      setTimeout(() => {
        redirectUser(data.user.role);
      }, 800);
    } catch (err) {
      setError(err.message || "An error occurred during account creation.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuthToken = async (googleToken) => {
    setError("");
    setSuccess("");

    try {
      if (!googleToken) {
        throw new Error("Google did not return a valid authentication token.");
      }

      const data = await googleLogin(googleToken, selectedRole);

      if (!data?.success || !data?.user) {
        throw new Error(data?.message || "Google registration failed.");
      }

      setSuccess(`Authenticated as ${data.user.email || "user"}. Redirecting...`);
      setTimeout(() => {
        redirectUser(data.user.role);
      }, 800);
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || "Google registration failed.");
    }
  };

  const registerWithGoogle = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      handleGoogleAuthToken(tokenResponse.access_token);
    },
    onError: () => {
      setError("Google registration was cancelled or failed to load.");
    },
  });

  const handleGoogleSuccess = (credentialResponse) => {
    if (credentialResponse?.credential) {
      handleGoogleAuthToken(credentialResponse.credential);
    }
  };

  const handleGoogleError = () => {
    setError("Google registration was cancelled or failed to load.");
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-container signup-container-lg">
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
              <span>Join Healthcare Network</span>
            </div>
          </div>

          <div className="branding-body">
            <h1>
              Empowering Health Workers. <br />
              <span className="text-gradient">Saving Young Lives.</span>
            </h1>

            <p className="branding-desc">
              Create an account to access WHO standard growth tracking, AI-powered diagnostic risk predictions, and GIS spatial mapping.
            </p>

            <div className="branding-features">
              <div className="b-feature-card">
                <div className="b-feature-icon bg-emerald">
                  <Brain size={22} />
                </div>
                <div>
                  <h3>AI Diagnostics & Risk Scores</h3>
                  <p>Identify stunting, wasting, and underweight risks early.</p>
                </div>
              </div>

              <div className="b-feature-card">
                <div className="b-feature-icon bg-teal">
                  <MapPinned size={22} />
                </div>
                <div>
                  <h3>GIS Geographical Mapping</h3>
                  <p>Visualize regional malnutrition hotspots in real-time.</p>
                </div>
              </div>

              <div className="b-feature-card">
                <div className="b-feature-icon bg-amber">
                  <Salad size={22} />
                </div>
                <div>
                  <h3>Targeted Nutrition Plans</h3>
                  <p>Custom dietary recommendations & therapeutic dosages.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="branding-footer">
            <div className="security-badge">
              <CheckCircle2 size={16} className="text-emerald" />
              <span>HIPAA Compliant & Secure Encryption</span>
            </div>
          </div>
        </div>

        {/* ==========================================
            RIGHT SIGNUP FORM PANEL
        ========================================== */}
        <div className="login-form-panel">
          <div className="login-card-box">
            <div className="card-header">
              <h2>Create Your Account</h2>
              <p>Register as a Healthcare Worker, Admin, or Family Guardian.</p>
            </div>

            {/* ======================================
                ROLE SELECTOR CARDS
            ====================================== */}
            <div className="role-selection-group">
              <label className="section-label">Select Account Role</label>
              <div className="role-cards-grid">
                <button
                  type="button"
                  className={`role-card ${selectedRole === "healthcare" ? "active" : ""}`}
                  onClick={() => {
                    setSelectedRole("healthcare");
                    setError("");
                  }}
                >
                  <div className="role-icon-wrapper">
                    <Stethoscope size={20} />
                  </div>
                  <div className="role-info">
                    <strong>Healthcare Worker</strong>
                    <small>Clinical screening & GIS</small>
                  </div>
                  {selectedRole === "healthcare" && <Check className="role-check" size={16} />}
                </button>

                <button
                  type="button"
                  className={`role-card ${selectedRole === "admin" ? "active" : ""}`}
                  onClick={() => {
                    setSelectedRole("admin");
                    setError("");
                  }}
                >
                  <div className="role-icon-wrapper">
                    <Building size={20} />
                  </div>
                  <div className="role-info">
                    <strong>Administrator</strong>
                    <small>System supervision</small>
                  </div>
                  {selectedRole === "admin" && <Check className="role-check" size={16} />}
                </button>

                <button
                  type="button"
                  className={`role-card ${selectedRole === "parent" ? "active" : ""}`}
                  onClick={() => {
                    setSelectedRole("parent");
                    setError("");
                  }}
                >
                  <div className="role-icon-wrapper">
                    <Users size={20} />
                  </div>
                  <div className="role-info">
                    <strong>Parent / Individual</strong>
                    <small>Child growth records</small>
                  </div>
                  {selectedRole === "parent" && <Check className="role-check" size={16} />}
                </button>
              </div>
            </div>

            {/* ======================================
                SIGNUP FORM
            ====================================== */}
            <form onSubmit={handleSignup} className="auth-form">
              <div className="form-grid-two">
                <div className="form-field">
                  <label htmlFor="name-input">Full Name</label>
                  <div className="input-with-icon">
                    <User size={18} className="field-icon" />
                    <input
                      id="name-input"
                      type="text"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      placeholder="e.g. Dr. Ananya Sharma"
                      required
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="signup-email">Gmail / Email Address</label>
                  <div className="input-with-icon">
                    <Mail size={18} className="field-icon" />
                    <input
                      id="signup-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. user@gmail.com"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="signup-phone">Mobile Phone Number</label>
                <div className="input-with-icon">
                  <Phone size={18} className="field-icon" />
                  <input
                    id="signup-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    required
                  />
                </div>
              </div>

              {/* HEALTHCARE LOCATION FIELDS */}
              {selectedRole === "healthcare" && (
                <div className="location-fields-box">
                  <div className="box-title">
                    <MapPin size={16} />
                    <span>Healthcare Assignment Location</span>
                  </div>
                  <div className="form-grid-three">
                    <div className="form-field">
                      <label htmlFor="state-input">State</label>
                      <input
                        id="state-input"
                        type="text"
                        value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        placeholder="e.g. Maharashtra"
                        required={selectedRole === "healthcare"}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="district-input">District</label>
                      <input
                        id="district-input"
                        type="text"
                        value={formData.district}
                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                        placeholder="e.g. Pune"
                        required={selectedRole === "healthcare"}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="ward-input">Ward / Center</label>
                      <input
                        id="ward-input"
                        type="text"
                        value={formData.ward}
                        onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                        placeholder="e.g. Ward 12"
                        required={selectedRole === "healthcare"}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* PASSWORD FIELDS */}
              <div className="form-grid-two">
                <div className="form-field">
                  <label htmlFor="signup-password">Password</label>
                  <div className="input-with-icon">
                    <Lock size={18} className="field-icon" />
                    <input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Min 6 characters"
                      required
                    />
                    <button
                      type="button"
                      className="toggle-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  {/* STRENGTH METER */}
                  {formData.password && (
                    <div className="strength-meter-bar">
                      <div className="meter-track">
                        <div
                          className={`meter-fill ${passwordStrength.class}`}
                          style={{ width: `${passwordStrength.score}%` }}
                        />
                      </div>
                      <span className={`strength-label ${passwordStrength.class}`}>
                        {passwordStrength.label} Password
                      </span>
                    </div>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="confirm-password">Confirm Password</label>
                  <div className="input-with-icon">
                    <Lock size={18} className="field-icon" />
                    <input
                      id="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      value={formData.confirm_password}
                      onChange={(e) =>
                        setFormData({ ...formData, confirm_password: e.target.value })
                      }
                      placeholder="Re-enter password"
                      required
                    />
                    <button
                      type="button"
                      className="toggle-eye-btn"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* ERROR ALERT */}
              {error && (
                <div className="alert-box alert-error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              {/* SUCCESS ALERT */}
              {success && (
                <div className="alert-box alert-success">
                  <CheckCircle2 size={18} />
                  <span>{success}</span>
                </div>
              )}

              <button
                type="submit"
                className="submit-btn glow-effect"
                disabled={submitting}
              >
                <span>{submitting ? "Creating Account..." : "Create NutriMap Account"}</span>
                <ArrowRight size={18} />
              </button>
            </form>

            {/* ======================================
                GOOGLE SIGN IN DIVIDER & BUTTON
            ====================================== */}
            <div className="divider-line">
              <span>OR REGISTER WITH GOOGLE</span>
            </div>

            <div className="google-signin-wrapper">
              <button
                type="button"
                className="custom-google-btn"
                onClick={() => registerWithGoogle()}
                disabled={submitting}
              >
                <svg className="google-icon-svg" viewBox="0 0 24 24" width="20" height="20">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>{submitting ? "Connecting to Google..." : "Register with Google"}</span>
              </button>
            </div>

            <div className="card-footer-note">
              <span>Already have an account? </span>
              <button
                type="button"
                className="inline-signup-btn"
                onClick={() => navigate("/login")}
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;