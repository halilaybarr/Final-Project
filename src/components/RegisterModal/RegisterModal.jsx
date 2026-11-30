import React, { useState, useEffect } from "react";
import ModalWithForm from "../ModalWithForm/ModalWithForm";
import "./RegisterModal.css";

const RegisterModal = ({ isOpen, onClose, onRegister, onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    username: "",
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
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!formData.username.trim()) {
      newErrors.username = "Username is required";
    } else if (formData.username.trim().length < 2) {
      newErrors.username = "Username must be at least 2 characters";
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
      await onRegister({
        email: formData.email.trim(),
        password: formData.password,
        name: formData.username.trim(),
      });
      setFormData({ email: "", password: "", username: "" });
    } catch (error) {
      setErrors({
        submit: error.message || "Registration failed. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalWithForm isOpen={isOpen} onClose={onClose} titleId="register-modal-title">
      <h2 id="register-modal-title" className="modal__title">
        Create account
      </h2>
      <p className="modal__subtitle">
        Start curating articles and tracking the topics that matter most to you.
      </p>

      <form className="modal__form" onSubmit={handleSubmit} noValidate>
        <div className="modal__field">
          <label className="modal__label" htmlFor="register-email">
            Email
          </label>
          <input
            type="email"
            id="register-email"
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
          <label className="modal__label" htmlFor="register-password">
            Password
          </label>
          <div className="modal__input-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              id="register-password"
              name="password"
              autoComplete="new-password"
              className={`modal__input modal__input_with-toggle ${
                errors.password ? "modal__input_error" : ""
              }`}
              value={formData.password}
              onChange={handleInputChange}
              placeholder="At least 6 characters"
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

        <div className="modal__field">
          <label className="modal__label" htmlFor="register-username">
            Username
          </label>
          <input
            type="text"
            id="register-username"
            name="username"
            autoComplete="name"
            className={`modal__input ${
              errors.username ? "modal__input_error" : ""
            }`}
            value={formData.username}
            onChange={handleInputChange}
            placeholder="Your display name"
          />
          {errors.username && (
            <span className="modal__error">{errors.username}</span>
          )}
        </div>

        {errors.submit && (
          <div className="modal__submit-error" role="alert">
            {errors.submit}
          </div>
        )}

        <button type="submit" className="modal__submit" disabled={isLoading}>
          {isLoading ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <p className="modal__switch">
        Already have an account?{" "}
        <button
          type="button"
          className="modal__switch-button"
          onClick={onSwitchToLogin}
        >
          Sign in
        </button>
      </p>
    </ModalWithForm>
  );
};

export default RegisterModal;
