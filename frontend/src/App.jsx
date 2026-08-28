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
import Profile from "./pages/Profile";
import MethodologyPage from "./pages/MethodologyPage";
import DemoLogin from "./pages/DemoLogin";
import HeadAdminDashboard from "./pages/HeadAdminDashboard";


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
        path="/demo"
        element={<DemoLogin />}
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
          <ProtectedRoute allowedRole="asha_worker">
            <HealthcareDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/child-registration"
        element={
          <ProtectedRoute allowedRole={["asha_worker", "district_admin", "head_admin"]}>
            <ChildRegistration />
          </ProtectedRoute>
        }
      />

      <Route
        path="/risk-prediction"
        element={
          <ProtectedRoute allowedRole={["asha_worker", "parent", "guide", "district_admin", "head_admin"]}>
            <RiskPrediction />
          </ProtectedRoute>
        }
      />

      <Route
        path="/prediction-history"
        element={
          <ProtectedRoute allowedRole={["asha_worker", "district_admin", "head_admin"]}>
            <PredictionHistory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/health-report"
        element={
          <ProtectedRoute allowedRole={["asha_worker", "parent", "guide", "district_admin", "head_admin"]}>
            <HealthReport />
          </ProtectedRoute>
        }
      />

      <Route
        path="/nutrition-planner"
        element={
          <ProtectedRoute allowedRole={["asha_worker", "parent", "district_admin", "head_admin"]}>
            <NutritionPlanner />
          </ProtectedRoute>
        }
      />

      <Route
        path="/nutrition"
        element={
          <ProtectedRoute allowedRole={["asha_worker", "parent", "district_admin", "head_admin"]}>
            <NutritionPlanner />
          </ProtectedRoute>
        }
      />

      <Route
        path="/risk-map"
        element={
          <ProtectedRoute allowedRole={["asha_worker", "district_admin", "head_admin"]}>
            <RiskMapping />
          </ProtectedRoute>
        }
      />

      <Route
        path="/gis-map"
        element={
          <ProtectedRoute allowedRole={["asha_worker", "district_admin", "head_admin"]}>
            <RiskMapping />
          </ProtectedRoute>
        }
      />

      <Route
        path="/growth-monitoring"
        element={
          <ProtectedRoute allowedRole={["asha_worker", "parent", "guide", "district_admin", "head_admin"]}>
            <GrowthMonitoring />
          </ProtectedRoute>
        }
      />

      <Route
        path="/notifications"
        element={
          <ProtectedRoute allowedRole={["asha_worker", "parent", "guide", "district_admin", "head_admin"]}>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/methodology"
        element={
          <ProtectedRoute>
            <MethodologyPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />





      {/* ================================
          ADMIN
          ================================ */}

      <Route
        path="/head-admin/dashboard"
        element={
          <ProtectedRoute allowedRole="head_admin">
            <HeadAdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute allowedRole={["district_admin", "head_admin"]}>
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
          <ProtectedRoute allowedRole={["parent", "guide"]}>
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