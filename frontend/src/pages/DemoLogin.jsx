import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import "../styles/Login.css";
import {
  ShieldCheck,
  Stethoscope,
  Users,
  Building,
  ArrowRight,
  AlertCircle,
  Sparkles,
  Info
} from "lucide-react";

function DemoLogin() {
  const navigate = useNavigate();
  const { demoLogin } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Read environment variable or default to active in dev mode
  const isDemoEnabled = import.meta.env.VITE_DEMO_MODE !== "false";

  const redirectUser = (user) => {
    if (!user?.role) return;
    const normRole = (user.role || "").toLowerCase();

    switch (normRole) {
      case "head_admin":
        navigate("/head-admin/dashboard", { replace: true });
        break;
      case "district_admin":
      case "admin":
        navigate("/admin-dashboard", { replace: true });
        break;
      case "parent":
      case "guide":
      case "individual":
        navigate("/dashboard", { replace: true });
        break;
      case "asha_worker":
      case "healthcare":
        navigate("/healthcare-dashboard", { replace: true });
        break;
      default:
        setError(`Unrecognized role: ${user.role}`);
        break;
    }
  };

  const handleDemoAccess = async (targetRole) => {
    try {
      setError("");
      setLoading(true);
      const res = await demoLogin(targetRole);
      if (res?.user) {
        redirectUser(res.user);
      }
    } catch (err) {
      console.error("Demo login error:", err);
      setError(err?.response?.data?.detail || "Failed to initiate demo session.");
    } finally {
      setLoading(false);
    }
  };

  if (!isDemoEnabled) {
    return (
      <div className="auth-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", padding: "2rem" }}>
        <div style={{ background: "#ffffff", padding: "2.5rem", borderRadius: "20px", border: "1px solid #e2e8f0", maxWidth: "480px", textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.05)" }}>
          <AlertCircle size={48} color="#94a3b8" style={{ marginBottom: "1rem" }} />
          <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: "0.5rem" }}>
            Demo Mode Unavailable
          </h2>
          <p style={{ color: "#64748b", fontSize: "0.95rem", lineHeight: "1.6", marginBottom: "1.5rem" }}>
            Demonstration mode is currently disabled in this environment. Please sign in via the standard login portal.
          </p>
          <Link to="/login" style={{ background: "#0284c7", color: "#ffffff", padding: "0.75rem 1.5rem", borderRadius: "10px", fontWeight: "700", textDecoration: "none", display: "inline-block" }}>
            Return to Login Portal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: "600px", margin: "2rem auto" }}>
        <div className="auth-header">
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "#f0f9ff", color: "#0369a1", padding: "0.4rem 1rem", borderRadius: "20px", fontSize: "0.82rem", fontWeight: "800", marginBottom: "1rem", border: "1px solid #bae6fd" }}>
            <Sparkles size={16} /> DEMONSTRATION & EVALUATION MODE
          </div>
          <h2>NutriMap Evaluation Access</h2>
          <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
            Select a role below to launch pre-configured demonstration profiles for evaluation and viva review.
          </p>
        </div>

        {error && (
          <div className="alert-box alert-error" style={{ marginBottom: "1rem" }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
          {/* HEALTHCARE DEMO CARD */}
          <div
            onClick={() => !loading && handleDemoAccess("healthcare")}
            style={{
              background: "#ffffff",
              border: "1.5px solid #0d9488",
              borderRadius: "14px",
              padding: "1.25rem",
              cursor: loading ? "wait" : "pointer",
              transition: "all 0.2s ease",
              boxShadow: "0 4px 12px rgba(13,148,136,0.08)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{ background: "#ccfbf1", color: "#0f766e", padding: "0.6rem", borderRadius: "10px" }}>
                  <Stethoscope size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "#0f172a", margin: 0 }}>
                    Healthcare Worker Demo
                  </h3>
                  <span style={{ fontSize: "0.78rem", color: "#0d9488", fontWeight: "700" }}>
                    ASHA / ANM Officer View
                  </span>
                </div>
              </div>
              <ArrowRight size={20} color="#0d9488" />
            </div>
            <p style={{ fontSize: "0.82rem", color: "#64748b", margin: 0, lineHeight: "1.4" }}>
              Access growth monitoring, SAM case tracking, ward intelligence, and intervention recommendations.
            </p>
          </div>

          {/* PARENT DEMO CARD */}
          <div
            onClick={() => !loading && handleDemoAccess("parent")}
            style={{
              background: "#ffffff",
              border: "1.5px solid #86198f",
              borderRadius: "14px",
              padding: "1.25rem",
              cursor: loading ? "wait" : "pointer",
              transition: "all 0.2s ease",
              boxShadow: "0 4px 12px rgba(134,25,143,0.08)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{ background: "#fdf4ff", color: "#86198f", padding: "0.6rem", borderRadius: "10px" }}>
                  <Users size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "#0f172a", margin: 0 }}>
                    Parent / Family User Demo
                  </h3>
                  <span style={{ fontSize: "0.78rem", color: "#86198f", fontWeight: "700" }}>
                    Child Health & Nutrition Portal
                  </span>
                </div>
              </div>
              <ArrowRight size={20} color="#86198f" />
            </div>
            <p style={{ fontSize: "0.82rem", color: "#64748b", margin: 0, lineHeight: "1.4" }}>
              Access personal child growth records, meal plan recommenders, and dietary advice.
            </p>
          </div>

          {/* ADMIN DEMO CARD */}
          <div
            onClick={() => !loading && handleDemoAccess("admin")}
            style={{
              background: "#ffffff",
              border: "1.5px solid #0369a1",
              borderRadius: "14px",
              padding: "1.25rem",
              cursor: loading ? "wait" : "pointer",
              transition: "all 0.2s ease",
              boxShadow: "0 4px 12px rgba(3,105,161,0.08)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{ background: "#e0f2fe", color: "#0369a1", padding: "0.6rem", borderRadius: "10px" }}>
                  <Building size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: "800", color: "#0f172a", margin: 0 }}>
                    System Administrator Demo
                  </h3>
                  <span style={{ fontSize: "0.78rem", color: "#0369a1", fontWeight: "700" }}>
                    National & District Oversight
                  </span>
                </div>
              </div>
              <ArrowRight size={20} color="#0369a1" />
            </div>
            <p style={{ fontSize: "0.82rem", color: "#64748b", margin: 0, lineHeight: "1.4" }}>
              Access district/ward master oversight, system logs, user roles, and analytics summary.
            </p>
          </div>
        </div>

        <div style={{ marginTop: "1.5rem", textAlign: "center", borderTop: "1px solid #e2e8f0", paddingTop: "1rem" }}>
          <Link to="/login" style={{ color: "#64748b", fontSize: "0.85rem", textDecoration: "none", fontWeight: "700" }}>
            ← Back to Public Login Portal
          </Link>
        </div>
      </div>
    </div>
  );
}

export default DemoLogin;
