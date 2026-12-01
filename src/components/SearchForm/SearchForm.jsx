import React, { useState, useEffect } from "react";
import "./SearchForm.css";
import heroBg from "../../assets/images/hero-bg.jpg";

const TRENDING_TOPICS = [
  "AI",
  "Climate",
  "Science",
  "Nature",
  "Design",
  "Space",
  "Business",
];

const SearchForm = ({
  onSearch,
  initialQuery = "",
  isLoading = false,
  recentSearches = [],
  onClearRecentSearches,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [error, setError] = useState("");

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const trimmed = query.trim();
    if (!trimmed) {
      setError("Please enter a keyword to search.");
      return;
    }

    onSearch(trimmed);
  };

  const handleTopicClick = (topic) => {
    setError("");
    setQuery(topic);
    onSearch(topic);
  };

  const handleClear = () => {
    setQuery("");
    setError("");
  };

  return (
    <section
      className="search-form"
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      <div className="search-form__scrim" aria-hidden="true" />
      <div className="search-form__inner">
        <div className="search-form__content">
          <h1 className="search-form__title">
            What&apos;s going on in the world?
          </h1>
          <p className="search-form__subtitle">
            Find the latest news on any topic and save articles to your personal
            reading list.
          </p>

          <form
            className={`search-form__form ${
              error ? "search-form__form_error" : ""
            }`}
            onSubmit={handleSubmit}
            role="search"
            noValidate
          >
            <div className="search-form__input-group">
              <svg
                className="search-form__search-icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="11"
                  cy="11"
                  r="7"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M20 20L16.2 16.2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="text"
                id="news-search-input"
                aria-label="Search news topics"
                className="search-form__input"
                placeholder="Search topics, sources, or trends..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (error) {
                    setError("");
                  }
                }}
              />
              {query && (
                <button
                  type="button"
                  className="search-form__clear"
                  onClick={handleClear}
                  aria-label="Clear search query"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 4L12 12M12 4L4 12"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </div>
            <button
              type="submit"
              className="search-form__button"
              disabled={isLoading}
            >
              {isLoading ? "Searching..." : "Search"}
            </button>
          </form>

          {error && (
            <div className="search-form__error" role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className="search-form__topics" aria-label="Trending topics">
            <span className="search-form__topics-label">Trending:</span>
            <div className="search-form__topics-list">
              {TRENDING_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  className={`search-form__topic-chip ${
                    query.trim().toLowerCase() === topic.toLowerCase()
                      ? "search-form__topic-chip_active"
                      : ""
                  }`}
                  onClick={() => handleTopicClick(topic)}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          {recentSearches.length > 0 && (
            <div className="search-form__recent" aria-label="Recent searches">
              <span className="search-form__topics-label">Recent:</span>
              <div className="search-form__topics-list">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="search-form__recent-chip"
                    onClick={() => handleTopicClick(term)}
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <path
                        d="M12 7v5l3 2"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                    {term}
                  </button>
                ))}
                {onClearRecentSearches && (
                  <button
                    type="button"
                    className="search-form__recent-clear"
                    onClick={onClearRecentSearches}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default SearchForm;
