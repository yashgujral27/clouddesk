import { useState, type FormEvent } from "react";
import {
  getCountries,
  getCountryCallingCode,
  isSupportedCountry,
  parsePhoneNumberFromString,
} from "libphonenumber-js/min/es6";
import "../style/Registration.css";
import CloudDeskMark from "./CloudDeskMark";
import PasswordInput from "./PasswordInput";

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  organizationName: "",
  phoneCountry: "US",
  contactNumber: "",
  password: "",
  confirmPassword: "",
};

function Registration() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof typeof emptyForm, value: string) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!isSupportedCountry(form.phoneCountry)) {
      setError("Select a valid country.");
      return;
    }

    const parsedPhone = parsePhoneNumberFromString(form.contactNumber, form.phoneCountry);

    if (!parsedPhone?.isValid()) {
      setError("Enter a valid contact number for the selected country.");
      return;
    }

    if (form.password.length < 8 || form.password.length > 72) {
      setError("Password must be between 8 and 72 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          phoneCountry: form.phoneCountry,
          contactNumber: form.contactNumber,
        }),
      });

      const data: { message?: string } = await response.json();

      if (!response.ok) {
        setError(data.message || "We couldn’t create your account. Please try again.");
        return;
      }

      setSuccess(data.message || "Your CloudDesk account has been created.");
      setForm(emptyForm);
    } catch {
      setError("Could not connect to CloudDesk. Check that the backend is running and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="registration-page">
      <header className="registration-header">
        <a className="brand" href="/" aria-label="CloudDesk home">
          <CloudDeskMark />
          <span>Cloud<span className="brand-light">Desk</span></span>
        </a>
        <a className="registration-back-link" href="/">Back to home</a>
      </header>

      <div className="registration-shell">
        <section className="registration-intro">
          <div className="registration-eyebrow"><span /> YOUR SUPPORT WORKSPACE</div>
          <h1>Let’s make<br />support feel<br /><span>more human.</span></h1>
          <p>Create your CloudDesk account and bring your team’s customer conversations into one shared workspace.</p>

          <div className="registration-points">
            <div><span className="registration-check">✓</span><span>One clear place for every request</span></div>
            <div><span className="registration-check">✓</span><span>Shared context for your whole team</span></div>
            <div><span className="registration-check">✓</span><span>A simpler path from question to answer</span></div>
          </div>

          <div className="registration-decoration" aria-hidden="true">
            <span className="decoration-orbit decoration-orbit-one" />
            <span className="decoration-orbit decoration-orbit-two" />
            <span className="decoration-spark">✳</span>
          </div>
        </section>

        <section className="registration-card" aria-labelledby="registration-title">
          <div className="registration-card-heading">
            <div className="registration-card-icon" aria-hidden="true">✳</div>
            <div className="registration-step">GET STARTED · 1 OF 1</div>
            <h2 id="registration-title">Create your account</h2>
            <p>Tell us a little about you and your organization.</p>
          </div>

          {error && <div className="registration-message registration-error" role="alert">{error}</div>}
          {success && <div className="registration-message registration-success" role="status">{success} <a href="/login">You can sign in next.</a></div>}

          <form className="registration-form" onSubmit={handleSubmit}>
            <div className="registration-field-grid">
              <label className="registration-field">
                <span>First Name</span>
                <input
                  autoComplete="given-name"
                  maxLength={100}
                  name="firstName"
                  onChange={(event) => updateField("firstName", event.target.value)}
                  placeholder="e.g. Jordan"
                  required
                  value={form.firstName}
                />
              </label>
              <label className="registration-field">
                <span>Last Name</span>
                <input
                  autoComplete="family-name"
                  maxLength={100}
                  name="lastName"
                  onChange={(event) => updateField("lastName", event.target.value)}
                  placeholder="e.g. Lee"
                  required
                  value={form.lastName}
                />
              </label>
            </div>

            <label className="registration-field">
              <span>Email Address</span>
              <input
                autoComplete="email"
                maxLength={254}
                name="email"
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="you@company.com"
                required
                type="email"
                value={form.email}
              />
            </label>

            <div className="registration-field-grid">
              <label className="registration-field">
                <span>Organization Name</span>
                <input
                  autoComplete="organization"
                  maxLength={150}
                  name="organizationName"
                  onChange={(event) => updateField("organizationName", event.target.value)}
                  placeholder="Your organization"
                  required
                  value={form.organizationName}
                />
              </label>
              <div className="registration-field">
                <span>Contact Number</span>
                <div className="registration-phone-control">
                  <select
                    aria-label="Country calling code"
                    autoComplete="tel-country-code"
                    name="phoneCountry"
                    onChange={(event) => updateField("phoneCountry", event.target.value)}
                    value={form.phoneCountry}
                  >
                    {getCountries().map((country) => (
                      <option key={country} value={country}>
                        {countryNames.of(country)} (+{getCountryCallingCode(country)})
                      </option>
                    ))}
                  </select>
                  <input
                    autoComplete="tel-national"
                    inputMode="tel"
                    name="contactNumber"
                    onChange={(event) => updateField("contactNumber", event.target.value)}
                    placeholder="Enter your number"
                    required
                    type="tel"
                    value={form.contactNumber}
                  />
                </div>
              </div>
            </div>

            <div className="registration-field-grid">
              <div className="registration-field">
                <label htmlFor="register-password">Password</label>
                <PasswordInput
                  id="register-password"
                  name="password"
                  autoComplete="new-password"
                  maxLength={72}
                  minLength={8}
                  onChange={(value) => updateField("password", value)}
                  placeholder="At least 8 characters"
                  required
                  value={form.password}
                />
              </div>
              <div className="registration-field">
                <label htmlFor="register-confirm-password">Confirm Password</label>
                <PasswordInput
                  id="register-confirm-password"
                  name="confirmPassword"
                  autoComplete="new-password"
                  maxLength={72}
                  minLength={8}
                  onChange={(value) => updateField("confirmPassword", value)}
                  placeholder="Re-enter password"
                  required
                  value={form.confirmPassword}
                  invalid={form.confirmPassword.length > 0 && form.password !== form.confirmPassword}
                />
                <span
                  className={`password-match-status ${form.confirmPassword.length > 0 ? (form.password === form.confirmPassword ? "password-match-success" : "password-match-error") : ""}`}
                  role="status"
                >
                  {form.confirmPassword.length > 0
                    ? form.password === form.confirmPassword
                      ? "Passwords match."
                      : "Passwords do not match."
                    : ""}
                </span>
              </div>
            </div>

            <button className="registration-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Creating account…" : "Create account"}
              {!isSubmitting && <span aria-hidden="true">↗</span>}
            </button>
          </form>

          <p className="registration-login-prompt">Already have an account? <a href="/login">Sign in</a></p>
        </section>
      </div>

    </main>
  );
}

export default Registration;
