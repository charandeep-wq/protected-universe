import {
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  Mail,
} from "lucide-react";

import "../styles/Login.css";

function ForgotPassword() {
  const [
    email,
    setEmail,
  ] = useState("");

  const [
    message,
    setMessage,
  ] = useState("");

  const handleSubmit =
    (event) => {
      event.preventDefault();

      if (
        !email
      ) {
        setMessage(
          "Please enter your email address."
        );

        return;
      }

      setMessage(
        "If the email is registered, a password-reset link will be sent."
      );
    };

  return (
    <div className="simple-auth-page">
      <div className="simple-auth-card">
        <span className="page-label">
          PASSWORD RECOVERY
        </span>

        <h1>
          Forgot Password?
        </h1>

        <p>
          Enter your
          registered email
          address.
        </p>

        <form
          onSubmit={
            handleSubmit
          }
        >
          <div className="input-group">
            <label>
              Email Address
            </label>

            <div className="input-wrapper">
              <Mail
                size={19}
              />

              <input
                type="email"
                placeholder="Enter your email"
                value={
                  email
                }
                onChange={(
                  event
                ) =>
                  setEmail(
                    event.target
                      .value
                  )
                }
              />
            </div>
          </div>

          {message && (
            <div className="login-error">
              {message}
            </div>
          )}

          <button className="primary-login-button">
            Send Reset Link
          </button>
        </form>

        <p className="signup-text">
          <Link to="/">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;