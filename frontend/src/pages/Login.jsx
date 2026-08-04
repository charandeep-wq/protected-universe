import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import "../styles/Login.css";
import { GoogleLogin } from "@react-oauth/google";

function Login() {
const navigate = useNavigate();
const { login } = useAuth();

// Login settings
const [loginMethod, setLoginMethod] = useState("email");

// Available roles:
// healthcare, admin, parent
const [role, setRole] = useState("healthcare");

// Form data
const [email, setEmail] = useState("");
const [phone, setPhone] = useState("");
const [password, setPassword] = useState("");

// UI states
const [showPassword, setShowPassword] = useState(false);
const [rememberMe, setRememberMe] = useState(false);

// Messages
const [error, setError] = useState("");
const [success, setSuccess] = useState("");

// ==============================================
// EMAIL VALIDATION
// ==============================================

const validateEmail = (value) => {
const emailPattern =
/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

return emailPattern.test(
  value.trim()
);

};

// ==============================================
// PHONE VALIDATION
// ==============================================

const validatePhone = (value) => {
const phonePattern =
/^[6-9]\d{9}$/;

return phonePattern.test(
  value.trim()
);

};

// ==============================================
// LOGIN
// ==============================================

const handleLogin = async (event) => {
  event.preventDefault();

  setError("");
  setSuccess("");


  if (email.trim() === "") {
    setError("Please enter your email address.");
    return;
  }


  if (!validateEmail(email)) {
    setError("Please enter a valid email address.");
    return;
  }


  if (password.trim() === "") {
    setError("Please enter your password.");
    return;
  }


  if (password.length < 6) {
    setError("Password must contain at least 6 characters.");
    return;
  }



  try {

    const loggedInUser = await login(
      email.trim().toLowerCase(),
      password
    );


    console.log(
      "Logged User:",
      loggedInUser
    );


    setSuccess(
      "Login successful. Redirecting..."
    );


    setTimeout(() => {


      if(loggedInUser.role === "admin"){

        navigate("/admin-dashboard");

      }

      else if(loggedInUser.role === "parent"){

        navigate("/parent-dashboard");

      }

      else {

        navigate("/healthcare-dashboard");

      }


    },700);



  }

  catch(error){

    console.error(
      "Login Error:",
      error.response?.data || error.message
    );


    setError(
      error.response?.data?.detail ||
      "Invalid email or password"
    );

  }

};
// ==============================================
// GOOGLE LOGIN PLACEHOLDER
// ==============================================

const handleGoogleLogin = () => {

setError("");

setSuccess(

  "Google login will be connected to Google OAuth later."

);

};

// ==============================================
// PAGE
// ==============================================

return (

<div className="login-page">


  {/* ==========================================
      LEFT INFORMATION SECTION
  ========================================== */}

  <div className="login-information">


    {/* Project logo */}

    <div className="project-logo">

      <div className="logo-symbol">

        ❤

      </div>


      <div>

        <h2>

          NutriMap

        </h2>


        <p>

          Malnutrition Risk Mapping

        </p>

      </div>

    </div>


    {/* Information */}

    <div className="information-content">


      <span className="secure-label">

        ● SECURE HEALTHCARE PLATFORM

      </span>


      <h1>

        Better Nutrition.

        <br />


        <span>

          Healthier Communities.

        </span>

      </h1>


      <p>

        An intelligent platform for identifying
        malnutrition risks, predicting health
        conditions, recommending interventions,
        and supporting healthcare workers.

      </p>


      {/* Features */}

      <div className="feature-list">


        {/* Feature 1 */}

        <div className="feature-item">

          <span className="feature-icon">

            ✓

          </span>


          <div>

            <h3>

              AI Risk Prediction

            </h3>


            <p>

              Identify malnutrition risks
              using machine learning.

            </p>

          </div>

        </div>


        {/* Feature 2 */}

        <div className="feature-item">

          <span className="feature-icon">

            ✓

          </span>


          <div>

            <h3>

              Personalized Intervention

            </h3>


            <p>

              Get suitable healthcare
              recommendations.

            </p>

          </div>

        </div>


        {/* Feature 3 */}

        <div className="feature-item">

          <span className="feature-icon">

            ✓

          </span>


          <div>

            <h3>

              GIS Risk Mapping

            </h3>


            <p>

              Visualize high-risk areas
              using interactive maps.

            </p>

          </div>

        </div>


      </div>

    </div>


    {/* Footer */}

    <p className="project-footer">

      Major Project

      {" • "}

      Healthcare Intelligence System

    </p>


  </div>


  {/* ==========================================
      RIGHT LOGIN SECTION
  ========================================== */}

  <div className="login-section">


    <div className="login-card">


      {/* Heading */}

      <div className="login-heading">


        <span className="login-small-title">

          WELCOME BACK

        </span>


        <h2>

          Sign in to your account

        </h2>


        <p>

          Select your access type and enter
          your account details.

        </p>


      </div>


      {/* ======================================
          ROLE SELECTOR
          THREE OPTIONS
      ====================================== */}

      <div className="role-selector">


        {/* Healthcare Worker */}

        <button

          type="button"

          className={

            role === "healthcare"

              ? "role-button active"

              : "role-button"

          }

          onClick={() => {

            setRole(
              "healthcare"
            );

            setError("");

            setSuccess("");

          }}

        >


          <span className="role-icon">

            👩‍⚕️

          </span>


          <span className="role-content">


            <strong>

              Healthcare Worker

            </strong>


            <small>

              Manage child health records

            </small>


          </span>


        </button>


        {/* Administrator */}

        <button

          type="button"

          className={

            role === "admin"

              ? "role-button active"

              : "role-button"

          }

          onClick={() => {

            setRole(
              "admin"
            );

            setError("");

            setSuccess("");

          }}

        >


          <span className="role-icon">

            🛡️

          </span>


          <span className="role-content">


            <strong>

              Administrator

            </strong>


            <small>

              Manage the healthcare system

            </small>


          </span>


        </button>


        {/* Individual / Parent */}

        <button

          type="button"

          className={

            role === "parent"

              ? "role-button active"

              : "role-button"

          }

          onClick={() => {

            setRole(
              "parent"
            );

            setError("");

            setSuccess("");

          }}

        >


          <span className="role-icon">

            👨‍👩‍👧

          </span>


          <span className="role-content">


            <strong>

              Individual / Parent

            </strong>


            <small>

              View child health information

            </small>


          </span>


        </button>


      </div>


      {/* ======================================
          LOGIN METHOD
      ====================================== */}

      <div className="login-method">


        {/* Email */}

        <button

          type="button"

          className={

            loginMethod === "email"

              ? "method-button active"

              : "method-button"

          }

          onClick={() => {

            setLoginMethod(
              "email"
            );

            setError("");

            setSuccess("");

          }}

        >

          📧 Email

        </button>


        {/* Phone */}

        <button

          type="button"

          className={

            loginMethod === "phone"

              ? "method-button active"

              : "method-button"

          }

          onClick={() => {

            setLoginMethod(
              "phone"
            );

            setError("");

            setSuccess("");

          }}

        >

          📱 Phone Number

        </button>


      </div>


      {/* ======================================
          LOGIN FORM
      ====================================== */}

      <form

        onSubmit={
          handleLogin
        }

        className="login-form"

      >


        {/* Email */}

        {

          loginMethod === "email"

          && (

            <div className="form-group">


              <label>

                Email Address

              </label>


              <div className="input-container">


                <span className="input-icon">

                  📧

                </span>


                <input

                  type="email"

                  value={
                    email
                  }

                  onChange={(event) =>

                    setEmail(

                      event.target.value

                    )

                  }

                  placeholder="Enter your email address"

                  autoComplete="email"

                />


              </div>


            </div>

          )

        }


        {/* Phone */}

        {

          loginMethod === "phone"

          && (

            <div className="form-group">


              <label>

                Phone Number

              </label>


              <div className="input-container">


                <span className="country-code">

                  +91

                </span>


                <input

                  type="tel"

                  value={
                    phone
                  }

                  onChange={(event) =>

                    setPhone(

                      event.target.value

                        .replace(

                          /\D/g,

                          ""

                        )

                        .slice(

                          0,

                          10

                        )

                    )

                  }

                  placeholder="Enter 10-digit mobile number"

                  maxLength="10"

                />


              </div>


            </div>

          )

        }


        {/* Password */}

        <div className="form-group">


          <label>

            Password

          </label>


          <div className="input-container">


            <span className="input-icon">

              🔒

            </span>


            <input

              type={

                showPassword

                  ? "text"

                  : "password"

              }

              value={
                password
              }

              onChange={(event) =>

                setPassword(

                  event.target.value

                )

              }

              placeholder="Enter your password"

              autoComplete="current-password"

            />


            <button

              type="button"

              className="password-toggle"

              onClick={() =>

                setShowPassword(

                  !showPassword

                )

              }

            >

              {

                showPassword

                  ? "Hide"

                  : "Show"

              }

            </button>


          </div>


        </div>


        {/* Login options */}

        <div className="login-options">


          <label className="remember-option">


            <input

              type="checkbox"

              checked={
                rememberMe
              }

              onChange={(event) =>

                setRememberMe(

                  event.target.checked

                )

              }

            />


            <span>

              Remember me

            </span>


          </label>


          <button

            type="button"

            className="forgot-password"

            onClick={() =>

              navigate(

                "/forgot-password"

              )

            }

          >

            Forgot password?

          </button>


        </div>


        {/* Error */}

        {

          error

          && (

            <div className="login-error">

              ⚠ {error}

            </div>

          )

        }


        {/* Success */}

        {

          success

          && (

            <div className="login-success">

              ✓ {success}

            </div>

          )

        }


        {/* Sign in */}

        <button

          type="submit"

          className="login-button"

        >

          Sign In →

        </button>


      </form>


      {/* Divider */}

      <div className="divider">

        <span>

          OR CONTINUE WITH

        </span>

      </div>


      {/* Google */}

      <GoogleLogin
  onSuccess={async (credentialResponse) => {
    try {
      setError("");
      setSuccess("");

      const googleToken = credentialResponse.credential;

      if (!googleToken) {
        throw new Error(
          "Google did not return a valid login token."
        );
      }

      const response = await fetch(
        "http://127.0.0.1:9099/auth/google-login",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            token: googleToken,
            role: role,
          }),
        }
      );

      const data = await response.json();

      console.log(
  "Google Login Response:",
  JSON.stringify(data, null, 2)
);

      if (!response.ok) {
        throw new Error(
          data.detail ||
          "Google login failed."
        );
      }

      if (
        !data.success ||
        !data.access_token ||
        !data.user
      ) {
        throw new Error(
          "Invalid response received from the server."
        );
      }

      // Save Google login details

      localStorage.setItem(
        "malnutrition_token",
        data.access_token
      );

      localStorage.setItem(
        "malnutrition_user",
        JSON.stringify(data.user)
      );

      setSuccess(
        "Google login successful. Redirecting..."
      );

      setTimeout(() => {
        if (data.user.role === "admin") {
          navigate(
            "/admin-dashboard"
          );
        }

        else if (
          data.user.role === "parent"
        ) {
          navigate(
            "/parent-dashboard"
          );
        }

        else {
          navigate(
            "/healthcare-dashboard"
          );
        }
      }, 700);

    } catch (error) {
      console.error(
        "Google Login Error:",
        error
      );

      setError(
        error.message ||
        "Google authentication failed."
      );
    }
  }}

  onError={() => {
    setSuccess("");

    setError(
      "Google sign-in was cancelled or failed."
    );
  }}
/>

      {/* Signup */}

      <p className="signup-text">


        Do not have an account?


        <button

          type="button"

          onClick={() =>

            navigate(

              "/signup"

            )

          }

        >

          Create an account

        </button>


      </p>


    </div>


  </div>


</div>

);

}

export default Login;