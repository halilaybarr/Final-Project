import React from "react";
import "./Toast.css";

const Toast = ({ toast, onDismiss }) => {
  if (!toast) {
    return null;
  }

  return (
    <div
      className={`toast toast_${toast.type || "default"}`}
      role="status"
      aria-live="polite"
    >
      <span className="toast__dot" aria-hidden="true" />
      <span className="toast__message">{toast.message}</span>
      {toast.actionLabel && toast.onAction && (
        <button
          type="button"
          className="toast__action"
          onClick={() => {
            toast.onAction();
            onDismiss();
          }}
        >
          {toast.actionLabel}
        </button>
      )}
      <button
        type="button"
        className="toast__close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path
            d="M3 3L11 11M11 3L3 11"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
};

export default Toast;
