import { useState } from "react";
import "./App.css";

function ForgotPassword() {
  const [step, setStep] = useState(1);

  const [email, setEmail] =
    useState("");

  const [code, setCode] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  /* ===============================
     SEND CODE
  =============================== */

  const sendCode = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password/send-code",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            email,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Could not send code"
        );
      }

      setMessage(data.message);

      setStep(2);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  /* ===============================
     VERIFY CODE
  =============================== */

  const verifyCode = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password/verify-code",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            email,
            code,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Invalid code"
        );
      }

      setMessage(
        "Email verified successfully"
      );

      setStep(3);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  /* ===============================
     RESET PASSWORD
  =============================== */

  const resetPassword =
    async (event) => {
      event.preventDefault();

      setError("");
      setMessage("");

      if (
        newPassword !==
        confirmPassword
      ) {
        setError(
          "Passwords do not match"
        );

        return;
      }

      if (newPassword.length < 6) {
        setError(
          "Password must be at least 6 characters"
        );

        return;
      }

      setLoading(true);

      try {
        const response = await fetch(
          "http://localhost:5000/api/auth/forgot-password/reset",
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              email,
              newPassword,
            }),
          }
        );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Could not reset password"
          );
        }

        setMessage(
          "Password changed successfully! Redirecting..."
        );

        setTimeout(() => {
          window.location.href =
            "/login";
        }, 1500);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

  return (
    <div className="reset-page">

      <div className="reset-box">

        <p className="reset-brand">
          ORLÈNE
        </p>

        <h1>
          {step === 1 &&
            "Forgot Password"}

          {step === 2 &&
            "Check Your Email"}

          {step === 3 &&
            "Create New Password"}
        </h1>

        <p className="reset-subtitle">

          {step === 1 &&
            "Enter your account email and we'll send you a verification code."}

          {step === 2 &&
            `We sent a 6-digit verification code to ${email}`}

          {step === 3 &&
            "Your email has been verified. Choose a new password."}

        </p>

        {error && (
          <div className="reset-error">
            {error}
          </div>
        )}

        {message && (
          <div className="reset-success">
            {message}
          </div>
        )}

        {/* STEP 1 */}

        {step === 1 && (
          <form
            onSubmit={sendCode}
            className="reset-form"
          >

            <label>
              EMAIL

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(
                    event.target.value
                  )
                }
                required
              />
            </label>

            <button
              type="submit"
              disabled={loading}
            >
              {loading
                ? "SENDING..."
                : "SEND VERIFICATION CODE"}
            </button>

          </form>
        )}

        {/* STEP 2 */}

        {step === 2 && (
          <form
            onSubmit={verifyCode}
            className="reset-form"
          >

            <label>
              VERIFICATION CODE

              <input
                className="otp-input"
                type="text"
                inputMode="numeric"
                maxLength="6"
                value={code}
                onChange={(event) =>
                  setCode(
                    event.target.value.replace(
                      /\D/g,
                      ""
                    )
                  )
                }
                placeholder="000000"
                required
              />
            </label>

            <button
              type="submit"
              disabled={loading}
            >
              {loading
                ? "VERIFYING..."
                : "VERIFY CODE"}
            </button>

            <button
              type="button"
              className="reset-secondary-btn"
              onClick={() => {
                setStep(1);
                setCode("");
                setMessage("");
                setError("");
              }}
            >
              SEND ANOTHER CODE
            </button>

          </form>
        )}

        {/* STEP 3 */}

        {step === 3 && (
          <form
            onSubmit={resetPassword}
            className="reset-form"
          >

            <label>
              NEW PASSWORD

              <input
                type="password"
                value={newPassword}
                onChange={(event) =>
                  setNewPassword(
                    event.target.value
                  )
                }
                required
              />
            </label>

            <label>
              CONFIRM PASSWORD

              <input
                type="password"
                value={
                  confirmPassword
                }
                onChange={(event) =>
                  setConfirmPassword(
                    event.target.value
                  )
                }
                required
              />
            </label>

            <button
              type="submit"
              disabled={loading}
            >
              {loading
                ? "CHANGING..."
                : "RESET PASSWORD"}
            </button>

          </form>
        )}

        <a
          href="/login"
          className="reset-back"
        >
          ← Back to Login
        </a>

      </div>

    </div>
  );
}

export default ForgotPassword;