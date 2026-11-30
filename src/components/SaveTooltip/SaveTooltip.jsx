import React from "react";
import "./SaveTooltip.css";

const SaveTooltip = ({
  isVisible,
  text = "Sign in to save articles",
  onClick,
}) => {
  if (!isVisible) {
    return null;
  }

  if (onClick) {
    return (
      <button
        type="button"
        className="save-tooltip save-tooltip_interactive"
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        {text}
      </button>
    );
  }

  return (
    <span className="save-tooltip" role="tooltip">
      {text}
    </span>
  );
};

export default SaveTooltip;
