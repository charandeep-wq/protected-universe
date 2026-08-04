import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";


import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";

import HealthcareDashboard from "./pages/HealthcareDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import PredictionHistory from "./pages/PredictionHistory";

import ProtectedRoute from "./components/ProtectedRoute";
import ChildRegistration from "./pages/ChildRegistration";
import RiskPrediction from "./pages/RiskPrediction";


function App() {

  return (

    <Routes>


      {/* Public Routes */}

      <Route
        path="/"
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

      {/* Healthcare Routes */}

      <Route
        path="/healthcare-dashboard"
        element={
          <ProtectedRoute allowedRole="healthcare">
            <HealthcareDashboard />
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



      {/* Admin Route */}

      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />



      {/* Redirect Unknown Pages */}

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