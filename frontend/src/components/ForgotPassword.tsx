import { useState, type FormEvent } from "react";
import "../style/ForgotPassword.css";
import CloudDeskMark from "./CloudDeskMark";
import PasswordInput from "./PasswordInput";

type ResetStep = "email" | "otp" | "password" | "done";

function ForgotPassword() {
  const [step, setStep] = useState<ResetStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data: { message?: string } = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not send a verification code. Please try again.");
        return;
      }

      setStep("otp");
    } catch {
      setError("Could not connect to CloudDesk. Check that the backend is running and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/verify-reset-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data: { message?: string; resetToken?: string } = await response.json();

      if (!response.ok || !data.resetToken) {
        setError(data.message || "That code is invalid or has expired. Request a new one and try again.");
        return;
      }

      setResetToken(data.resetToken);
      setStep("password");
    } catch {
      setError("Could not connect to CloudDesk. Check that the backend is running and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resendCode() {
    setError("");
    setNotice("");
    setIsResending(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data: { message?: string } = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not resend the code. Please try again.");
        return;
      }

      setOtp("");
      setNotice("A new code was sent to your email. The previous code no longer works.");
    } catch {
      setError("Could not connect to CloudDesk. Check that the backend is running and try again.");
    } finally {
      setIsResending(false);
    }
  }

  async function submitNewPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8 || password.length > 72) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToken, password, confirmPassword }),
      });
      const data: { message?: string } = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not update your password. Please try again.");
        return;
      }

      setStep("done");
    } catch {
      setError("Could not connect to CloudDesk. Check that the backend is running and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="forgot-password-page">
      <header className="forgot-password-header">
        <a className="brand" href="/" aria-label="CloudDesk home">
          <CloudDeskMark />
          <span>Cloud<span className="brand-light">Desk</span></span>
        </a>
        <a className="forgot-password-back-link" href="/login">Back to login</a>
      </header>

      <section className="forgot-password-card" aria-labelledby="forgot-password-title">
        <div className="forgot-password-icon" aria-hidden="true">✳</div>
        <div className="forgot-password-eyebrow">ACCOUNT RECOVERY</div>
        <h1 id="forgot-password-title">
          {step === "email" && "Reset your password"}
          {step === "otp" && "Check your email"}
          {step === "password" && "Create a new password"}
          {step === "done" && "Password updated"}
        </h1>
        <p className="forgot-password-description">
          {step === "email" && "Enter the email address registered to your CloudDesk account."}
          {step === "otp" && `Enter the 6-digit code sent to ${email}. It expires in 5 minutes.`}
          {step === "password" && "Choose a new password for your account."}
          {step === "done" && "Your password has been changed. Sign in with your new password."}
        </p>

        {error && <div className="forgot-password-message" role="alert">{error}</div>}
        {notice && <div className="forgot-password-notice" role="status">{notice}</div>}

        {step === "email" && (
          <form className="forgot-password-form" onSubmit={submitRequest}>
            <label className="forgot-password-field">
              <span>Registered email address</span>
              <input
                autoComplete="email"
                maxLength={254}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                required
                type="email"
                value={email}
              />
            </label>
            <button className="forgot-password-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Sending code…" : "Send one-time code"}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form className="forgot-password-form" onSubmit={submitOtp}>
            <label className="forgot-password-field">
              <span>One-time code</span>
              <input
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={6}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit code"
                required
                type="text"
                value={otp}
              />
            </label>
            <button className="forgot-password-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Checking code…" : "Verify code"}
            </button>
            <button
              className="forgot-password-resend-button"
              disabled={isResending || isSubmitting}
              onClick={resendCode}
              type="button"
            >
              {isResending ? "Sending a new code…" : "Resend code"}
            </button>
            <button className="forgot-password-text-button" onClick={() => { setError(""); setNotice(""); setStep("email"); }} type="button">
              Use a different email
            </button>
          </form>
        )}

        {step === "password" && (
          <form className="forgot-password-form" onSubmit={submitNewPassword}>
            <div className="forgot-password-field">
              <label htmlFor="reset-password">New password</label>
              <PasswordInput
                id="reset-password"
                name="password"
                autoComplete="new-password"
                maxLength={72}
                minLength={8}
                onChange={setPassword}
                placeholder="At least 8 characters"
                required
                value={password}
              />
            </div>
            <div className="forgot-password-field">
              <label htmlFor="reset-confirm-password">Confirm new password</label>
              <PasswordInput
                id="reset-confirm-password"
                name="confirmPassword"
                autoComplete="new-password"
                maxLength={72}
                minLength={8}
                onChange={setConfirmPassword}
                placeholder="Enter it again"
                required
                value={confirmPassword}
                invalid={confirmPassword.length > 0 && password !== confirmPassword}
              />
              {confirmPassword.length > 0 && (
                <span
                  className={`password-match-status ${password === confirmPassword ? "password-match-success" : "password-match-error"}`}
                  role="status"
                >
                  {password === confirmPassword ? "Passwords match." : "Passwords do not match."}
                </span>
              )}
            </div>
            <button className="forgot-password-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Updating password…" : "Update password"}
            </button>
          </form>
        )}

        {step === "done" && (
          <a className="forgot-password-submit forgot-password-login-link" href="/login">Return to login</a>
        )}
      </section>
    </main>
  );
}

export default ForgotPassword;
