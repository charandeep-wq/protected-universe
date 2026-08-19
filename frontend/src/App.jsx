import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import LandingPage from "./pages/LandingPage";

import HealthcareDashboard from "./pages/HealthcareDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import FamilyDashboard from "./pages/FamilyDashboard";

import PredictionHistory from "./pages/PredictionHistory";
import ChildRegistration from "./pages/ChildRegistration";
import RiskPrediction from "./pages/RiskPrediction";
import HealthReport from "./pages/HealthReport";
import NutritionPlanner from "./pages/NutritionPlanner";
import RiskMapping from "./pages/RiskMapping";
import GrowthMonitoring from "./pages/GrowthMonitoring";
import NotificationsPage from "./pages/NotificationsPage";

import ProtectedRoute from "./components/ProtectedRoute";





function App() {
  return (
    <Routes>

      {/* ================================
          PUBLIC ROUTES
          ================================ */}

      <Route
        path="/"
        element={<LandingPage />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/signup"
        element={<Signup />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />


      {/* ================================
          HEALTHCARE WORKER
          ================================ */}

      <Route
        path="/healthcare-dashboard"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <HealthcareDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/child-registration"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <ChildRegistration />
          </ProtectedRoute>
        }
      />

      <Route
        path="/risk-prediction"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <RiskPrediction />
          </ProtectedRoute>
        }
      />

      <Route
        path="/prediction-history"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <PredictionHistory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/health-report"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <HealthReport />
          </ProtectedRoute>
        }
      />

      <Route
        path="/nutrition-planner"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <NutritionPlanner />
          </ProtectedRoute>
        }
      />

      <Route
        path="/nutrition"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <NutritionPlanner />
          </ProtectedRoute>
        }
      />

      <Route
        path="/risk-map"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <RiskMapping />
          </ProtectedRoute>
        }
      />

      <Route
        path="/gis-map"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <RiskMapping />
          </ProtectedRoute>
        }
      />

      <Route
        path="/growth-monitoring"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <GrowthMonitoring />
          </ProtectedRoute>
        }
      />

      <Route
        path="/notifications"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <NotificationsPage />
          </ProtectedRoute>
        }
      />





      {/* ================================
          ADMIN
          ================================ */}

      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />


      {/* ================================
          PARENT / INDIVIDUAL
          ================================ */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRole="parent">
            <FamilyDashboard />
          </ProtectedRoute>
        }
      />


      {/* ================================
          UNKNOWN ROUTE
          ================================ */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />

    </Routes>
  );
}

export default App;