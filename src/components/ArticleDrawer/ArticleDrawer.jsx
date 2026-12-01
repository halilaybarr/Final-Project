import React, { useEffect, useState } from "react";
import "./ArticleDrawer.css";

const formatFullDate = (dateString) => {
  if (!dateString) {
    return "";
  }
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatRelativeTime = (dateString) => {
  if (!dateString) {
    return "";
  }
  const timestamp = new Date(dateString).getTime();
  if (Number.isNaN(timestamp)) {
    return "";
  }
  const diffMinutes = Math.floor((Date.now() - timestamp) / 60000);
  if (diffMinutes < 1) {
    return "Just now";
  }
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return `${diffDays}d ago`;
  }
  return "";
};

const ArticleDrawer = ({
  article,
  onClose,
  isLoggedIn,
  isSaved,
  onSaveArticle,
  onRemoveArticle,
  onOpenLoginModal,
  onCopySuccess,
  hasPrev = false,
  hasNext = false,
  onPrev,
  onNext,
}) => {
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setImageError(false);
    setCopied(false);
  }, [article?.url]);

  useEffect(() => {
    if (!article) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft" && hasPrev && onPrev) {
        onPrev();
      } else if (event.key === "ArrowRight" && hasNext && onNext) {
        onNext();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow || "";
    };
  }, [article, onClose, hasPrev, hasNext, onPrev, onNext]);

  if (!article) {
    return null;
  }

  const sourceName = article?.source?.name || "News Source";
  const sourceInitial = sourceName.charAt(0).toUpperCase();
  const formattedDate = formatFullDate(article.publishedAt);
  const relativeTime = formatRelativeTime(article.publishedAt);

  const handleBookmarkClick = () => {
    if (!isLoggedIn) {
      if (onOpenLoginModal) {
        onOpenLoginModal();
      }
      return;
    }
    if (isSaved) {
      if (onRemoveArticle) {
        onRemoveArticle(article);
      }
    } else if (onSaveArticle) {
      onSaveArticle(article);
    }
  };

  const handleCopyLink = async () => {
    if (!article.url) {
      return;
    }
    try {
      await navigator.clipboard.writeText(article.url);
      setCopied(true);
      if (onCopySuccess) {
        onCopySuccess("Article link copied to clipboard");
      }
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers / restricted clipboard
      const textarea = document.createElement("textarea");
      textarea.value = article.url;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      if (onCopySuccess) {
        onCopySuccess("Article link copied to clipboard");
      }
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOverlayClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="drawer-overlay" onClick={handleOverlayClick}>
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="article-drawer-title"
      >
        <div className="drawer__topbar">
          <span className="drawer__source-badge">{sourceName}</span>
          <div className="drawer__topbar-actions">
            <button
              type="button"
              className={`drawer__icon-btn ${
                isSaved ? "drawer__icon-btn_saved" : ""
              }`}
              onClick={handleBookmarkClick}
              aria-pressed={isSaved}
              aria-label={
                !isLoggedIn
                  ? "Sign in to save article"
                  : isSaved
                    ? "Remove from saved articles"
                    : "Save article"
              }
              title={
                !isLoggedIn
                  ? "Sign in to save"
                  : isSaved
                    ? "Saved — click to remove"
                    : "Save article"
              }
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill={isSaved ? "currentColor" : "none"}
                aria-hidden="true"
              >
                <path
                  d="M6 4a2 2 0 012-2h8a2 2 0 012 2v17l-6-4-6 4V4z"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              type="button"
              className={`drawer__icon-btn ${
                copied ? "drawer__icon-btn_copied" : ""
              }`}
              onClick={handleCopyLink}
              aria-label="Copy article link"
              title={copied ? "Copied!" : "Copy link"}
            >
              {copied ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M5 13l4 4L19 7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>

            <button
              type="button"
              className="drawer__icon-btn"
              onClick={onClose}
              aria-label="Close article preview"
              title="Close (Esc)"
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M5 5L15 15M15 5L5 15"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="drawer__scroll">
          <div className="drawer__media">
            {!imageError && article.urlToImage ? (
              <img
                src={article.urlToImage}
                alt={article.title}
                className="drawer__image"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="drawer__placeholder" aria-hidden="true">
                <span className="drawer__placeholder-monogram">
                  {sourceInitial}
                </span>
                <span className="drawer__placeholder-label">{sourceName}</span>
              </div>
            )}
          </div>

          <div className="drawer__body">
            <div className="drawer__meta">
              {formattedDate && <time>{formattedDate}</time>}
              {relativeTime && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{relativeTime}</span>
                </>
              )}
              {article.keyword && (
                <span className="drawer__keyword">{article.keyword}</span>
              )}
            </div>

            <h2 id="article-drawer-title" className="drawer__title">
              {article.title}
            </h2>

            {article.description && (
              <p className="drawer__summary">{article.description}</p>
            )}

            <div className="drawer__cta-row">
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="drawer__primary-cta"
              >
                <span>Read full story on {sourceName}</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>

              <button
                type="button"
                className="drawer__secondary-cta"
                onClick={handleBookmarkClick}
              >
                {isSaved ? "Saved in reading list" : "Save for later"}
              </button>
            </div>
          </div>
        </div>

        {(hasPrev || hasNext) && (
          <div className="drawer__footer">
            <button
              type="button"
              className="drawer__nav-btn"
              onClick={onPrev}
              disabled={!hasPrev}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M15 18l-6-6 6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Previous
            </button>
            <button
              type="button"
              className="drawer__nav-btn"
              onClick={onNext}
              disabled={!hasNext}
            >
              Next
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M9 18l6-6-6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export default ArticleDrawer;
