import { useState, type FormEvent } from "react";
import "../style/Login.css";
import CloudDeskMark from "./CloudDeskMark";

function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identifier, password }),
      });

      const data: { message?: string; accessToken?: string } = await response.json();

      if (!response.ok) {
        setError(data.message || "We couldn’t sign you in. Check your details and try again.");
        return;
      }

      if (!data.accessToken) {
        setError("The server did not return a sign-in token. Please try again.");
        return;
      }

      sessionStorage.setItem("accessToken", data.accessToken);
      setSuccess(data.message || "You’re signed in to CloudDesk.");
      setPassword("");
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

        {error && <div className="login-message login-error" role="alert">{error}</div>}
        {success && <div className="login-message login-success" role="status">{success}</div>}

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

          <label className="login-field">
            <span>Password</span>
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              type="password"
              value={password}
            />
          </label>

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
