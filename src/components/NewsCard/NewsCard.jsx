import React, { useState } from "react";
import "./NewsCard.css";
import SaveTooltip from "../SaveTooltip/SaveTooltip";

const formatDate = (dateString) => {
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

const PLACEHOLDER_THEMES = [
  "slate",
  "cobalt",
  "sage",
  "amber",
  "plum",
];

const getPlaceholderTheme = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % PLACEHOLDER_THEMES.length;
  }
  return PLACEHOLDER_THEMES[Math.abs(hash) % PLACEHOLDER_THEMES.length];
};

const NewsCard = ({
  article,
  isLoggedIn = false,
  onSaveArticle,
  isArticleSaved,
  onRemoveArticle,
  showRemoveButton = false,
  isSaved = false,
  onOpenLoginModal,
  onOpenArticle,
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [imageError, setImageError] = useState(false);

  const isArticleCurrentlySaved = isArticleSaved
    ? isArticleSaved(article)
    : isSaved;

  const sourceName = article?.source?.name || "News Source";
  const sourceInitial = sourceName.charAt(0).toUpperCase();
  const placeholderTheme = getPlaceholderTheme(sourceName);
  const formattedDate = formatDate(article.publishedAt);

  const handleSaveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isLoggedIn) {
      setShowTooltip(false);
      if (onOpenLoginModal) {
        onOpenLoginModal();
      }
      return;
    }

    if (isArticleCurrentlySaved) {
      if (onRemoveArticle) {
        onRemoveArticle(article);
      }
    } else if (onSaveArticle) {
      onSaveArticle(article);
    }
  };

  const handleRemoveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onRemoveArticle) {
      onRemoveArticle(article);
    }
  };

  const handleSignInClick = () => {
    setShowTooltip(false);
    if (onOpenLoginModal) {
      onOpenLoginModal();
    }
  };

  const handleArticleOpen = (e) => {
    if (!onOpenArticle) {
      return;
    }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) {
      return;
    }
    e.preventDefault();
    onOpenArticle(article);
  };

  return (
    <article className="news-card">
      <div className="news-card__media" onClick={handleArticleOpen}>
        {!imageError && article.urlToImage ? (
          <img
            src={article.urlToImage}
            alt={article.title}
            loading="lazy"
            className="news-card__image"
            onError={() => setImageError(true)}
          />
        ) : (
          <div
            className={`news-card__placeholder news-card__placeholder_${placeholderTheme}`}
            aria-hidden="true"
          >
            <span className="news-card__placeholder-monogram">
              {sourceInitial}
            </span>
            <span className="news-card__placeholder-label">{sourceName}</span>
          </div>
        )}

        {showRemoveButton && article.keyword && (
          <span className="news-card__keyword">{article.keyword}</span>
        )}

        <div
          className="news-card__action-group"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          onClick={(e) => e.stopPropagation()}
        >
          {showRemoveButton ? (
            <>
              <SaveTooltip isVisible={showTooltip} text="Remove from saved" />
              <button
                type="button"
                className="news-card__action-button news-card__action-button_remove"
                onClick={handleRemoveClick}
                aria-label={`Remove "${article.title}" from saved articles`}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </>
          ) : (
            <>
              <SaveTooltip
                isVisible={showTooltip && !isLoggedIn}
                text="Sign in to save articles"
                onClick={handleSignInClick}
              />
              <button
                type="button"
                className={`news-card__action-button ${
                  isArticleCurrentlySaved
                    ? "news-card__action-button_saved"
                    : ""
                }`}
                onClick={handleSaveClick}
                aria-pressed={isArticleCurrentlySaved}
                aria-label={
                  !isLoggedIn
                    ? "Sign in to save article"
                    : isArticleCurrentlySaved
                      ? `Remove "${article.title}" from saved articles`
                      : `Save "${article.title}"`
                }
                title={
                  !isLoggedIn
                    ? "Sign in to save articles"
                    : isArticleCurrentlySaved
                      ? "Remove from saved"
                      : "Save article"
                }
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill={isArticleCurrentlySaved ? "currentColor" : "none"}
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
            </>
          )}
        </div>
      </div>

      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="news-card__body"
        onClick={handleArticleOpen}
      >
        {formattedDate && <time className="news-card__date">{formattedDate}</time>}
        <h3 className="news-card__title">{article.title}</h3>
        {article.description && (
          <p className="news-card__description">{article.description}</p>
        )}
        <div className="news-card__footer">
          <span className="news-card__source">{sourceName}</span>
          <span className="news-card__read-more" aria-hidden="true">
            Quick read
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </a>
    </article>
  );
};

export default NewsCard;
