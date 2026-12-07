import { useState, type FormEvent } from "react";
import "../style/Login.css";
import CloudDeskMark from "./CloudDeskMark";
import PasswordInput from "./PasswordInput";

function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice] = useState(() => (
    new URLSearchParams(window.location.search).get("loggedOut") === "1"
      ? "You have been logged out. Please sign in again."
      : ""
  ));
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identifier, password }),
      });

      const data: {
        message?: string;
        accessToken?: string;
        user?: { firstName: string; lastName: string; email: string };
      } = await response.json();

      if (!response.ok) {
        setError(data.message || "We couldn’t sign you in. Check your details and try again.");
        return;
      }

      if (!data.accessToken) {
        setError("The server did not return a sign-in token. Please try again.");
        return;
      }

      sessionStorage.setItem("accessToken", data.accessToken);
      if (data.user) {
        sessionStorage.setItem("currentUser", JSON.stringify(data.user));
      }
      window.location.assign("/dashboard");
    } catch {
      setError("Could not connect to CloudDesk. Check that the backend is running and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <header className="login-header">
        <a className="brand" href="/" aria-label="CloudDesk home">
          <CloudDeskMark />
          <span>Cloud<span className="brand-light">Desk</span></span>
        </a>
        <a className="login-back-link" href="/">Back to home</a>
      </header>

      <section className="login-card" aria-labelledby="login-title">
        <div className="login-card-icon" aria-hidden="true">✳</div>
        <div className="login-eyebrow">WELCOME BACK</div>
        <h1 id="login-title">Sign in to CloudDesk</h1>
        <p className="login-description">Pick up where your team left off.</p>

        {notice && <div className="login-message" role="status">{notice}</div>}
        {error && <div className="login-message login-error" role="alert">{error}</div>}

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-field">
            <span>Email or Contact Number</span>
            <input
              autoComplete="username"
              maxLength={254}
              onChange={(event) => setIdentifier(event.target.value)}
              placeholder="Email or registered phone number"
              required
              type="text"
              value={identifier}
            />
          </label>

          <div className="login-field">
            <label htmlFor="login-password">Password</label>
            <PasswordInput
              id="login-password"
              name="password"
              autoComplete="current-password"
              onChange={setPassword}
              placeholder="Enter your password"
              required
              value={password}
            />
          </div>

          <a className="login-forgot-link" href="/forgot-password">Forgot password?</a>

          <button className="login-submit" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Signing in…" : "Sign in"}
            {!isSubmitting && <span aria-hidden="true">↗</span>}
          </button>
        </form>

        <p className="login-register-prompt">
          New to CloudDesk? <a href="/register">Create an account</a>
        </p>
      </section>
    </main>
  );
}

export default Login;
