import React from "react";
import ModalWithForm from "../ModalWithForm/ModalWithForm";
import "./SuccessModal.css";

const SuccessModal = ({ isOpen, onClose, onSignInClick }) => {
  return (
    <ModalWithForm
      isOpen={isOpen}
      onClose={onClose}
      titleId="success-modal-title"
      className="modal_success"
    >
      <div className="success-modal__content">
        <div className="success-modal__icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13L9.5 17.5L19 7"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2 id="success-modal-title" className="success-modal__title">
          Registration successfully completed!
        </h2>
        <p className="success-modal__subtitle">
          Your account is ready. Sign in now to start saving articles.
        </p>
        <button
          type="button"
          className="modal__submit success-modal__button"
          onClick={onSignInClick || onClose}
        >
          Sign in
        </button>
      </div>
    </ModalWithForm>
  );
};

export default SuccessModal;
