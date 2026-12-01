import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navigation from "../Navigation/Navigation";
import "./Header.css";

const Header = ({
  currentUser,
  isLoggedIn,
  onOpenLoginModal,
  onLogout,
  currentPath,
  savedCount = 0,
  theme = "light",
  onToggleTheme,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isHomePage = currentPath === "/";
  const headerClass = isHomePage ? "header" : "header header_light";
  const isDark = theme === "dark";

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow || "";
    };
  }, [isMobileMenuOpen]);

  const handleSignInClick = () => {
    onOpenLoginModal();
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogoutClick = () => {
    onLogout();
    setIsMobileMenuOpen(false);
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      setIsMobileMenuOpen(false);
    }
  };

  const renderThemeToggle = (extraClass = "") =>
    onToggleTheme ? (
      <button
        type="button"
        className={`header__theme-toggle ${extraClass}`.trim()}
        onClick={onToggleTheme}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      >
        {isDark ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.9" />
            <path
              d="M12 2.5v2M12 19.5v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2.5 12h2M19.5 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
    ) : null;

  return (
    <header className={headerClass}>
      <div className="header__container">
        <Link to="/" className="header__logo" onClick={closeMobileMenu}>
          NewsExplorer<span className="header__logo-dot" aria-hidden="true">.</span>
        </Link>

        <div className="header__mobile-controls">
          {renderThemeToggle("header__theme-toggle_mobile")}
          <button
            type="button"
            className={`header__menu-button ${
              isMobileMenuOpen ? "header__menu-button_active" : ""
            }`}
            onClick={toggleMobileMenu}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
          >
            <span className="header__menu-line" />
            <span className="header__menu-line" />
            <span className="header__menu-line" />
          </button>
        </div>

        <div
          className={`header__nav ${isMobileMenuOpen ? "header__nav_open" : ""}`}
          onClick={handleOverlayClick}
        >
          <Navigation
            isLoggedIn={isLoggedIn}
            onLinkClick={closeMobileMenu}
            currentPath={currentPath}
            savedCount={savedCount}
          />

          <div className="header__actions">
            {renderThemeToggle("header__theme-toggle_desktop")}

            {isLoggedIn ? (
              <button
                type="button"
                className="header__user-pill"
                onClick={handleLogoutClick}
                aria-label={`Sign out (${currentUser?.name || "Account"})`}
                title="Sign out"
              >
                <span className="header__username">
                  {currentUser?.name || "Reader"}
                </span>
                <svg
                  className="header__logout-icon"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            ) : (
              <button
                type="button"
                className="header__signin"
                onClick={handleSignInClick}
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
