
import React from "react";
import ReactDOM from "react-dom/client";

import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { NotificationProvider } from "./context/NotificationContext.jsx";

import "./styles/global.css";

// ======================================================
// GOOGLE CLIENT ID
// ======================================================

const GOOGLE_CLIENT_ID =
  "856431120416-jenvqcvl6fejtdd7vvkctct29i77uv1h.apps.googleusercontent.com";

// ======================================================
// ROOT
// ======================================================

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <GoogleOAuthProvider
      clientId={GOOGLE_CLIENT_ID}
    >
      <BrowserRouter>
        <AuthProvider>
          <NotificationProvider>
            <App />
          </NotificationProvider>
        </AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  </React.StrictMode>
);

