import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

function ProtectedRoute({ children, allowedRole }) {
  const {
    user,
    isAuthenticated,
    loading,
  } = useAuth();

  console.log("AUTH CHECK:", {
    user,
    isAuthenticated,
    allowedRole,
    loading,
  });

  // --------------------------------------------------
  // 1. Wait until authentication is restored
  // --------------------------------------------------
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8fafc",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              border: "4px solid #e2e8f0",
              borderTop: "4px solid #2563eb",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 16px",
            }}
          />

          <p
            style={{
              margin: 0,
              color: "#475569",
              fontSize: "14px",
            }}
          >
            Checking authentication...
          </p>
        </div>

        <style>
          {`
            @keyframes spin {
              from {
                transform: rotate(0deg);
              }
              to {
                transform: rotate(360deg);
              }
            }
          `}
        </style>
      </div>
    );
  }

  // --------------------------------------------------
  // 2. User is not authenticated
  // --------------------------------------------------
  if (!isAuthenticated || !user) {
    console.log("AUTH FAILED → Redirecting to login");

    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  // --------------------------------------------------
  // 3. Check required role
  // --------------------------------------------------
  if (allowedRole && user.role !== allowedRole) {
    console.log(
      `ROLE MISMATCH → Required: ${allowedRole}, Actual: ${user.role}`
    );

    // Admin
    if (user.role === "admin") {
      return (
        <Navigate
          to="/admin-dashboard"
          replace
        />
      );
    }

    // Healthcare worker
    if (user.role === "healthcare") {
      return (
        <Navigate
          to="/healthcare-dashboard"
          replace
        />
      );
    }

    // Parent
    if (user.role === "parent") {
      return (
        <Navigate
          to="/parent-dashboard"
          replace
        />
      );
    }

    // Unknown role
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  // --------------------------------------------------
  // 4. Authentication + role are valid
  // --------------------------------------------------
  console.log("AUTH SUCCESS → Access granted");

  return children;
}

export default ProtectedRoute;