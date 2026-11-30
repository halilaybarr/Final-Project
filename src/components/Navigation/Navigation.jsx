import React from "react";
import { Link } from "react-router-dom";
import "./Navigation.css";

const Navigation = ({
  isLoggedIn,
  onLinkClick,
  currentPath,
  savedCount = 0,
}) => (
  <nav className="navigation" aria-label="Main navigation">
    <Link
      to="/"
      className={`navigation__link ${
        currentPath === "/" ? "navigation__link_active" : ""
      }`}
      onClick={onLinkClick}
    >
      Home
    </Link>
    {isLoggedIn && (
      <Link
        to="/saved-news"
        className={`navigation__link ${
          currentPath === "/saved-news" ? "navigation__link_active" : ""
        }`}
        onClick={onLinkClick}
      >
        <span>Saved articles</span>
        {savedCount > 0 && (
          <span className="navigation__badge" aria-label={`${savedCount} saved`}>
            {savedCount}
          </span>
        )}
      </Link>
    )}
  </nav>
);

export default Navigation;
