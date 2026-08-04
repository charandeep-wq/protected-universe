import React from "react";
import ReactDOM from "react-dom/client";

import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

import "./index.css";

const GOOGLE_CLIENT_ID =
"856431120416-jenvqcvl6fejtdd7vvkctct29i77uv1h.apps.googleusercontent.com";

ReactDOM.createRoot(
document.getElementById("root")
).render(
<GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>

<BrowserRouter>

  <AuthProvider>

    <App />

  </AuthProvider>

</BrowserRouter>

</GoogleOAuthProvider> );