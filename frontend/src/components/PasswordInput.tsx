import { useState, type ChangeEvent } from "react";
import "../style/PasswordInput.css";

type PasswordInputProps = {
  id: string;
  name: string;
  autoComplete: string;
  maxLength?: number;
  minLength?: number;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
  value: string;
  invalid?: boolean;
};

function PasswordInput({
  id,
  name,
  autoComplete,
  maxLength,
  minLength,
  onChange,
  placeholder,
  required,
  value,
  invalid,
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  return (
    <div className="password-input-control">
      <input
        id={id}
        autoComplete={autoComplete}
        maxLength={maxLength}
        minLength={minLength}
        name={name}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        type={isVisible ? "text" : "password"}
        value={value}
        aria-invalid={invalid}
      />
      <button
        aria-label={isVisible ? "Hide password" : "Show password"}
        className="password-visibility-button"
        onClick={() => setIsVisible((visible) => !visible)}
        type="button"
      >
        {isVisible ? (
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7" />
            <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a15 15 0 0 1-3.1 3.9M6.2 6.3C3.5 8 2 12 2 12s3.6 7 10 7c1.3 0 2.4-.3 3.4-.8" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default PasswordInput;
