import React, { useState, useEffect } from "react";
import ModalWithForm from "../ModalWithForm/ModalWithForm";
import "./LoginModal.css";

const LoginModal = ({ isOpen, onClose, onLogin, onSwitchToRegister }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setErrors({});
      setShowPassword(false);
    }
  }, [isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name] || errors.submit) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
        submit: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      await onLogin({
        email: formData.email.trim(),
        password: formData.password,
      });
      setFormData({ email: "", password: "" });
    } catch (error) {
      setErrors({ submit: error.message || "Sign in failed. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setIsLoading(true);
    setErrors({});
    try {
      await onLogin({
        email: "demo@newsexplorer.app",
        password: "demo-account-password",
      });
      setFormData({ email: "", password: "" });
    } catch (error) {
      setErrors({ submit: error.message || "Demo sign in failed." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalWithForm isOpen={isOpen} onClose={onClose} titleId="login-modal-title">
      <h2 id="login-modal-title" className="modal__title">
        Sign in
      </h2>
      <p className="modal__subtitle">
        Welcome back. Sign in to save articles and access your reading list.
      </p>

      <form className="modal__form" onSubmit={handleSubmit} noValidate>
        <div className="modal__field">
          <label className="modal__label" htmlFor="login-email">
            Email
          </label>
          <input
            type="email"
            id="login-email"
            name="email"
            autoComplete="email"
            className={`modal__input ${
              errors.email ? "modal__input_error" : ""
            }`}
            value={formData.email}
            onChange={handleInputChange}
            placeholder="name@example.com"
          />
          {errors.email && <span className="modal__error">{errors.email}</span>}
        </div>

        <div className="modal__field">
          <label className="modal__label" htmlFor="login-password">
            Password
          </label>
          <div className="modal__input-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              id="login-password"
              name="password"
              autoComplete="current-password"
              className={`modal__input modal__input_with-toggle ${
                errors.password ? "modal__input_error" : ""
              }`}
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Enter password"
            />
            <button
              type="button"
              className="modal__toggle-password"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M3 3L21 21M10.58 10.58A2 2 0 0013.42 13.42M9.88 5.09A9.77 9.77 0 0112 4.85c5 0 9.27 3.11 11 7.5a11.83 11.83 0 01-4.18 5.29M6.61 6.61A11.84 11.84 0 001 12.35c1.73 4.39 6 7.5 11 7.5a9.74 9.74 0 004.39-1.03"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M1 12s4-7.5 11-7.5S23 12 23 12s-4 7.5-11 7.5S1 12 1 12z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              )}
            </button>
          </div>
          {errors.password && (
            <span className="modal__error">{errors.password}</span>
          )}
        </div>

        {errors.submit && (
          <div className="modal__submit-error" role="alert">
            {errors.submit}
          </div>
        )}

        <button type="submit" className="modal__submit" disabled={isLoading}>
          {isLoading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="modal__divider">
        <span>or try instantly</span>
      </div>

      <button
        type="button"
        className="modal__demo-button"
        onClick={handleDemoLogin}
        disabled={isLoading}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Continue with Demo Account
      </button>

      <p className="modal__switch">
        New to NewsExplorer?{" "}
        <button
          type="button"
          className="modal__switch-button"
          onClick={onSwitchToRegister}
        >
          Sign up
        </button>
      </p>
    </ModalWithForm>
  );
};

export default LoginModal;
